-- AquaTerra: the 47 plots of Expo Park and Expo Hills are land (Alexander, 2026-12-29), and nothing is built or planted
-- on a monument. One-off migration, safe to run again. Run after expo-land.sql, islands.sql, crews.sql and firstday.sql;
-- after a new run of farm.sql, growth.sql, industry.sql or crews.sql run expo-land.sql and this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * free: how many tiles of the plot are free ground, the same as in the game (src/game/founders/expoLand.ts, checked by
--    expoLand.test.ts). The rest is monuments, paths, water and cliffs.
--  * The address becomes one of land, so every rule for water stops by itself. Owner, size and price stay.
--  * From 4 free tiles on the plot takes a home, a field or a company, by the rules of any land. With less it takes nothing.
--    No skyscraper: it would hide the monuments. No pier: nothing of the sea.
--  * A field and a company count the free tiles alone: seeds, harvest and output are for the ground they really have.

ALTER TABLE aquaterra_expo_land ADD COLUMN IF NOT EXISTS free int NOT NULL DEFAULT 0;
UPDATE aquaterra_expo_land e SET free = v.free FROM (VALUES
  (5140, 0), (5141, 8), (5142, 0), (5171, 0), (5172, 1), (5173, 15), (5210, 0), (5211, 4), (5212, 10), (5213, 5),
  (5214, 8), (5215, 2), (5216, 8), (5217, 8), (5218, 5), (5259, 0), (5260, 8), (5261, 5), (5262, 1), (5263, 2),
  (5264, 16), (5265, 5), (5266, 6), (5267, 5), (5309, 1), (5310, 35), (5311, 6), (5312, 1), (5313, 8), (5314, 9),
  (5315, 10), (5316, 6), (5359, 7), (5360, 26), (5361, 8), (5362, 6), (5363, 0), (5408, 19), (5409, 6), (5410, 0),
  (5411, 12), (5412, 5), (5452, 0), (5453, 0), (5454, 0), (5455, 3), (5456, 0)
) AS v (id, free) WHERE v.id = e.plot_id AND e.free <> v.free;

UPDATE aquaterra_plots p SET address = CASE WHEN p.id IN (5216, 5217, 5218, 5265, 5266, 5267, 5314, 5315, 5316) THEN 'Expo Park ' ELSE 'Expo Hills ' END
  || substr(p.address, length('Water Plot ') + 1)
FROM aquaterra_expo_land e WHERE e.plot_id = p.id AND p.address LIKE 'Water Plot %';

-- the hourly sync of world/build-sites.json says the same once the new version of the site is out
UPDATE aquaterra_build_sites s SET buildable = e.free >= 4, tower_ok = false, centre = false, starter = 'none', coastal = false, waters = '{}', synced_at = now()
FROM aquaterra_expo_land e WHERE e.plot_id = s.plot_id;

-- Tiles of a plot that can be used: all of them, at the monuments only the free ones.
CREATE OR REPLACE FUNCTION aquaterra_ground(pid int, tiles int) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT e.free FROM aquaterra_expo_land e WHERE e.plot_id = pid), tiles) $fn$;

-- seeds and harvests, output of companies, and the size their pages show
DO $do$
DECLARE r record; def text; old text; n int;
BEGIN
  FOR r IN SELECT p.oid::regprocedure AS fn, p.proname AS name FROM pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace AND p.prokind = 'f' AND p.proname LIKE 'aquaterra%'
      AND (p.prosrc ~ 'aquaterra_farm_(yield|seed)[(][^(),]+, (p|v_plot)[.]tiles[)]' OR p.proname IN ('aquaterra_farm', 'aquaterra_industry', 'aquaterra_ind_per_day', 'aquaterra_farm_jobs_make')) LOOP
    old := pg_get_functiondef(r.fn);
    def := regexp_replace(old, '(aquaterra_farm_(?:yield|seed)[(][^(),]+, )(p|v_plot)[.]tiles[)]', '\1aquaterra_ground(\2.id, \2.tiles))', 'g');
    IF r.name IN ('aquaterra_farm', 'aquaterra_industry') THEN def := replace(def, '''tiles'', p.tiles,', '''tiles'', aquaterra_ground(p.id, p.tiles),'); END IF;
    IF r.name = 'aquaterra_ind_per_day' THEN def := replace(def, 't.rate * p.tiles *', 't.rate * aquaterra_ground(p.id, p.tiles) *'); END IF;
    IF r.name = 'aquaterra_farm_jobs_make' THEN def := replace(def, 'sum(p.tiles)', 'sum(aquaterra_ground(p.id, p.tiles))'); END IF;
    IF def <> old THEN EXECUTE def; END IF;
  END LOOP;
  FOR r IN SELECT * FROM (VALUES ('aquaterra_farm', 3), ('aquaterra_industry', 1), ('aquaterra_ind_per_day', 1), ('aquaterra_farm_plus', 2),
      ('aquaterra_farm_extra', 1), ('aquaterra_farm_group', 1), ('aquaterra_farm_jobs_make', 2), ('aquaterra_firstday', 1)) AS x (name, k) LOOP
    SELECT (length(p.prosrc) - length(replace(p.prosrc, 'aquaterra_ground(', ''))) / length('aquaterra_ground(') INTO n
      FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname = r.name;
    IF n <> r.k THEN RAISE EXCEPTION 'expo ground: % places in %, not %', n, r.name, r.k; END IF;
  END LOOP;

  -- no company where a monument leaves no room, and the soil of an island for the rest
  def := pg_get_functiondef('aquaterra_ind_factor(integer,text)'::regprocedure);
  IF position('e.free < 4' IN def) = 0 THEN
    IF position('t.place = ''water'' AND EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = pid)' IN def) = 0 THEN RAISE EXCEPTION 'expo ground: run expo-land.sql first'; END IF;
    EXECUTE replace(def, 't.place = ''water'' AND EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = pid)',
      'EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = pid AND (t.place = ''water'' OR e.free < 4))');
  END IF;
END $do$;

-- the soil: hills of an island (as in islands.sql, with the first line added)
CREATE OR REPLACE FUNCTION aquaterra_ind_biome(pid int) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = pid) THEN 'island hills'
    WHEN pid BETWEEN 20000 AND 999999 THEN aquaterra_island_biome(pid)
    ELSE (SELECT d.biome FROM aquaterra_plots p JOIN aquaterra_districts d ON d.name = p.district WHERE p.id = pid ORDER BY d.id LIMIT 1) END
$fn$;
