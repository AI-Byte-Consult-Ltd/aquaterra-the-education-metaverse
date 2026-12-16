-- AquaTerra "Garage: own vehicles, trade routes and races" (2026-12-16). One-off migration, safe to run again.
-- Run after economy, governance, treasury, travel, residents and farm.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- garage | vehiclebuy | routego | routedone | raceenter to aquaterra_garage().
--
-- Item 8 of the Upland comparison (decision of Alexander, 2026-12-16):
--  * Vehicles. A resident buys their own scooter, car, truck, yacht or jet (once, TIDE to the State Treasury).
--    Each has a speed (tiles an hour) and a hold (units of goods).
--  * Trade routes. From the district where the resident stands, a vehicle carries goods from the storehouse to
--    another district. The trip takes distance / speed hours (min_hours..max_hours). On arrival the goods are
--    sold there for the Reserve price plus a distance premium (premium_base + tiles / premium_per, at most
--    premium_max percent), and +wanted_pct more for the three goods that district wants today. Paid from the
--    Reserve as income (income tax applies). routes_per_day trips a UTC day.
--  * Races. One race a UTC day. A resident enters one land or sea vehicle (not a jet) for race_fee TIDE (to the
--    prize pool). When the day is over the race is run: score = speed x a random factor (0.75..1.25). The
--    winners share the pool (60 / 25 / 15 %) and the Reserve adds race_bonus TIDE for the winner (income).

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_garage_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_garage_params (key, value, note) VALUES
  ('min_hours', 0.5, 'Shortest trade trip, hours'),
  ('max_hours', 12, 'Longest trade trip, hours'),
  ('premium_base', 5, 'Trade premium for any trip, percent'),
  ('premium_per', 25, 'One more percent of premium every this many tiles'),
  ('premium_max', 40, 'Most distance premium, percent'),
  ('wanted_pct', 25, 'Extra premium for the goods a district wants today, percent'),
  ('routes_per_day', 8, 'Trade trips a resident may start in a UTC day'),
  ('race_fee', 10, 'TIDE to enter the daily race (to the prize pool)'),
  ('race_bonus', 50, 'TIDE the Reserve adds for the winner of a race')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_garage_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_garage_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_vehicle_types (
  key text PRIMARY KEY,
  price bigint NOT NULL,
  speed int NOT NULL,               -- tiles an hour
  hold int NOT NULL,                -- units of goods
  races boolean NOT NULL DEFAULT true,
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_vehicle_types (key, price, speed, hold, races, sort) VALUES
  ('scooter', 150, 60, 200, true, 1),
  ('car', 600, 100, 600, true, 2),
  ('truck', 1500, 70, 3000, true, 3),
  ('yacht', 2500, 90, 2000, true, 4),
  ('jet', 12000, 400, 800, false, 5)
ON CONFLICT (key) DO UPDATE SET price = EXCLUDED.price, speed = EXCLUDED.speed, hold = EXCLUDED.hold, races = EXCLUDED.races, sort = EXCLUDED.sort;

CREATE TABLE IF NOT EXISTS aquaterra_vehicles (
  email text NOT NULL,
  kind text NOT NULL REFERENCES aquaterra_vehicle_types (key),
  bought_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, kind)
);

CREATE TABLE IF NOT EXISTS aquaterra_trade_runs (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  vehicle text NOT NULL,
  from_district int NOT NULL,
  to_district int NOT NULL,
  good text NOT NULL,
  units bigint NOT NULL,
  dist int NOT NULL,
  premium_pct numeric NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  done_at timestamptz,
  tide bigint
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_trade_runs_busy ON aquaterra_trade_runs (email, vehicle) WHERE done_at IS NULL;
CREATE INDEX IF NOT EXISTS aquaterra_trade_runs_email ON aquaterra_trade_runs (email, id DESC);

CREATE TABLE IF NOT EXISTS aquaterra_race_entries (
  day date NOT NULL,
  email text NOT NULL,
  vehicle text NOT NULL,
  fee bigint NOT NULL,
  score numeric,
  place int,
  prize bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (day, email)
);
CREATE TABLE IF NOT EXISTS aquaterra_races (
  day date PRIMARY KEY,
  pool bigint NOT NULL,
  runners int NOT NULL,
  winner text,
  run_at timestamptz NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------------ helpers

CREATE OR REPLACE FUNCTION aquaterra_garage_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

-- The three goods a district wants on a day (same for everyone, changes every UTC day).
CREATE OR REPLACE FUNCTION aquaterra_garage_wanted(did int, d date) RETURNS text[] LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(array_agg(key ORDER BY h), ARRAY[]::text[]) FROM (
    SELECT key, md5(key || ':' || did || ':' || d) h FROM aquaterra_crops WHERE price > 0 ORDER BY 2 LIMIT 3) z
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_garage_dist(a int, b int) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT greatest(1, round(sqrt(power(COALESCE(x.cx, 0) - COALESCE(y.cx, 0), 2) + power(COALESCE(x.cy, 0) - COALESCE(y.cy, 0), 2))))::int
  FROM aquaterra_districts x, aquaterra_districts y WHERE x.id = a AND y.id = b
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_garage_premium(dist int) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT least(aquaterra_garage_param('premium_max'), aquaterra_garage_param('premium_base') + floor(dist / greatest(aquaterra_garage_param('premium_per'), 1)))
$fn$;

-- Runs every race of a past day that has entries and was not run yet. Pays the prizes.
CREATE OR REPLACE FUNCTION aquaterra_garage_run_races() RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE d date; v_pool bigint; v_n int; e record; v_share bigint; v_paid bigint; v_win text; k int;
  shares int[] := ARRAY[60, 25, 15];
BEGIN
  FOR d IN SELECT DISTINCT day FROM aquaterra_race_entries WHERE day < (now() AT TIME ZONE 'UTC')::date
           AND NOT EXISTS (SELECT 1 FROM aquaterra_races r WHERE r.day = aquaterra_race_entries.day) ORDER BY 1 LOOP
    IF NOT pg_try_advisory_xact_lock(hashtext('aquaterra_race:' || d)) THEN CONTINUE; END IF;
    IF EXISTS (SELECT 1 FROM aquaterra_races WHERE day = d) THEN CONTINUE; END IF;
    UPDATE aquaterra_race_entries x SET score = round((t.speed * (0.75 + random() * 0.5))::numeric, 2)
    FROM aquaterra_vehicle_types t WHERE x.day = d AND t.key = x.vehicle;
    SELECT sum(fee), count(*) INTO v_pool, v_n FROM aquaterra_race_entries WHERE day = d;
    v_paid := 0; k := 0;
    FOR e IN SELECT email FROM aquaterra_race_entries WHERE day = d ORDER BY score DESC, email LOOP
      k := k + 1;
      UPDATE aquaterra_race_entries SET place = k WHERE day = d AND email = e.email;
      IF k = 1 THEN v_win := e.email; END IF;
      IF k <= 3 THEN
        v_share := CASE WHEN k = least(3, v_n) THEN v_pool - v_paid ELSE floor(v_pool * shares[k] / 100.0)::bigint END;
        IF k = 1 AND v_n = 1 THEN v_share := v_pool; END IF;
        v_paid := v_paid + v_share;
        IF v_share > 0 THEN PERFORM aquaterra_move('race:pool', e.email, v_share, 'income', NULL, 'Race ' || d || ', place ' || k, e.email); END IF;
        IF k = 1 THEN
          PERFORM aquaterra_move('treasury', e.email, aquaterra_garage_param('race_bonus')::bigint, 'income', NULL, 'Race ' || d || ' winner', e.email);
          v_share := v_share + aquaterra_garage_param('race_bonus')::bigint;
        END IF;
        UPDATE aquaterra_race_entries SET prize = v_share WHERE day = d AND email = e.email;
        PERFORM aquaterra_notice(e.email, 'race', format('Race of %s: you finished #%s and won %s TIDE.', d, k, v_share));
      END IF;
    END LOOP;
    INSERT INTO aquaterra_races (day, pool, runners, winner) VALUES (d, v_pool, v_n, v_win);
  END LOOP;
END $fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_garage_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb; today date := (now() AT TIME ZONE 'UTC')::date; v_here int; last date;
BEGIN
  SELECT max(day) INTO last FROM aquaterra_races;
  res := jsonb_build_object(
    'vehicles', (SELECT jsonb_agg(jsonb_build_object('key', key, 'price', price, 'speed', speed, 'hold', hold, 'races', races) ORDER BY sort) FROM aquaterra_vehicle_types),
    'rules', jsonb_build_object('minHours', aquaterra_garage_param('min_hours'), 'maxHours', aquaterra_garage_param('max_hours'),
      'premiumBase', aquaterra_garage_param('premium_base'), 'premiumPer', aquaterra_garage_param('premium_per'),
      'premiumMax', aquaterra_garage_param('premium_max'), 'wantedPct', aquaterra_garage_param('wanted_pct'),
      'routesPerDay', aquaterra_garage_param('routes_per_day'), 'raceFee', aquaterra_garage_param('race_fee'), 'raceBonus', aquaterra_garage_param('race_bonus')),
    'race', jsonb_build_object('day', today, 'ends', floor(extract(epoch FROM (today + 1)::timestamp AT TIME ZONE 'UTC')),
      'pool', COALESCE((SELECT sum(fee) FROM aquaterra_race_entries WHERE day = today), 0),
      'runners', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(email), 'vehicle', vehicle) ORDER BY email) FROM aquaterra_race_entries WHERE day = today), '[]'::jsonb)),
    'lastRace', CASE WHEN last IS NULL THEN NULL ELSE jsonb_build_object('day', last,
      'results', (SELECT jsonb_agg(jsonb_build_object('place', place, 'name', aquaterra_name(email), 'vehicle', vehicle, 'score', score, 'prize', prize) ORDER BY place)
        FROM aquaterra_race_entries WHERE day = last)) END,
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  SELECT district_id INTO v_here FROM aquaterra_locations WHERE email = me;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'free', aquaterra_garage_free(me),
    'here', CASE WHEN v_here IS NULL THEN NULL ELSE jsonb_build_object('id', v_here, 'name', (SELECT name FROM aquaterra_districts WHERE id = v_here)) END,
    'garage', COALESCE((SELECT jsonb_agg(v.kind ORDER BY t.sort) FROM aquaterra_vehicles v JOIN aquaterra_vehicle_types t ON t.key = v.kind WHERE v.email = me), '[]'::jsonb),
    'store', COALESCE((SELECT jsonb_agg(jsonb_build_object('good', b.crop, 'units', b.units, 'price', aquaterra_farm_price(b.crop)) ORDER BY b.crop)
      FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0), '[]'::jsonb),
    'destinations', CASE WHEN v_here IS NULL THEN '[]'::jsonb ELSE COALESCE((SELECT jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name,
        'dist', aquaterra_garage_dist(v_here, d.id), 'premium', aquaterra_garage_premium(aquaterra_garage_dist(v_here, d.id)),
        'wanted', to_jsonb(aquaterra_garage_wanted(d.id, today))) ORDER BY d.name)
      FROM aquaterra_districts d WHERE d.id <> v_here AND d.cx IS NOT NULL), '[]'::jsonb) END,
    'runs', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', r.id, 'vehicle', r.vehicle, 'good', r.good, 'units', r.units,
        'from', (SELECT name FROM aquaterra_districts WHERE id = r.from_district), 'to', (SELECT name FROM aquaterra_districts WHERE id = r.to_district),
        'premium', r.premium_pct, 'started', floor(extract(epoch FROM r.started_at)), 'ends', floor(extract(epoch FROM r.ends_at)),
        'done', r.done_at IS NOT NULL, 'tide', r.tide) ORDER BY r.id DESC)
      FROM (SELECT * FROM aquaterra_trade_runs WHERE email = me AND (done_at IS NULL OR done_at > now() - interval '2 days') ORDER BY id DESC LIMIT 20) r), '[]'::jsonb),
    'runsToday', (SELECT count(*) FROM aquaterra_trade_runs WHERE email = me AND (started_at AT TIME ZONE 'UTC')::date = today),
    'entry', (SELECT vehicle FROM aquaterra_race_entries WHERE day = today AND email = me),
    'earned', COALESCE((SELECT sum(tide) FROM aquaterra_trade_runs WHERE email = me), 0),
    'won', COALESCE((SELECT sum(prize) FROM aquaterra_race_entries WHERE email = me), 0)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, item (vehicle), crop (good), units, id (run id or district id)}
CREATE OR REPLACE FUNCTION aquaterra_garage(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; vt aquaterra_vehicle_types; r aquaterra_trade_runs; v_txt text; v_id bigint; v_units bigint; v_here int;
  v_dist int; v_prem numeric; v_hours numeric; v_amt numeric; v_tide bigint; v_n int; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'garage' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'id', '');
  v_id := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 12 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'units', '');
  v_units := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::bigint END;
  BEGIN
    PERFORM aquaterra_garage_run_races();
    IF me IS NOT NULL THEN PERFORM aquaterra_player_where(me); END IF;

    IF act = 'vehiclebuy' THEN
      SELECT * INTO vt FROM aquaterra_vehicle_types WHERE key = left(COALESCE(req->>'item', ''), 20);
      IF vt.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_vehicles WHERE email = me AND kind = vt.key) THEN RAISE EXCEPTION 'owned'; END IF;
      IF aquaterra_garage_free(me) < vt.price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', vt.price, 'vehicle', NULL, 'Vehicle: ' || vt.key, me);
      INSERT INTO aquaterra_vehicles (email, kind) VALUES (me, vt.key);
      res := jsonb_build_object('bought', vt.key);

    ELSIF act = 'routego' THEN
      SELECT t.* INTO vt FROM aquaterra_vehicle_types t JOIN aquaterra_vehicles v ON v.kind = t.key AND v.email = me
      WHERE t.key = left(COALESCE(req->>'item', ''), 20);
      IF vt.key IS NULL THEN RAISE EXCEPTION 'no_vehicle'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_trade_runs WHERE email = me AND vehicle = vt.key AND done_at IS NULL) THEN RAISE EXCEPTION 'busy'; END IF;
      IF (SELECT count(*) FROM aquaterra_trade_runs WHERE email = me AND (started_at AT TIME ZONE 'UTC')::date = today) >= aquaterra_garage_param('routes_per_day') THEN RAISE EXCEPTION 'limit'; END IF;
      SELECT district_id INTO v_here FROM aquaterra_locations WHERE email = me;
      IF v_here IS NULL OR v_id IS NULL OR v_id = v_here OR NOT EXISTS (SELECT 1 FROM aquaterra_districts WHERE id = v_id AND cx IS NOT NULL) THEN RAISE EXCEPTION 'not_found'; END IF;
      IF v_units IS NULL OR v_units < 1 THEN RAISE EXCEPTION 'units'; END IF;
      IF v_units > vt.hold THEN RAISE EXCEPTION 'hold'; END IF;
      v_txt := left(COALESCE(req->>'crop', ''), 20);
      UPDATE aquaterra_farm_barn SET units = units - v_units WHERE email = me AND crop = v_txt AND units >= v_units;
      IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
      v_dist := aquaterra_garage_dist(v_here, v_id::int);
      v_prem := aquaterra_garage_premium(v_dist) + CASE WHEN v_txt = ANY (aquaterra_garage_wanted(v_id::int, today)) THEN aquaterra_garage_param('wanted_pct') ELSE 0 END;
      v_hours := least(aquaterra_garage_param('max_hours'), greatest(aquaterra_garage_param('min_hours'), v_dist::numeric / vt.speed));
      INSERT INTO aquaterra_trade_runs (email, vehicle, from_district, to_district, good, units, dist, premium_pct, ends_at)
      VALUES (me, vt.key, v_here, v_id::int, v_txt, v_units, v_dist, v_prem, now() + make_interval(secs => round(v_hours * 3600)::int)) RETURNING id INTO v_id;
      res := jsonb_build_object('started', v_id, 'hours', round(v_hours, 2), 'premium', v_prem);

    ELSIF act = 'routedone' THEN
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      v_tide := 0; v_n := 0;
      FOR r IN SELECT * FROM aquaterra_trade_runs WHERE email = me AND done_at IS NULL AND ends_at <= now() ORDER BY id FOR UPDATE LOOP
        v_amt := r.units * COALESCE(aquaterra_farm_price(r.good), 0) * (1 + r.premium_pct / 100.0);
        UPDATE aquaterra_trade_runs SET done_at = now(), tide = floor(v_amt)::bigint WHERE id = r.id;
        IF floor(v_amt) >= 1 THEN
          PERFORM aquaterra_move('treasury', me, floor(v_amt)::bigint, 'income', NULL,
            format('Trade run: %s %s to %s', r.units, r.good, (SELECT name FROM aquaterra_districts WHERE id = r.to_district)), me);
        END IF;
        v_tide := v_tide + floor(v_amt)::bigint; v_n := v_n + 1;
      END LOOP;
      IF v_n = 0 THEN RAISE EXCEPTION 'not_ready'; END IF;
      res := jsonb_build_object('delivered', v_n, 'tide', v_tide);

    ELSIF act = 'raceenter' THEN
      SELECT t.* INTO vt FROM aquaterra_vehicle_types t JOIN aquaterra_vehicles v ON v.kind = t.key AND v.email = me
      WHERE t.key = left(COALESCE(req->>'item', ''), 20);
      IF vt.key IS NULL THEN RAISE EXCEPTION 'no_vehicle'; END IF;
      IF NOT vt.races THEN RAISE EXCEPTION 'no_race'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_race_entries WHERE day = today AND email = me) THEN RAISE EXCEPTION 'entered'; END IF;
      IF aquaterra_garage_free(me) < aquaterra_garage_param('race_fee') THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('race:pool', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'race:pool', aquaterra_garage_param('race_fee')::bigint, 'race_fee', NULL, 'Race entry ' || today, me);
      INSERT INTO aquaterra_race_entries (day, email, vehicle, fee) VALUES (today, me, vt.key, aquaterra_garage_param('race_fee')::bigint);
      res := jsonb_build_object('entered', vt.key);

    ELSIF act <> 'garage' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_garage_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'busy'
      WHEN SQLERRM IN ('not_found', 'owned', 'insufficient', 'no_vehicle', 'busy', 'limit', 'units', 'hold', 'nothing', 'not_ready',
        'no_race', 'entered', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_garage(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'garage route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Garage, trade routes and races: server/garage/garage.sql, same webhook.\n  IF act IN (''garage'', ''vehiclebuy'', ''routego'', ''routedone'', ''raceenter'') THEN RETURN aquaterra_garage(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
