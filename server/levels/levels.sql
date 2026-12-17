-- AquaTerra "Building levels and district levels that pay" (2026-12-17). One-off migration, safe to run again.
-- Run after economy, treasury, build, farm, industry, city and projects.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters, no dollar sign right before a quote,
-- no apostrophes in comments.
--
-- Deferred item 5 (decision of Alexander, 2026-12-17): levels of buildings and districts.
--  * Building levels. A finished cottage or skyscraper of the owner can be raised level by level, 1..max_level
--    (Renovated, Comfort, Premium, Luxury, Iconic). Each level adds level_pct percent to its daily income.
--    Price of a level: daily base income x cost_days x the new level, in TIDE to the State Treasury, plus
--    building materials (materials_per_level x the new level, x the tower level for skyscrapers): the owner
--    uses what is in the storehouse first, the rest is bought at the Builder Depot price inside the TIDE price.
--    Income earned so far is paid out first, at the old rate. A level belongs to the building it was made for:
--    when the building is replaced (other kind or height) the level no longer counts.
--  * District levels (server/projects/projects.sql: Settlement, Town, City, Metropolis by NPC residents + jobs) now
--    pay: buildings in a Town earn town_pct more, in a City city_pct more, in a Metropolis metropolis_pct more.
--    District levels are cached and refreshed at most once an hour (aquaterra_levels_refresh).
--  * The factor works through aquaterra_build_boost() inside aquaterra_build_pending() of build.sql, so the
--    income on the plot card and on collect follow it. Nothing is taken from anyone.
-- Reached through the farm webhook: actions estates | estateup (aquaterra_estates()).

CREATE TABLE IF NOT EXISTS aquaterra_level_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_level_params (key, value, note) VALUES
  ('max_level', 5, 'Highest building level'),
  ('level_pct', 20, 'Extra income of a building per level, percent'),
  ('cost_days', 10, 'Price of a level: days of base income x the new level'),
  ('materials_per_level', 10, 'Building materials per level (x the new level, x the tower level for skyscrapers)'),
  ('town_pct', 5, 'Extra income of buildings in a district of level Town, percent'),
  ('city_pct', 10, 'Extra income of buildings in a district of level City, percent'),
  ('metropolis_pct', 20, 'Extra income of buildings in a district of level Metropolis, percent')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_level_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_level_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_building_levels (
  plot_id int PRIMARY KEY REFERENCES aquaterra_plots (id),
  kind text NOT NULL,            -- the building it was made for
  height int NOT NULL,           -- its level of build.sql (tower 1..3, cottage 0)
  level int NOT NULL CHECK (level >= 0),
  invested bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aquaterra_district_levels (
  district text PRIMARY KEY,
  score bigint NOT NULL,
  level int NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

-- Refresh the district level cache (at most once an hour unless forced).
CREATE OR REPLACE FUNCTION aquaterra_levels_refresh(force boolean) RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
  IF to_regprocedure('aquaterra_district_scores()') IS NULL THEN RETURN; END IF;
  IF NOT force AND EXISTS (SELECT 1 FROM aquaterra_district_levels WHERE at > now() - interval '1 hour') THEN RETURN; END IF;
  IF NOT pg_try_advisory_xact_lock(hashtext('aquaterra_levels_refresh')) THEN RETURN; END IF;
  DELETE FROM aquaterra_district_levels;
  INSERT INTO aquaterra_district_levels (district, score, level)
  SELECT s.district, s.people + s.jobs, aquaterra_district_level(s.people + s.jobs) FROM aquaterra_district_scores() s;
  IF NOT FOUND THEN INSERT INTO aquaterra_district_levels (district, score, level) VALUES ('', 0, 0); END IF;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_district_bonus(lvl int) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT CASE WHEN lvl >= 4 THEN aquaterra_level_param('metropolis_pct') WHEN lvl = 3 THEN aquaterra_level_param('city_pct')
  WHEN lvl = 2 THEN aquaterra_level_param('town_pct') ELSE 0 END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_plot_district_level(pid int) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT l.level FROM aquaterra_district_levels l JOIN aquaterra_plots p ON p.district = l.district WHERE p.id = pid), 0) $fn$;

-- The level of this building (0 when none or made for another building).
CREATE OR REPLACE FUNCTION aquaterra_building_level(b aquaterra_buildings) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT level FROM aquaterra_building_levels WHERE plot_id = b.plot_id AND kind = b.kind AND height = b.level), 0) $fn$;

-- Income factor used by aquaterra_build_pending() in build.sql.
CREATE OR REPLACE FUNCTION aquaterra_build_boost(b aquaterra_buildings) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT (1 + aquaterra_building_level(b) * aquaterra_level_param('level_pct') / 100.0)
  * (1 + aquaterra_district_bonus(aquaterra_plot_district_level(b.plot_id)) / 100.0) $fn$;

-- The same income function as build.sql (which carries it too), so the factor counts without rerunning build.sql.
CREATE OR REPLACE FUNCTION aquaterra_build_pending(b aquaterra_buildings) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT CASE WHEN b.kind = 'empty' OR b.ready_at > now() THEN 0 ELSE
  floor(aquaterra_build_rate(b.kind, b.level) * aquaterra_build_boost(b) * least(extract(epoch FROM now() - greatest(b.income_from, b.ready_at)) / 86400.0,
    aquaterra_build_param('income_cap_days')::numeric))::bigint END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_level_materials(b aquaterra_buildings, lvl int) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT (aquaterra_level_param('materials_per_level') * lvl * CASE WHEN b.kind = 'tower' THEN greatest(1, b.level) ELSE 1 END)::bigint $fn$;

CREATE OR REPLACE FUNCTION aquaterra_level_price(b aquaterra_buildings, lvl int) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT (aquaterra_build_rate(b.kind, b.level) * aquaterra_level_param('cost_days') * lvl)::bigint $fn$;

CREATE OR REPLACE FUNCTION aquaterra_estates_view(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'rules', jsonb_build_object('maxLevel', aquaterra_level_param('max_level'), 'levelPct', aquaterra_level_param('level_pct'),
      'townPct', aquaterra_level_param('town_pct'), 'cityPct', aquaterra_level_param('city_pct'), 'metropolisPct', aquaterra_level_param('metropolis_pct'),
      'depot', CASE WHEN to_regprocedure('aquaterra_ind_depot(text)') IS NULL THEN NULL ELSE aquaterra_ind_depot('materials') END),
    'districts', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', district, 'score', score, 'level', level, 'bonus', aquaterra_district_bonus(level))
        ORDER BY score DESC, district) FROM aquaterra_district_levels WHERE district <> '' AND level >= 1), '[]'::jsonb),
    'me', CASE WHEN me IS NULL THEN NULL ELSE jsonb_build_object(
      'materials', COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = me AND crop = 'materials'), 0),
      'buildings', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', b.plot_id, 'address', p.address, 'district', p.district,
          'kind', b.kind, 'height', b.level, 'floors', aquaterra_build_floors(b.kind, b.level), 'ready', b.ready_at <= now(),
          'base', aquaterra_build_rate(b.kind, b.level), 'level', aquaterra_building_level(b),
          'districtLevel', aquaterra_plot_district_level(b.plot_id), 'districtBonus', aquaterra_district_bonus(aquaterra_plot_district_level(b.plot_id)),
          'perDay', round(aquaterra_build_rate(b.kind, b.level) * aquaterra_build_boost(b), 2), 'pending', aquaterra_build_pending(b),
          'nextPrice', CASE WHEN aquaterra_building_level(b) < aquaterra_level_param('max_level') THEN aquaterra_level_price(b, aquaterra_building_level(b) + 1) END,
          'nextMaterials', CASE WHEN aquaterra_building_level(b) < aquaterra_level_param('max_level') THEN aquaterra_level_materials(b, aquaterra_building_level(b) + 1) END)
          ORDER BY aquaterra_build_rate(b.kind, b.level) DESC, b.plot_id)
        FROM aquaterra_buildings b JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id AND o.owner = me
        JOIN aquaterra_plots p ON p.id = b.plot_id WHERE b.kind <> 'empty'), '[]'::jsonb)) END)
$fn$;

-- req: {action: estates | estateup, session, plotId}
CREATE OR REPLACE FUNCTION aquaterra_estates(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := COALESCE(req->>'action', ''); me text; pid int; b aquaterra_buildings; v_lvl int; v_price bigint; v_mat bigint;
  v_own bigint; v_buy bigint; v_txt text; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'estates' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'plotId', '');
  pid := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::int END;
  BEGIN
    PERFORM aquaterra_levels_refresh(false);
    IF act = 'estateup' THEN
      PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'not_owner'; END IF;
      SELECT * INTO b FROM aquaterra_buildings WHERE plot_id = pid FOR UPDATE;
      IF b.plot_id IS NULL OR b.kind = 'empty' THEN RAISE EXCEPTION 'no_building'; END IF;
      IF b.ready_at > now() THEN RAISE EXCEPTION 'building'; END IF;
      v_lvl := aquaterra_building_level(b) + 1;
      IF v_lvl > aquaterra_level_param('max_level') THEN RAISE EXCEPTION 'max_level'; END IF;
      v_price := aquaterra_level_price(b, v_lvl);
      v_mat := aquaterra_level_materials(b, v_lvl);
      v_own := least(v_mat, COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = me AND crop = 'materials'), 0));
      v_buy := CASE WHEN to_regprocedure('aquaterra_ind_depot(text)') IS NULL THEN 0
        ELSE ceil((v_mat - v_own) * aquaterra_ind_depot('materials'))::bigint END;
      IF greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)) < v_price + v_buy THEN RAISE EXCEPTION 'insufficient'; END IF;
      -- income so far at the old rate
      PERFORM aquaterra_build_collect(pid, me);
      IF v_own > 0 THEN UPDATE aquaterra_farm_barn SET units = units - v_own WHERE email = me AND crop = 'materials'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_price + v_buy, 'build_level', pid,
        'Building level ' || v_lvl || ', ' || COALESCE((SELECT address FROM aquaterra_plots WHERE id = pid), ''), me);
      IF to_regclass('aquaterra_building_materials') IS NOT NULL THEN
        INSERT INTO aquaterra_building_materials (plot_id, resource, qty) VALUES (pid, 'materials', v_mat)
        ON CONFLICT (plot_id, resource) DO UPDATE SET qty = aquaterra_building_materials.qty + EXCLUDED.qty;
      END IF;
      INSERT INTO aquaterra_building_levels (plot_id, kind, height, level, invested) VALUES (pid, b.kind, b.level, v_lvl, v_price + v_buy)
      ON CONFLICT (plot_id) DO UPDATE SET kind = EXCLUDED.kind, height = EXCLUDED.height, level = EXCLUDED.level,
        invested = CASE WHEN aquaterra_building_levels.kind = EXCLUDED.kind AND aquaterra_building_levels.height = EXCLUDED.height
          THEN aquaterra_building_levels.invested ELSE 0 END + EXCLUDED.invested, updated_at = now();
      INSERT INTO aquaterra_build_log (plot_id, actor, action, kind, level, cost, fee) VALUES (pid, me, 'level', b.kind, b.level, v_price + v_buy, 0);
      res := jsonb_build_object('upgraded', pid, 'level', v_lvl, 'paid', v_price + v_buy, 'materials', v_own);
    ELSIF act <> 'estates' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_estates_view(me);
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN SQLERRM IN ('not_owner', 'no_building', 'building', 'max_level', 'insufficient',
      'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- First fill of the district level cache.
SELECT aquaterra_levels_refresh(true);

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- City Freight: server/freight/freight.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_estates(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'estates route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Building levels and district levels: server/levels/levels.sql, same webhook.\n  IF act IN (''estates'', ''estateup'') THEN RETURN aquaterra_estates(req); END IF;\n  IF to_regprocedure(''aquaterra_levels_refresh(boolean)'') IS NOT NULL THEN PERFORM aquaterra_levels_refresh(false); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
