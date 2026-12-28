-- AquaTerra: the land of Expo Park and Expo Hills is for monuments alone (Alexander, 2026-12-28: no farm under the ground).
-- One-off migration, safe to run again. Run after farm.sql, growth.sql and industry.sql; after a new run of farm.sql or
-- industry.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * No new sea farm and no new platform on these water plots: the farm page shows them as built over, Plant all
--    passes them by. No islands either: world/build-sites.json lists no tile there that may become land.
--  * What stands there already stays until expo-land-clear.sql.
--  * The land stays with its owner and pays its daily income as before.

CREATE TABLE IF NOT EXISTS aquaterra_expo_land (plot_id int PRIMARY KEY REFERENCES aquaterra_plots (id));
INSERT INTO aquaterra_expo_land (plot_id) SELECT id FROM aquaterra_plots WHERE id IN (
  5140, 5141, 5142, 5171, 5172, 5173, 5210, 5211, 5212, 5213, 5214, 5215, 5216, 5217, 5218, 5259, 5260, 5261,
  5262, 5263, 5264, 5265, 5266, 5267, 5309, 5310, 5311, 5312, 5313, 5314, 5315, 5316, 5359, 5360, 5361, 5362,
  5363, 5408, 5409, 5410, 5411, 5412, 5452, 5453, 5454, 5455, 5456)
ON CONFLICT DO NOTHING;

DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_farm_block(integer)', '  IF aquaterra_farm_water(pid) THEN' || chr(10),
      '  IF EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = pid) THEN RETURN ''land''; END IF;' || chr(10) || '  IF aquaterra_farm_water(pid) THEN' || chr(10)),
    (2, 'aquaterra_ind_factor(integer, text)', '  IF t.key IS NULL THEN RETURN NULL; END IF;' || chr(10),
      '  IF t.key IS NULL OR EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = pid) THEN RETURN NULL; END IF;' || chr(10))
  ) AS x(i, fn, a, b) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position('aquaterra_expo_land' IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'expo land: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
