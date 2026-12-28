-- AquaTerra: takes away the sea farms under the ground of Expo Park and Expo Hills and pays their owners (Alexander,
-- 2026-12-28). Run in production on 2026-12-28 with expo-land.sql: 44 farms, 1707 Tide. Run once, after expo-land.sql, and only on the word of Alexander: it removes fields and pays Tide.
-- A second run finds no fields and pays nothing.
-- n8n quirks: no double-dollar quotes, no positional parameters in the text, no apostrophes in comments.
--
--  * Paid from the Reserve: the whole harvest at the price of the Reserve, as if it were ripe (the seeds are in it).
--    Kind compensation, no income tax. Companies on this land are not touched.

DO $do$
DECLARE r record;
BEGIN
  -- fields: one payment to each owner
  FOR r IN
    WITH gone AS (DELETE FROM aquaterra_farm_fields f USING aquaterra_expo_land e WHERE e.plot_id = f.plot_id RETURNING f.*),
    noted AS (INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id, units) SELECT owner, 'clear', crop, plot_id, units FROM gone)
    SELECT g.owner, count(*) AS n, ceil(sum(g.units * aquaterra_farm_price(g.crop)))::bigint AS tide FROM gone g GROUP BY g.owner
  LOOP
    PERFORM aquaterra_arc_pay('treasury', r.owner, r.tide, 'compensation', NULL, 'Expo land: harvest of ' || r.n || ' sea farms', NULL,
      'expo:fields:' || md5(r.owner) || ':' || to_char(now(), 'YYYYMMDDHH24MISS'));
  END LOOP;
END $do$;
