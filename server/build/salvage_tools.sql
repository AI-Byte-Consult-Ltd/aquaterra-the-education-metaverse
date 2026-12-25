-- AquaTerra 1.9.2: taking a house down also gives back 1 to 12 tools. One-off migration (never per request). Safe to run again.
-- Run after industry.sql, statestock.sql and tech/craft.sql: a run of one of the first two needs this file again.
--  * One tool for every 25 units of materials that stood in the house, at least 1 and at most 12.
--  * A house sold to the Reserve gives no tools: it is not taken down.
CREATE OR REPLACE FUNCTION aquaterra_salvage_tools(units numeric) RETURNS bigint LANGUAGE sql IMMUTABLE AS $fn$
  SELECT CASE WHEN COALESCE(units, 0) <= 0 THEN 0 ELSE least(12, greatest(1, ceil(units / 25.0)))::bigint END
$fn$;

DO $do$
DECLARE src text; old text;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM aquaterra_crops WHERE key = 'tools') THEN RAISE EXCEPTION 'salvage tools: run tech/craft.sql first'; END IF;
  src := pg_get_functiondef('aquaterra_industry_salvage(text,integer,text,boolean)'::regprocedure);
  IF position('aquaterra_salvage_tools' IN src) > 0 THEN RETURN; END IF;
  old := src;
  src := replace(src, '    IF got <> ''{}''::jsonb THEN
', '    -- half of the materials came back: the whole house held twice that (a starter house keeps its smaller share)
    n := aquaterra_salvage_tools((SELECT sum(value::numeric) * 2 FROM jsonb_each_text(got)));
    IF n > 0 THEN PERFORM aquaterra_farm_put(who, ''tools'', n); got := got || jsonb_build_object(''tools'', n); END IF;
    IF got <> ''{}''::jsonb THEN
');
  IF src = old THEN RAISE EXCEPTION 'salvage tools: anchor not found'; END IF;
  EXECUTE src;
END $do$;
