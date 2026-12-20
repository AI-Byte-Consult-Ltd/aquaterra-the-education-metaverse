-- AquaTerra: Tide prizes for coming back and for exploring (asked by Alexander 2026-12-20).
-- One-off migration (never per request). Safe to run again. Run AFTER projects.sql and travel.sql:
-- it adds one field to the briefing answer and one to the travel answer by replacing text in their bodies
-- (if a body does not hold the text, that part is skipped and the prizes are still paid).
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
-- Week streak prize
--  * The day streak (aquaterra_streaks, counted by the briefing when the world opens) pays a prize every
--    7 days in a row: day 7, 14, 21 and so on. Week 1 pays streak_week_prize, each further week in a row
--    streak_week_step more, at most streak_week_max. A missed day starts the streak and the ladder again.
--  * Paid from the AquaTerra Reserve (account treasury), at most once a day (table aquaterra_streak_prizes).
--    An empty Reserve pays 0, recorded honestly.
--
-- Explorer prize
--  * The first arrival of a resident in a district (any leg of a trip) pays explore_district_prize,
--    at most explore_daily_max districts a day (later ones are marked visited and pay 0).
--  * Districts known before this migration (trips, where one stands, home district) count as visited
--    with prize 0, so nothing is paid for the past.
--  * Paid from the Reserve by a trigger on aquaterra_trips; a failure here never stops the trip.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('streak_week_prize', 100, 0, 100000, 'Rewards: TIDE for the first 7 days in a row'),
  ('streak_week_step', 50, 0, 100000, 'Rewards: extra TIDE for each further week in a row'),
  ('streak_week_max', 500, 0, 1000000, 'Rewards: most TIDE for one week of the streak'),
  ('explore_district_prize', 25, 0, 100000, 'Rewards: TIDE for the first visit to a district'),
  ('explore_daily_max', 5, 0, 1000, 'Rewards: new districts paid per resident per day')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_streak_prizes (
  email text NOT NULL,
  day date NOT NULL,
  week int NOT NULL,
  amount bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, day)
);

CREATE TABLE IF NOT EXISTS aquaterra_explorer_visits (
  email text NOT NULL,
  district_id int NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  trip_id bigint,
  prize bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (email, district_id)
);
CREATE INDEX IF NOT EXISTS aquaterra_explorer_visits_trip ON aquaterra_explorer_visits (trip_id) WHERE trip_id IS NOT NULL;

-- the past counts as visited, unpaid
INSERT INTO aquaterra_explorer_visits (email, district_id, prize)
  SELECT DISTINCT email, d, 0 FROM (
    SELECT email, from_district AS d FROM aquaterra_trips
    UNION SELECT email, to_district FROM aquaterra_trips
    UNION SELECT t.email, (l->>'to')::int FROM aquaterra_trips t, jsonb_array_elements(t.legs) l WHERE jsonb_typeof(l->'to') = 'number'
    UNION SELECT email, district_id FROM aquaterra_locations
  ) x WHERE d IS NOT NULL
ON CONFLICT DO NOTHING;
DO $do$
BEGIN
  IF to_regclass('aquaterra_residents') IS NOT NULL THEN
    INSERT INTO aquaterra_explorer_visits (email, district_id, prize)
      SELECT email, district_id, 0 FROM aquaterra_residents WHERE district_id IS NOT NULL ON CONFLICT DO NOTHING;
  END IF;
END $do$;

CREATE OR REPLACE FUNCTION aquaterra_reward_law(k text, dflt numeric) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT greatest(0, floor(COALESCE((SELECT value FROM aquaterra_gov_params WHERE key = k), dflt)))::bigint $fn$;

-- prize of week n of the streak (n >= 1)
CREATE OR REPLACE FUNCTION aquaterra_streak_amount(n int) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN n < 1 THEN 0 ELSE least(aquaterra_reward_law('streak_week_max', 500),
    aquaterra_reward_law('streak_week_prize', 100) + aquaterra_reward_law('streak_week_step', 50) * (n - 1)) END
$fn$;

-- Pay from the Reserve if it can; returns what was paid.
CREATE OR REPLACE FUNCTION aquaterra_reward_pay(who text, amt bigint, k text, note text, r text) RETURNS bigint LANGUAGE plpgsql AS $fn$
BEGIN
  IF amt IS NULL OR amt <= 0 THEN RETURN 0; END IF;
  IF COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = 'treasury'), 0) < amt THEN RETURN 0; END IF;
  PERFORM aquaterra_arc_pay('treasury', who, amt, k, NULL, note, who, r);
  RETURN amt;
END $fn$;

-- Called by the briefing after it counted the streak (the streak row is locked there).
-- Returns {weekDay 1..7, nextPrize, prize (paid today, or null), explored, districts, explorePrize}.
CREATE OR REPLACE FUNCTION aquaterra_streak_week(who text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE st aquaterra_streaks; wk int; paid bigint; ins boolean;
BEGIN
  SELECT * INTO st FROM aquaterra_streaks WHERE email = who;
  IF st.email IS NULL THEN RETURN '{}'::jsonb; END IF;
  IF st.days >= 7 AND st.days % 7 = 0 THEN
    wk := st.days / 7;
    INSERT INTO aquaterra_streak_prizes (email, day, week, amount) VALUES (who, st.last_day, wk, 0)
      ON CONFLICT DO NOTHING RETURNING true INTO ins;
    IF ins THEN
      paid := aquaterra_reward_pay(who, aquaterra_streak_amount(wk), 'streak_prize',
        'Week streak prize: ' || st.days || ' days in a row', 'streak:' || who || ':' || st.last_day);
      UPDATE aquaterra_streak_prizes SET amount = paid WHERE email = who AND day = st.last_day;
    ELSE
      SELECT amount INTO paid FROM aquaterra_streak_prizes WHERE email = who AND day = st.last_day;
    END IF;
  END IF;
  RETURN jsonb_build_object(
    'weekDay', CASE WHEN st.days % 7 = 0 THEN 7 ELSE st.days % 7 END,
    'nextPrize', aquaterra_streak_amount(CASE WHEN st.days % 7 = 0 THEN st.days / 7 + 1 ELSE st.days / 7 + 1 END),
    'prize', paid,
    'explored', (SELECT count(*) FROM aquaterra_explorer_visits v JOIN aquaterra_districts d ON d.id = v.district_id WHERE v.email = who),
    'districts', (SELECT count(*) FROM aquaterra_districts),
    'explorePrize', aquaterra_reward_law('explore_district_prize', 25));
END $fn$;

-- First arrival in a district pays; never stops the trip.
CREATE OR REPLACE FUNCTION aquaterra_explorer_trip_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE d int; today date := (now() AT TIME ZONE 'utc')::date; paid_today int; amt bigint; ins boolean;
BEGIN
  BEGIN
    INSERT INTO aquaterra_explorer_visits (email, district_id, prize) VALUES (NEW.email, NEW.from_district, 0) ON CONFLICT DO NOTHING;
    FOR d IN SELECT DISTINCT x FROM (
        SELECT (l->>'to')::int AS x, ord FROM jsonb_array_elements(NEW.legs) WITH ORDINALITY AS t(l, ord) WHERE jsonb_typeof(l->'to') = 'number'
        UNION ALL SELECT NEW.to_district, 1000000) y
      WHERE EXISTS (SELECT 1 FROM aquaterra_districts WHERE id = y.x) LOOP
      ins := NULL;
      INSERT INTO aquaterra_explorer_visits (email, district_id, trip_id, prize) VALUES (NEW.email, d, NEW.id, 0)
        ON CONFLICT DO NOTHING RETURNING true INTO ins;
      CONTINUE WHEN ins IS NOT TRUE;
      SELECT count(*) INTO paid_today FROM aquaterra_explorer_visits
        WHERE email = NEW.email AND prize > 0 AND (at AT TIME ZONE 'utc')::date = today;
      IF paid_today < aquaterra_reward_law('explore_daily_max', 5) THEN
        amt := aquaterra_reward_pay(NEW.email, aquaterra_reward_law('explore_district_prize', 25), 'explore_prize',
          'Explorer prize: ' || COALESCE((SELECT name FROM aquaterra_districts WHERE id = d), 'district'),
          'explore:' || NEW.email || ':' || d);
        UPDATE aquaterra_explorer_visits SET prize = amt WHERE email = NEW.email AND district_id = d;
      END IF;
    END LOOP;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'explorer prize skipped: %', SQLERRM;
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_explorer_trip ON aquaterra_trips;
CREATE TRIGGER aquaterra_explorer_trip AFTER INSERT ON aquaterra_trips FOR EACH ROW EXECUTE FUNCTION aquaterra_explorer_trip_tg();

-- What the trip just paid: [{district, name, prize}] of districts first reached on the last trip of who.
CREATE OR REPLACE FUNCTION aquaterra_explorer_last(who text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(jsonb_agg(jsonb_build_object('district', v.district_id, 'name', d.name, 'prize', v.prize) ORDER BY v.district_id), '[]'::jsonb)
  FROM aquaterra_explorer_visits v JOIN aquaterra_districts d ON d.id = v.district_id
  WHERE v.email = who AND v.trip_id = (SELECT max(id) FROM aquaterra_trips WHERE email = who)
$fn$;

-- Add the fields to the briefing and travel answers (text replace, once).
DO $do$
DECLARE src text; a text; b text;
BEGIN
  SELECT prosrc INTO src FROM pg_proc WHERE proname = 'aquaterra_projects';
  a := '''streak'', jsonb_build_object(''days'', st.days, ''best'', st.best),';
  b := '''streak'', jsonb_build_object(''days'', st.days, ''best'', st.best) || aquaterra_streak_week(me),';
  IF src IS NOT NULL AND position(b IN src) = 0 AND position(a IN src) > 0 THEN
    EXECUTE 'CREATE OR REPLACE FUNCTION aquaterra_projects(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS ' || quote_literal(replace(src, a, b));
  ELSIF src IS NULL OR position(b IN src) = 0 THEN
    RAISE WARNING 'briefing not patched: text not found';
  END IF;

  SELECT prosrc INTO src FROM pg_proc WHERE proname = 'aquaterra_travel';
  a := '''tax'', taxes,' || chr(10) || '        ''balance'', (SELECT balance FROM aquaterra_wallets WHERE account = me));';
  b := '''tax'', taxes, ''explorer'', aquaterra_explorer_last(me),' || chr(10) || '        ''balance'', (SELECT balance FROM aquaterra_wallets WHERE account = me));';
  IF src IS NOT NULL AND position(b IN src) = 0 AND position(a IN src) > 0 THEN
    EXECUTE 'CREATE OR REPLACE FUNCTION aquaterra_travel(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS ' || quote_literal(replace(src, a, b));
  ELSIF src IS NULL OR position(b IN src) = 0 THEN
    RAISE WARNING 'travel not patched: text not found';
  END IF;
END $do$;

SELECT position('aquaterra_streak_week' IN (SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_projects')) > 0 AS briefing_patched,
       position('aquaterra_explorer_last' IN (SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_travel')) > 0 AS travel_patched;
