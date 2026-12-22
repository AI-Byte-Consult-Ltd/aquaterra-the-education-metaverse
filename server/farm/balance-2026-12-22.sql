-- AquaTerra balance, 2026-12-22 (decision of Alexander). One-off migration for a database that already runs the game.
-- 1. A farm without workers brings in 70 % of the harvest (was 50 %). Companies stay at workforce_base_pct.
-- 2. The storm goal counts residents who come back, not everyone who ever signed up.
-- Same text as farm.sql, growth.sql, city.sql and storm.sql. Safe to run again. Run as one query (one transaction).

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('farm_base_pct', 70, 0, 100, 'Farms: harvest of a farm with no workers, % of full')
ON CONFLICT (key) DO NOTHING;
UPDATE aquaterra_gov_params SET label = 'Workforce: output of a company with no workers, % of full' WHERE key = 'workforce_base_pct';

CREATE OR REPLACE FUNCTION aquaterra_farm_harvest_staff(who text) RETURNS numeric LANGUAGE plpgsql STABLE AS $fn$
DECLARE base numeric := least(1, greatest(0, aquaterra_farm_law('farm_base_pct') / 100.0)); j bigint;
BEGIN
  IF to_regprocedure('aquaterra_city_staff(text)') IS NULL THEN RETURN 1; END IF;
  j := aquaterra_city_jobs_total(who);
  IF j = 0 THEN RETURN 1; END IF;
  RETURN round(base + (1 - base) * least(1, aquaterra_city_people(who)::numeric / j), 4);
END $fn$;

DO $do$
DECLARE src text := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
BEGIN
  IF strpos(src, 'aquaterra_farm_harvest_staff') > 0 THEN RETURN; END IF;
  IF strpos(src, 'aquaterra_farm_staff(me)') = 0 THEN RAISE EXCEPTION 'aquaterra_farm(jsonb): anchor not found'; END IF;
  src := replace(src, 'aquaterra_farm_staff(me)', 'aquaterra_farm_harvest_staff(me)');
  EXECUTE src;
END $do$;

DO $do$
DECLARE src text := pg_get_functiondef('aquaterra_farm_growth(text)'::regprocedure);
BEGIN
  IF strpos(src, 'aquaterra_farm_harvest_staff') > 0 THEN RETURN; END IF;
  IF strpos(src, 'aquaterra_farm_staff(who)') = 0 THEN RAISE EXCEPTION 'aquaterra_farm_growth(text): anchor not found'; END IF;
  src := replace(src, 'aquaterra_farm_staff(who)', 'aquaterra_farm_harvest_staff(who)');
  EXECUTE src;
END $do$;

DO $do$
DECLARE src text := pg_get_functiondef('aquaterra_city(jsonb)'::regprocedure);
BEGIN
  IF strpos(src, 'farmer boolean') > 0 THEN RETURN; END IF;
  IF strpos(src, 'me text; res jsonb := ''{}''::jsonb;') = 0 THEN RAISE EXCEPTION 'aquaterra_city(jsonb): anchor not found'; END IF;
  src := replace(src, 'me text; res jsonb := ''{}''::jsonb;', 'me text; res jsonb := ''{}''::jsonb; farmer boolean := false;');
  IF strpos(src, '      res := res || jsonb_build_object(''me'',') = 0 THEN RAISE EXCEPTION 'aquaterra_city(jsonb): anchor not found'; END IF;
  src := replace(src, '      res := res || jsonb_build_object(''me'',', '      -- only fields and no company: show the numbers of a farm
      farmer := NOT EXISTS (SELECT 1 FROM aquaterra_works w WHERE w.owner = me) AND EXISTS (SELECT 1 FROM aquaterra_farm_fields f WHERE f.owner = me);
      IF farmer THEN res := jsonb_set(res, ''{laws,basePct}'', to_jsonb(aquaterra_farm_law(''farm_base_pct''))); END IF;
      res := res || jsonb_build_object(''me'',');
  IF strpos(src, '''output'', aquaterra_city_staff(me),') = 0 THEN RAISE EXCEPTION 'aquaterra_city(jsonb): anchor not found'; END IF;
  src := replace(src, '''output'', aquaterra_city_staff(me),', '''output'', CASE WHEN farmer THEN aquaterra_farm_harvest_staff(me) ELSE aquaterra_city_staff(me) END,');
  EXECUTE src;
END $do$;

INSERT INTO aquaterra_storm_params (key, value, note) VALUES
  ('active_days', 7, 'A resident counts for the goal when active on two different days of this many last days')
ON CONFLICT (key) DO NOTHING;
UPDATE aquaterra_storm_params SET note = 'Goal points for every active resident' WHERE key = 'target_per_player';

CREATE OR REPLACE FUNCTION aquaterra_storm_active() RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT count(*) FROM (
    SELECT l.actor FROM aquaterra_ledger l JOIN aquaterra_players p ON p.email = l.actor
    WHERE l.at > now() - make_interval(days => greatest(1, aquaterra_storm_param('active_days'))::int)
    GROUP BY l.actor HAVING count(DISTINCT (l.at AT TIME ZONE 'UTC')::date) > 1) a
$fn$;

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
  SELECT * INTO s FROM aquaterra_storms WHERE id = v_n;
  RETURN s;
END $fn$;

-- The storm on now may already have the old goal.
UPDATE aquaterra_storms SET target = least(target, greatest(aquaterra_storm_param('target_min'), aquaterra_storm_param('target_per_player') * aquaterra_storm_active())::bigint)
WHERE settled_at IS NULL AND ends_at > now();
