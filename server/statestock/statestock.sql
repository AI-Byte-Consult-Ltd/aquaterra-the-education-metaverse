-- State storehouse (2026-11-29): everything residents sell to the state is kept, nothing disappears.
-- One-off migration, rerun-safe. Needs farm.sql, city.sql, orbit.sql, industry.sql, agency.sql.
--  * aquaterra_state_stock: what the state holds, per good (crop / resource / material / sky* Orbit good).
--  * aquaterra_state_stock_log: every receipt (source, good, units, resident, ref).
--  Sources: reserve (crops/resources sold to the Reserve on /farm), city (city orders /orders),
--  orbit (Orbit hold sold), house_sale (materials of a house sold to the Reserve),
--  plot_sale (materials of a building on a plot sold to the state, /agency).
--  Receipts come from AFTER INSERT triggers on the logs that the selling code already writes,
--  so the selling functions are not patched (only aquaterra_industry_salvage, guarded by md5).
--  Units never leave this storehouse yet: how the state uses them is decided later.

CREATE TABLE IF NOT EXISTS aquaterra_state_stock (
  good text PRIMARY KEY,
  units bigint NOT NULL DEFAULT 0 CHECK (units >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aquaterra_state_stock_log (
  id bigserial PRIMARY KEY,
  source text NOT NULL,
  good text NOT NULL,
  units bigint NOT NULL CHECK (units > 0),
  email text,
  ref text,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_state_stock_log_good ON aquaterra_state_stock_log (good);

CREATE OR REPLACE FUNCTION aquaterra_state_stock_put(g text, n bigint, src text, who text, r text) RETURNS void
LANGUAGE plpgsql AS $fn$
BEGIN
  IF g IS NULL OR coalesce(n, 0) < 1 THEN RETURN; END IF;
  INSERT INTO aquaterra_state_stock (good, units) VALUES (g, n)
  ON CONFLICT (good) DO UPDATE SET units = aquaterra_state_stock.units + EXCLUDED.units, updated_at = now();
  INSERT INTO aquaterra_state_stock_log (source, good, units, email, ref) VALUES (src, g, n, who, r);
END $fn$;

-- The Orbit resource as a storehouse good, same as aquaterra_ind_sky_key() in industry.sql.
CREATE OR REPLACE FUNCTION aquaterra_state_sky_key(res text) RETURNS text LANGUAGE sql IMMUTABLE AS
$fn$ SELECT left('sky' || lower(regexp_replace(res, '[^A-Za-z]', '', 'g')), 20) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_state_stock_farm_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  PERFORM aquaterra_state_stock_put(NEW.crop, NEW.units, NEW.kind, NEW.email, 'farm_log:' || NEW.id);
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_state_stock_farm ON aquaterra_farm_log;
CREATE TRIGGER aquaterra_state_stock_farm AFTER INSERT ON aquaterra_farm_log
  FOR EACH ROW WHEN (NEW.kind IN ('reserve', 'city') AND NEW.units > 0) EXECUTE FUNCTION aquaterra_state_stock_farm_tg();

CREATE OR REPLACE FUNCTION aquaterra_state_stock_orbit_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  PERFORM aquaterra_state_stock_put(aquaterra_state_sky_key(NEW.resource), NEW.units, 'orbit', NEW.email, 'orbit_log:' || NEW.id);
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_state_stock_orbit ON aquaterra_orbit_log;
CREATE TRIGGER aquaterra_state_stock_orbit AFTER INSERT ON aquaterra_orbit_log
  FOR EACH ROW WHEN (NEW.kind = 'sell' AND NEW.units > 0) EXECUTE FUNCTION aquaterra_state_stock_orbit_tg();

-- Plot sold to the state (/agency): the building is emptied there, its materials move to the state.
CREATE OR REPLACE FUNCTION aquaterra_state_stock_buyback_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE r record;
BEGIN
  FOR r IN DELETE FROM aquaterra_building_materials WHERE plot_id = NEW.plot_id RETURNING resource, qty LOOP
    PERFORM aquaterra_state_stock_put(r.resource, r.qty, 'plot_sale', NEW.seller, 'buyback:' || NEW.id);
  END LOOP;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_state_stock_buyback ON aquaterra_state_buybacks;
CREATE TRIGGER aquaterra_state_stock_buyback AFTER INSERT ON aquaterra_state_buybacks
  FOR EACH ROW EXECUTE FUNCTION aquaterra_state_stock_buyback_tg();

-- House sold to the Reserve: aquaterra_industry_salvage(act 'sell') hands the materials to the state.
-- Replaced only when the live body is the known one from industry.sql (old or this new version).
DO $do$
DECLARE h text;
BEGIN
  SELECT md5(prosrc) INTO h FROM pg_proc WHERE proname = 'aquaterra_industry_salvage';
  IF h IS NOT NULL AND h NOT IN ('5acf62e1bb0c04ff0c4c63e546550815', '990fd14168081822ba03aa75ee333ea2') THEN
    RAISE EXCEPTION 'aquaterra_industry_salvage in the database differs from industry.sql (md5 %)', h;
  END IF;
END $do$;

CREATE OR REPLACE FUNCTION aquaterra_industry_salvage(who text, pid int, act text, starter boolean) RETURNS jsonb
LANGUAGE plpgsql AS $fn$
DECLARE r record; n bigint; got jsonb := '{}'::jsonb;
BEGIN
  IF act <> 'sell' THEN
    IF starter AND NOT EXISTS (SELECT 1 FROM aquaterra_building_materials WHERE plot_id = pid) THEN
      FOR r IN SELECT * FROM aquaterra_ind_recipe('cottage', aquaterra_build_param('cottage_cost')) LOOP
        n := floor(r.qty * aquaterra_ind_law('industry_starter_salvage_pct') / 100.0);
        IF n > 0 THEN PERFORM aquaterra_farm_put(who, r.resource, n); got := got || jsonb_build_object(r.resource, n); END IF;
      END LOOP;
    ELSE
      FOR r IN SELECT * FROM aquaterra_building_materials WHERE plot_id = pid LOOP
        n := floor(r.qty * aquaterra_ind_law('industry_salvage_pct') / 100.0);
        IF n > 0 THEN PERFORM aquaterra_farm_put(who, r.resource, n); got := got || jsonb_build_object(r.resource, n); END IF;
      END LOOP;
    END IF;
    IF got <> '{}'::jsonb THEN
      INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id, units) VALUES (who, 'salvage', NULL, pid,
        (SELECT sum(value::bigint) FROM jsonb_each_text(got)));
    END IF;
  ELSIF to_regprocedure('aquaterra_state_stock_put(text,bigint,text,text,text)') IS NOT NULL THEN
    -- a house sold to the Reserve: its materials go to the state storehouse (server/statestock)
    FOR r IN SELECT * FROM aquaterra_building_materials WHERE plot_id = pid AND qty > 0 LOOP
      PERFORM aquaterra_state_stock_put(r.resource, r.qty::bigint, 'house_sale', who, 'plot:' || pid);
    END LOOP;
  END IF;
  DELETE FROM aquaterra_building_materials WHERE plot_id = pid;
  RETURN got;
END $fn$;

-- Once: what was already sold to the state before this storehouse existed (from the logs), and
-- materials still lying on plots that were sold to the state with no owner now.
DO $do$
DECLARE r record;
BEGIN
  IF EXISTS (SELECT 1 FROM aquaterra_state_stock_log WHERE ref LIKE 'backfill:%') THEN RETURN; END IF;
  FOR r IN SELECT crop, kind, sum(units)::bigint n FROM aquaterra_farm_log
      WHERE kind IN ('reserve', 'city') AND units > 0 AND crop IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM aquaterra_state_stock_log s WHERE s.ref = 'farm_log:' || aquaterra_farm_log.id)
      GROUP BY crop, kind LOOP
    PERFORM aquaterra_state_stock_put(r.crop, r.n, r.kind, NULL, 'backfill:farm_log');
  END LOOP;
  FOR r IN SELECT aquaterra_state_sky_key(resource) g, sum(units)::bigint n FROM aquaterra_orbit_log
      WHERE kind = 'sell' AND units > 0
        AND NOT EXISTS (SELECT 1 FROM aquaterra_state_stock_log s WHERE s.ref = 'orbit_log:' || aquaterra_orbit_log.id)
      GROUP BY 1 LOOP
    PERFORM aquaterra_state_stock_put(r.g, r.n, 'orbit', NULL, 'backfill:orbit_log');
  END LOOP;
  FOR r IN DELETE FROM aquaterra_building_materials m
      WHERE m.plot_id IN (SELECT plot_id FROM aquaterra_state_buybacks)
        AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = m.plot_id)
      RETURNING m.plot_id, m.resource, m.qty LOOP
    PERFORM aquaterra_state_stock_put(r.resource, r.qty, 'plot_sale', NULL, 'backfill:plot:' || r.plot_id);
  END LOOP;
  -- marker so the backfill never runs twice
  INSERT INTO aquaterra_state_stock_log (source, good, units, ref) VALUES ('backfill', '-', 1, 'backfill:done');
END $do$;
