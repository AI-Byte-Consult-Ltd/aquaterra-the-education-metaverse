-- AquaTerra "Storm Watch: a city-wide co-op event" (2026-12-16). One-off migration, safe to run again.
-- Run after economy, governance, treasury, residents and farm (statestock is optional).
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- storm | stormshift | stormgive | stormfund | stormrepair to aquaterra_storm().
--
-- Item 9 of the Upland comparison (decision of Alexander, 2026-12-16):
--  * Every storm_days days a named storm heads for one district. All residents prepare it together: a goal of
--    points (target_min, or target_per_player for every active resident, whichever is bigger). Active: did
--    something with their own TIDE on two different days of the last active_days days, so people who only looked in
--    once do not raise the goal (decision of Alexander, 2026-12-22).
--  * Points: a free shift once a UTC day (shift_points), goods from the storehouse (1 point a TIDE of Reserve
--    price; the goods go to the State stock), or TIDE to the State Treasury (1 point a TIDE).
--  * When the storm passes it is settled once (lazily, on any storm call, under an advisory lock). Paid from the
--    Reserve as income: every resident gets back the value they gave times the progress (at most 100 %), shifts
--    pay shift_tide TIDE a point the same way. If the goal was reached: +reward_pct % on top and the three
--    biggest helpers get top1 / top2 / top3 TIDE more; the district counts one more storm weathered.
--  * Damage (decision of Alexander, 2026-12-26), from storm damage_from on. When the goal was missed, the storm hits the
--    district it was heading for: 10 to 30 percent (the further from the goal, the more) of the harvest on the fields is lost, houses
--    earn half until they are repaired (TIDE to the State Treasury and tools; missing tools are bought at the depot
--    price), and roads of residents lose the same share of their condition (their owners repair them as always).
--    Whoever collected safe_points points in this storm loses nothing: three free shifts are enough. Residents who
--    joined less than newcomer_days days ago are spared too. Owners in the district get a notice when the storm appears.
--  Run levels.sql before this file; after a new run of levels.sql or build.sql run this file again.

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_storm_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_storm_params (key, value, note) VALUES
  ('storm_days', 3, 'Days a storm lasts; the next one starts when it passes'),
  ('target_min', 3000, 'Smallest storm goal, points'),
  ('target_per_player', 600, 'Goal points for every active resident'),
  ('active_days', 7, 'A resident counts for the goal when active on two different days of this many last days'),
  ('shift_points', 40, 'Points for the free daily shift'),
  ('shift_tide', 1, 'TIDE a shift point pays at the end (times progress)'),
  ('reward_pct', 25, 'Extra percent on what was given if the goal is reached'),
  ('top1', 300, 'TIDE for the biggest helper if the goal is reached'),
  ('top2', 150, 'TIDE for the second helper'),
  ('top3', 75, 'TIDE for the third helper'),
  ('safe_points', 100, 'Points that protect everything a resident owns from this storm'),
  ('loss_min', 10, 'Damage when the goal was almost reached, percent'),
  ('loss_max', 30, 'Damage when nobody helped, percent'),
  ('newcomer_days', 7, 'Residents who joined less than this many days ago are spared')
ON CONFLICT (key) DO NOTHING;
DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM aquaterra_storm_params WHERE key = 'first_start') THEN
    INSERT INTO aquaterra_storm_params (key, value, note)
    VALUES ('first_start', extract(epoch FROM date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'), 'Storm 1 starts here (unix seconds, UTC midnight)');
  END IF;
END $do$;
CREATE OR REPLACE FUNCTION aquaterra_storm_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_storm_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_storms (
  id int PRIMARY KEY,
  name text NOT NULL,
  district_id int NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  target bigint NOT NULL,
  points bigint NOT NULL DEFAULT 0,
  reached boolean,
  paid bigint,
  settled_at timestamptz
);

CREATE TABLE IF NOT EXISTS aquaterra_storm_gifts (
  id bigserial PRIMARY KEY,
  storm_id int NOT NULL REFERENCES aquaterra_storms (id),
  email text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('shift', 'goods', 'tide')),
  good text,
  units bigint,
  points bigint NOT NULL,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_storm_gifts_storm ON aquaterra_storm_gifts (storm_id, email);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_storm_gifts_shift ON aquaterra_storm_gifts (storm_id, email, day) WHERE kind = 'shift';

-- What a storm did to the plots of residents. Houses stay damaged until repaired_at; fields and roads are only a record.
CREATE TABLE IF NOT EXISTS aquaterra_storm_damage (
  id bigserial PRIMARY KEY,
  storm_id int NOT NULL REFERENCES aquaterra_storms (id),
  email text NOT NULL,
  what text NOT NULL CHECK (what IN ('house', 'field', 'road')),
  plot_id int,
  ref text,
  pct int NOT NULL,
  lost bigint NOT NULL DEFAULT 0,
  tide bigint NOT NULL DEFAULT 0,
  tools int NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now(),
  repaired_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_storm_damage_house ON aquaterra_storm_damage (plot_id) WHERE what = 'house' AND repaired_at IS NULL;
CREATE INDEX IF NOT EXISTS aquaterra_storm_damage_email ON aquaterra_storm_damage (email, storm_id);

CREATE TABLE IF NOT EXISTS aquaterra_storm_rewards (
  storm_id int NOT NULL REFERENCES aquaterra_storms (id),
  email text NOT NULL,
  points bigint NOT NULL,
  place int,
  tide bigint NOT NULL,
  PRIMARY KEY (storm_id, email)
);

-- ------------------------------------------------------------------ helpers

CREATE OR REPLACE FUNCTION aquaterra_storm_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_storm_name(n int) RETURNS text LANGUAGE sql IMMUTABLE AS $fn$
  SELECT (ARRAY['Aurelia', 'Boreas', 'Calypso', 'Draco', 'Eirene', 'Fenrir', 'Galatea', 'Hyperion', 'Isolde', 'Jormun', 'Kestrel', 'Leviathan'])[1 + (n - 1) % 12]
$fn$;

-- Residents who come back: they moved their own TIDE on two different UTC days lately. The welcome gift has no actor.
CREATE OR REPLACE FUNCTION aquaterra_storm_active() RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT count(*) FROM (
    SELECT l.actor FROM aquaterra_ledger l JOIN aquaterra_players p ON p.email = l.actor
    WHERE l.at > now() - make_interval(days => greatest(1, aquaterra_storm_param('active_days'))::int)
    GROUP BY l.actor HAVING count(DISTINCT (l.at AT TIME ZONE 'UTC')::date) > 1) a
$fn$;

-- The first storm that can do damage: the one after the storm that was on when this rule came.
INSERT INTO aquaterra_storm_params (key, value, note)
SELECT 'damage_from', COALESCE((SELECT max(id) FROM aquaterra_storms), 0) + 1, 'The first storm that can damage' ON CONFLICT (key) DO NOTHING;

-- A house hit by a storm earns half. Building anew (a later ready_at) mends it as well.
CREATE OR REPLACE FUNCTION aquaterra_storm_wear(b aquaterra_buildings) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN EXISTS (SELECT 1 FROM aquaterra_storm_damage d WHERE d.plot_id = b.plot_id AND d.what = 'house' AND d.repaired_at IS NULL AND b.ready_at <= d.at)
    THEN 0.5 ELSE 1 END
$fn$;
DO $do$
DECLARE src text := pg_get_functiondef('aquaterra_build_pending(aquaterra_buildings)'::regprocedure); a text := 'aquaterra_build_boost(b) *';
BEGIN
  IF position('aquaterra_storm_wear(b)' IN src) > 0 THEN RETURN; END IF;
  IF position(a IN src) = 0 THEN RAISE EXCEPTION 'storm: income anchor not found'; END IF;
  EXECUTE replace(src, a, a || ' aquaterra_storm_wear(b) *');
END $do$;

-- Is this resident spared: enough points in this storm, or new in the world.
CREATE OR REPLACE FUNCTION aquaterra_storm_safe(sid int, who text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT sum(points) FROM aquaterra_storm_gifts WHERE storm_id = sid AND email = who), 0) >= aquaterra_storm_param('safe_points')
    OR EXISTS (SELECT 1 FROM aquaterra_players WHERE email = who AND created_at > now() - make_interval(days => aquaterra_storm_param('newcomer_days')::int))
$fn$;

-- Plots of residents in the district of a storm.
CREATE OR REPLACE FUNCTION aquaterra_storm_plots(did int) RETURNS TABLE (plot_id int, owner text, address text) LANGUAGE sql STABLE AS $fn$
  SELECT o.plot_id, o.owner, p.address FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id
    JOIN aquaterra_players y ON y.email = o.owner WHERE p.district = (SELECT name FROM aquaterra_districts WHERE id = did)
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_storm_warn(sid int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE s aquaterra_storms; o record;
BEGIN
  SELECT * INTO s FROM aquaterra_storms WHERE id = sid;
  IF s.id < aquaterra_storm_param('damage_from') OR s.ends_at <= now() THEN RETURN; END IF;
  FOR o IN SELECT owner, count(*) n FROM aquaterra_storm_plots(s.district_id) GROUP BY owner LOOP
    IF NOT aquaterra_storm_safe(sid, o.owner) THEN
      PERFORM aquaterra_notice(o.owner, 'storm', format('Storm %s is heading for %s, where you own land. Collect %s points on the Storm page and it cannot harm you. Three free shifts are enough.',
        s.name, (SELECT name FROM aquaterra_districts WHERE id = s.district_id), aquaterra_storm_param('safe_points')));
    END IF;
  END LOOP;
END $fn$;

-- The goal was missed: the storm hits the district.
CREATE OR REPLACE FUNCTION aquaterra_storm_hit(sid int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE s aquaterra_storms; o record; f record; v_pct int; v_new bigint; v_lost bigint; v_houses int; v_fields int; v_roads int; v_inv bigint; v_place text;
BEGIN
  SELECT * INTO s FROM aquaterra_storms WHERE id = sid;
  v_pct := round(aquaterra_storm_param('loss_min') + (aquaterra_storm_param('loss_max') - aquaterra_storm_param('loss_min'))
    * (1 - least(1, s.points::numeric / greatest(s.target, 1))))::int;
  SELECT name INTO v_place FROM aquaterra_districts WHERE id = s.district_id;
  FOR o IN SELECT DISTINCT owner FROM (SELECT owner FROM aquaterra_storm_plots(s.district_id)
      UNION SELECT r.owner FROM aquaterra_storm_roads(s.district_id) r) q ORDER BY owner LOOP
    IF aquaterra_storm_safe(sid, o.owner) THEN CONTINUE; END IF;
    v_lost := 0; v_houses := 0; v_fields := 0; v_roads := 0;
    FOR f IN SELECT ff.plot_id, ff.units FROM aquaterra_farm_fields ff JOIN aquaterra_storm_plots(s.district_id) p ON p.plot_id = ff.plot_id
        WHERE p.owner = o.owner AND ff.planted_at < s.ends_at ORDER BY ff.plot_id FOR UPDATE OF ff LOOP
      v_new := greatest(1, floor(f.units * (100 - v_pct) / 100.0))::bigint;
      CONTINUE WHEN v_new >= f.units;
      UPDATE aquaterra_farm_fields SET units = v_new WHERE plot_id = f.plot_id;
      INSERT INTO aquaterra_storm_damage (storm_id, email, what, plot_id, pct, lost, repaired_at) VALUES (sid, o.owner, 'field', f.plot_id, v_pct, f.units - v_new, now());
      v_fields := v_fields + 1; v_lost := v_lost + f.units - v_new;
    END LOOP;
    FOR f IN SELECT b.plot_id, b.invested FROM aquaterra_buildings b JOIN aquaterra_storm_plots(s.district_id) p ON p.plot_id = b.plot_id
        WHERE p.owner = o.owner AND b.kind <> 'empty' AND b.ready_at <= s.ends_at ORDER BY b.plot_id LOOP
      CONTINUE WHEN EXISTS (SELECT 1 FROM aquaterra_storm_damage d JOIN aquaterra_buildings b ON b.plot_id = d.plot_id
        WHERE d.plot_id = f.plot_id AND d.what = 'house' AND d.repaired_at IS NULL AND b.ready_at <= d.at);
      UPDATE aquaterra_storm_damage SET repaired_at = now() WHERE plot_id = f.plot_id AND what = 'house' AND repaired_at IS NULL;
      BEGIN
        PERFORM aquaterra_build_collect(f.plot_id, o.owner);   -- what it earned before the storm, at the full rate
      EXCEPTION WHEN raise_exception THEN NULL;                -- an empty Reserve must not stop the storm
      END;
      v_inv := greatest(0, f.invested);
      INSERT INTO aquaterra_storm_damage (storm_id, email, what, plot_id, pct, tide, tools)
        VALUES (sid, o.owner, 'house', f.plot_id, v_pct, greatest(5, least(200, ceil(v_inv * v_pct / 400.0)))::bigint, greatest(1, round(v_pct / 10.0))::int);
      v_houses := v_houses + 1;
    END LOOP;
    FOR f IN SELECT * FROM aquaterra_storm_roads(s.district_id) r WHERE r.owner = o.owner LOOP
      PERFORM aquaterra_road_settle(f.id);
      UPDATE aquaterra_roads SET cond = greatest(0, cond - v_pct) WHERE id = f.id;
      INSERT INTO aquaterra_storm_damage (storm_id, email, what, ref, pct, repaired_at) VALUES (sid, o.owner, 'road', f.id, v_pct, now());
      v_roads := v_roads + 1;
    END LOOP;
    IF v_fields + v_houses + v_roads > 0 THEN
      PERFORM aquaterra_notice(o.owner, 'storm', format('Storm %s hit %s: the city missed its goal. Fields hit: %s (%s units lost). Houses to repair: %s. Roads worn: %s. Repair your houses on the Storm page.',
        s.name, v_place, v_fields, v_lost, v_houses, v_roads));
    END IF;
  END LOOP;
END $fn$;

-- Roads of residents that touch the district (none where roads.sql is not installed).
CREATE OR REPLACE FUNCTION aquaterra_storm_roads(did int) RETURNS TABLE (id text, owner text) LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF to_regclass('aquaterra_roads') IS NULL THEN RETURN; END IF;
  RETURN QUERY EXECUTE format('SELECT r.id, r.owner FROM aquaterra_roads r WHERE r.owner IS NOT NULL AND %s IN (r.a, r.b)', did);
END $fn$;

-- What a tool costs when the storehouse has none left: the Builder Depot price.
CREATE OR REPLACE FUNCTION aquaterra_storm_tool_price() RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT ceil(greatest(1, COALESCE(aquaterra_farm_price('tools'), 0)) * 1.5)
$fn$;

-- The storm that is on now (created on first need). Storms follow each other without a gap.
CREATE OR REPLACE FUNCTION aquaterra_storm_current() RETURNS aquaterra_storms LANGUAGE plpgsql AS $fn$
DECLARE s aquaterra_storms; v_len interval := make_interval(days => greatest(1, aquaterra_storm_param('storm_days')::int));
  v_first timestamptz := to_timestamp(aquaterra_storm_param('first_start')); v_n int; v_d int; v_t bigint;
BEGIN
  v_n := 1 + floor(extract(epoch FROM (now() - v_first)) / extract(epoch FROM v_len))::int;
  IF v_n < 1 THEN v_n := 1; END IF;
  SELECT * INTO s FROM aquaterra_storms WHERE id = v_n;
  IF FOUND THEN RETURN s; END IF;
  SELECT id INTO v_d FROM aquaterra_districts WHERE cx IS NOT NULL ORDER BY md5('storm:' || v_n || ':' || id) LIMIT 1;
  v_t := greatest(aquaterra_storm_param('target_min'), aquaterra_storm_param('target_per_player') * aquaterra_storm_active())::bigint;
  INSERT INTO aquaterra_storms (id, name, district_id, starts_at, ends_at, target)
  VALUES (v_n, aquaterra_storm_name(v_n), COALESCE(v_d, 1), v_first + v_len * (v_n - 1), v_first + v_len * v_n, v_t)
  ON CONFLICT (id) DO NOTHING;
  IF FOUND THEN PERFORM aquaterra_storm_warn(v_n); END IF;
  SELECT * INTO s FROM aquaterra_storms WHERE id = v_n;
  RETURN s;
END $fn$;

-- Settles every storm that has passed and is not settled yet. Pays everyone who helped.
CREATE OR REPLACE FUNCTION aquaterra_storm_settle() RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE s aquaterra_storms; e record; v_p numeric; v_tide numeric; v_total bigint; k int; v_top bigint;
BEGIN
  FOR s IN SELECT * FROM aquaterra_storms WHERE settled_at IS NULL AND ends_at <= now() ORDER BY id LOOP
    IF NOT pg_try_advisory_xact_lock(hashtext('aquaterra_storm:' || s.id)) THEN CONTINUE; END IF;
    IF (SELECT settled_at FROM aquaterra_storms WHERE id = s.id) IS NOT NULL THEN CONTINUE; END IF;
    v_p := least(1, s.points::numeric / greatest(s.target, 1));
    v_total := 0; k := 0;
    FOR e IN SELECT email, sum(points) pts, sum(points) FILTER (WHERE kind = 'shift') sh, sum(points) FILTER (WHERE kind <> 'shift') val
             FROM aquaterra_storm_gifts WHERE storm_id = s.id GROUP BY email ORDER BY sum(points) DESC, min(id) LOOP
      k := k + 1;
      v_tide := COALESCE(e.val, 0) * v_p + COALESCE(e.sh, 0) * aquaterra_storm_param('shift_tide') * v_p;
      v_top := 0;
      IF s.points >= s.target THEN
        v_tide := v_tide + COALESCE(e.val, 0) * aquaterra_storm_param('reward_pct') / 100.0;
        IF k <= 3 THEN v_top := aquaterra_storm_param('top' || k)::bigint; END IF;
      END IF;
      v_tide := floor(v_tide) + v_top;
      INSERT INTO aquaterra_storm_rewards (storm_id, email, points, place, tide) VALUES (s.id, e.email, e.pts, k, v_tide::bigint);
      IF v_tide >= 1 THEN
        PERFORM aquaterra_move('treasury', e.email, v_tide::bigint, 'income', NULL, format('Storm %s: thanks for your help', s.name), e.email);
        PERFORM aquaterra_notice(e.email, 'storm', format('Storm %s has passed. %s. You helped with %s points and got %s TIDE.',
          s.name, CASE WHEN s.points >= s.target THEN 'The city held' ELSE 'The city held part of the line' END, e.pts, v_tide::bigint));
      END IF;
      v_total := v_total + v_tide::bigint;
    END LOOP;
    UPDATE aquaterra_storms SET reached = (points >= target), paid = v_total, settled_at = now() WHERE id = s.id;
    IF s.points < s.target AND s.id >= aquaterra_storm_param('damage_from') THEN PERFORM aquaterra_storm_hit(s.id); END IF;
  END LOOP;
END $fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_storm_view(me text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE s aquaterra_storms := aquaterra_storm_current(); res jsonb; today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  res := jsonb_build_object(
    'storm', jsonb_build_object('id', s.id, 'name', s.name, 'district', (SELECT name FROM aquaterra_districts WHERE id = s.district_id),
      'districtId', s.district_id, 'starts', floor(extract(epoch FROM s.starts_at)), 'ends', floor(extract(epoch FROM s.ends_at)),
      'target', s.target, 'points', s.points,
      'helpers', (SELECT count(DISTINCT email) FROM aquaterra_storm_gifts WHERE storm_id = s.id),
      'top', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(email), 'points', pts) ORDER BY pts DESC, f)
        FROM (SELECT email, sum(points) pts, min(id) f FROM aquaterra_storm_gifts WHERE storm_id = s.id GROUP BY email ORDER BY 2 DESC, 3 LIMIT 10) z), '[]'::jsonb)),
    'rules', jsonb_build_object('days', aquaterra_storm_param('storm_days'), 'shiftPoints', aquaterra_storm_param('shift_points'),
      'shiftTide', aquaterra_storm_param('shift_tide'), 'rewardPct', aquaterra_storm_param('reward_pct'),
      'top', jsonb_build_array(aquaterra_storm_param('top1'), aquaterra_storm_param('top2'), aquaterra_storm_param('top3')),
      'safePoints', aquaterra_storm_param('safe_points'), 'lossMin', aquaterra_storm_param('loss_min'), 'lossMax', aquaterra_storm_param('loss_max'),
      'damage', s.id >= aquaterra_storm_param('damage_from')),
    'past', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'name', p.name, 'district', (SELECT name FROM aquaterra_districts WHERE id = p.district_id),
        'target', p.target, 'points', p.points, 'reached', p.reached, 'paid', p.paid) ORDER BY p.id DESC)
      FROM (SELECT * FROM aquaterra_storms WHERE settled_at IS NOT NULL ORDER BY id DESC LIMIT 6) p), '[]'::jsonb),
    'weathered', (SELECT count(*) FROM aquaterra_storms WHERE reached),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'free', aquaterra_storm_free(me),
    'points', COALESCE((SELECT sum(points) FROM aquaterra_storm_gifts WHERE storm_id = s.id AND email = me), 0),
    'given', COALESCE((SELECT sum(points) FROM aquaterra_storm_gifts WHERE storm_id = s.id AND email = me AND kind <> 'shift'), 0),
    'shifts', COALESCE((SELECT sum(points) FROM aquaterra_storm_gifts WHERE storm_id = s.id AND email = me AND kind = 'shift'), 0),
    'shiftDone', EXISTS (SELECT 1 FROM aquaterra_storm_gifts WHERE storm_id = s.id AND email = me AND kind = 'shift' AND day = today),
    'store', COALESCE((SELECT jsonb_agg(jsonb_build_object('good', b.crop, 'units', b.units, 'price', aquaterra_farm_price(b.crop)) ORDER BY b.crop)
      FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0 AND COALESCE(aquaterra_farm_price(b.crop), 0) > 0), '[]'::jsonb),
    'safe', aquaterra_storm_safe(s.id, me),
    'atRisk', (SELECT count(*) FROM aquaterra_storm_plots(s.district_id) WHERE owner = me),
    'repairs', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', d.plot_id, 'address', p.address, 'tide', d.tide + greatest(0, d.tools - i.have) * aquaterra_storm_tool_price(),
        'tools', d.tools, 'haveTools', i.have, 'storm', (SELECT name FROM aquaterra_storms WHERE id = d.storm_id)) ORDER BY d.id)
      FROM aquaterra_storm_damage d JOIN aquaterra_plot_owners o ON o.plot_id = d.plot_id AND o.owner = me JOIN aquaterra_plots p ON p.id = d.plot_id
      JOIN aquaterra_buildings b ON b.plot_id = d.plot_id AND b.ready_at <= d.at AND b.kind <> 'empty'
      CROSS JOIN (SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = me AND crop = 'tools'), 0) AS have) i
      WHERE d.what = 'house' AND d.repaired_at IS NULL), '[]'::jsonb),
    'last', (SELECT jsonb_build_object('name', st.name, 'points', r.points, 'place', r.place, 'tide', r.tide, 'reached', st.reached)
      FROM aquaterra_storm_rewards r JOIN aquaterra_storms st ON st.id = r.storm_id WHERE r.email = me ORDER BY r.storm_id DESC LIMIT 1),
    'earned', COALESCE((SELECT sum(tide) FROM aquaterra_storm_rewards WHERE email = me), 0)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, crop (good), units}
CREATE OR REPLACE FUNCTION aquaterra_storm(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; s aquaterra_storms; d aquaterra_storm_damage; v_have int; v_txt text; v_units bigint; v_pts bigint; v_price numeric; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'storm' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'units', '');
  v_units := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::bigint END;
  BEGIN
    PERFORM aquaterra_storm_settle();
    s := aquaterra_storm_current();

    IF act = 'stormshift' THEN
      v_pts := aquaterra_storm_param('shift_points')::bigint;
      INSERT INTO aquaterra_storm_gifts (storm_id, email, kind, points) VALUES (s.id, me, 'shift', v_pts);
      res := jsonb_build_object('added', v_pts);

    ELSIF act = 'stormgive' THEN
      IF v_units IS NULL OR v_units < 1 THEN RAISE EXCEPTION 'units'; END IF;
      v_txt := left(COALESCE(req->>'crop', ''), 20);
      v_price := COALESCE(aquaterra_farm_price(v_txt), 0);
      IF v_price <= 0 THEN RAISE EXCEPTION 'not_found'; END IF;
      v_pts := floor(v_units * v_price)::bigint;
      IF v_pts < 1 THEN RAISE EXCEPTION 'units'; END IF;
      UPDATE aquaterra_farm_barn SET units = units - v_units WHERE email = me AND crop = v_txt AND units >= v_units;
      IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
      IF to_regprocedure('aquaterra_state_stock_put(text,bigint,text,text,text)') IS NOT NULL THEN
        EXECUTE format('SELECT aquaterra_state_stock_put(%L, %s, %L, %L, %L)', v_txt, v_units, 'storm', me, 'storm:' || s.id);
      END IF;
      INSERT INTO aquaterra_storm_gifts (storm_id, email, kind, good, units, points) VALUES (s.id, me, 'goods', v_txt, v_units, v_pts);
      res := jsonb_build_object('added', v_pts);

    ELSIF act = 'stormfund' THEN
      IF v_units IS NULL OR v_units < 1 THEN RAISE EXCEPTION 'units'; END IF;
      IF aquaterra_storm_free(me) < v_units THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_units, 'storm_fund', NULL, 'Storm ' || s.name || ': defence fund', me);
      INSERT INTO aquaterra_storm_gifts (storm_id, email, kind, points) VALUES (s.id, me, 'tide', v_units);
      res := jsonb_build_object('added', v_units);

    ELSIF act = 'stormrepair' THEN
      SELECT x.* INTO d FROM aquaterra_storm_damage x JOIN aquaterra_plot_owners o ON o.plot_id = x.plot_id AND o.owner = me
        WHERE x.what = 'house' AND x.repaired_at IS NULL AND x.plot_id::text = req->>'plotId' FOR UPDATE OF x;
      IF d.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      v_have := least(d.tools, COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = me AND crop = 'tools' FOR UPDATE), 0));
      v_pts := d.tide + (d.tools - v_have) * aquaterra_storm_tool_price();
      IF aquaterra_storm_free(me) < v_pts THEN RAISE EXCEPTION 'insufficient'; END IF;
      IF v_have > 0 THEN UPDATE aquaterra_farm_barn SET units = units - v_have WHERE email = me AND crop = 'tools'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_pts, 'storm_repair', d.plot_id, 'Repair after a storm', me);
      PERFORM aquaterra_build_collect(d.plot_id, me);          -- the days with damage, at the half rate
      UPDATE aquaterra_buildings SET income_from = now() WHERE plot_id = d.plot_id;
      UPDATE aquaterra_storm_damage SET repaired_at = now() WHERE id = d.id;
      res := jsonb_build_object('repaired', d.plot_id);

    ELSIF act <> 'storm' THEN
      RAISE EXCEPTION 'action';
    END IF;
    IF (res->>'added') IS NOT NULL THEN
      UPDATE aquaterra_storms SET points = points + (res->>'added')::bigint WHERE id = s.id;
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_storm_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'shift_done'
      WHEN SQLERRM IN ('not_found', 'insufficient', 'units', 'nothing', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('''stormrepair''' IN src) > 0 THEN RETURN; END IF;
  IF position('''stormgive'', ''stormfund'')' IN src) > 0 THEN
    EXECUTE replace(src, '''stormgive'', ''stormfund'')', '''stormgive'', ''stormfund'', ''stormrepair'')');
    RETURN;
  END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'storm route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Storm Watch, the city co-op event: server/storm/storm.sql, same webhook.\n  IF act IN (''storm'', ''stormshift'', ''stormgive'', ''stormfund'', ''stormrepair'') THEN RETURN aquaterra_storm(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
