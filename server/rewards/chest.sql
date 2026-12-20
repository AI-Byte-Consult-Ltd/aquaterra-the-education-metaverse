-- AquaTerra: the daily chest (1.5.0, approved by Alexander 2026-12-20). One-off migration, safe to run again.
-- Run AFTER rewards.sql. The first world opening of a UTC day (the briefing counts the day streak) opens the
-- chest: chest_base TIDE on day 1 of the streak week, chest_step more each further day, at most chest_max.
-- A missed day starts the streak and the ladder again. Paid from the Reserve once a day (primary key);
-- an empty Reserve pays 0, recorded honestly. The week streak prize (rewards.sql) stays on top of it.
-- n8n quirks: no double-dollar quotes (use $fn$), no apostrophes in comments.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('chest_base', 10, 0, 10000, 'Rewards: daily chest TIDE on day 1 of the streak week'),
  ('chest_step', 5, 0, 10000, 'Rewards: extra daily chest TIDE for each further day of the week'),
  ('chest_max', 100, 0, 100000, 'Rewards: most TIDE in one daily chest')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_daily_chests (
  email text NOT NULL,
  day date NOT NULL,
  week_day int NOT NULL,
  amount bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, day)
);

-- chest of day d of the streak week (1..7)
CREATE OR REPLACE FUNCTION aquaterra_chest_amount(d int) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT least(aquaterra_reward_law('chest_max', 100),
    aquaterra_reward_law('chest_base', 10) + aquaterra_reward_law('chest_step', 5) * (greatest(1, least(7, d)) - 1))
$fn$;

-- Called by the briefing after it counted the streak. Returns {chest, chestDay, chestTomorrow}.
CREATE OR REPLACE FUNCTION aquaterra_daily_chest(who text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE st aquaterra_streaks; wd int; ins boolean; paid bigint;
BEGIN
  SELECT * INTO st FROM aquaterra_streaks WHERE email = who;
  IF st.email IS NULL OR st.days < 1 THEN RETURN '{}'::jsonb; END IF;
  wd := CASE WHEN st.days % 7 = 0 THEN 7 ELSE st.days % 7 END;
  INSERT INTO aquaterra_daily_chests (email, day, week_day, amount) VALUES (who, st.last_day, wd, 0)
    ON CONFLICT DO NOTHING RETURNING true INTO ins;
  IF ins THEN
    paid := aquaterra_reward_pay(who, aquaterra_chest_amount(wd), 'daily_chest',
      'Daily chest: day ' || st.days || ' in a row', 'chest:' || who || ':' || st.last_day);
    UPDATE aquaterra_daily_chests SET amount = paid WHERE email = who AND day = st.last_day;
  ELSE
    SELECT amount INTO paid FROM aquaterra_daily_chests WHERE email = who AND day = st.last_day;
  END IF;
  RETURN jsonb_build_object('chest', paid, 'chestDay', wd, 'chestNew', COALESCE(ins, false),
    'chestTomorrow', aquaterra_chest_amount(CASE WHEN wd = 7 THEN 1 ELSE wd + 1 END));
END $fn$;

-- Add the chest to the briefing answer (text replace, once).
DO $do$
DECLARE src text; a text; b text;
BEGIN
  SELECT prosrc INTO src FROM pg_proc WHERE proname = 'aquaterra_projects';
  a := '|| aquaterra_streak_week(me),';
  b := '|| aquaterra_streak_week(me) || aquaterra_daily_chest(me),';
  IF src IS NOT NULL AND position(b IN src) = 0 AND position(a IN src) > 0 THEN
    EXECUTE 'CREATE OR REPLACE FUNCTION aquaterra_projects(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS ' || quote_literal(replace(src, a, b));
  ELSIF src IS NULL OR position(b IN src) = 0 THEN
    RAISE EXCEPTION 'briefing not patched: text not found';
  END IF;
END $do$;

SELECT position('aquaterra_daily_chest' IN (SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_projects')) > 0 AS briefing_patched;
