-- AquaTerra 1.9.3: a dish on the own table and the title of a storm defender. One-off patch of live functions, safe to run again.
-- Run after storm.sql, forage.sql and residents/card.sql; after a new run of any of them run this file again.
--  * Dinner at home: a dish put on the own table makes the free storm shift of that UTC day bring dinner_points more, in any order,
--    once a day. These points count for the goal and for protection. No TIDE is paid for them.
--  * Defender: a storm counts for a resident who collected safe_points in it. 1, 5 and 15 storms bring a title (names in
--    src/game/storm/defenderWords.ts). It is never sold and gives no income and no votes. Past storms count too.
-- n8n quirks: no double-dollar quotes, no positional parameters in the text.

INSERT INTO aquaterra_storm_params (key, value, note) VALUES ('dinner_points', 20, 'Extra points of the free shift on a day with a dish on the own table') ON CONFLICT (key) DO NOTHING;
ALTER TABLE aquaterra_storm_gifts DROP CONSTRAINT IF EXISTS aquaterra_storm_gifts_kind_check;
ALTER TABLE aquaterra_storm_gifts ADD CONSTRAINT aquaterra_storm_gifts_kind_check CHECK (kind IN ('shift', 'goods', 'tide', 'dinner'));
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_storm_gifts_dinner ON aquaterra_storm_gifts (storm_id, email, day) WHERE kind = 'dinner';

CREATE OR REPLACE FUNCTION aquaterra_storm_defended(who text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT count(*)::int FROM (SELECT 1 FROM aquaterra_storm_gifts WHERE email = who GROUP BY storm_id
    HAVING sum(points) >= aquaterra_storm_param('safe_points')) q
$fn$;

-- Did this resident put an own dish on the own table today?
CREATE OR REPLACE FUNCTION aquaterra_storm_dined(who text) RETURNS boolean LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF to_regclass('aquaterra_dishes') IS NULL THEN RETURN false; END IF;
  RETURN EXISTS (SELECT 1 FROM aquaterra_dishes WHERE cook = who AND eater = who AND used IS NULL
    AND served_at >= (now() AT TIME ZONE 'UTC')::date AT TIME ZONE 'UTC');
END $fn$;

-- Books the points of the dinner when both the dish and the shift of today are there. The caller adds them to the storm.
CREATE OR REPLACE FUNCTION aquaterra_storm_dinner(sid int, who text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE today date := (now() AT TIME ZONE 'UTC')::date; v bigint := aquaterra_storm_param('dinner_points')::bigint;
BEGIN
  IF v < 1 OR NOT aquaterra_storm_dined(who)
    OR NOT EXISTS (SELECT 1 FROM aquaterra_storm_gifts WHERE storm_id = sid AND email = who AND kind = 'shift' AND day = today) THEN RETURN 0; END IF;
  INSERT INTO aquaterra_storm_gifts (storm_id, email, kind, points) VALUES (sid, who, 'dinner', v) ON CONFLICT DO NOTHING;
  RETURN CASE WHEN FOUND THEN v ELSE 0 END;
END $fn$;

-- The dish came after the shift: the points go to the storm at once.
CREATE OR REPLACE FUNCTION aquaterra_storm_dinner_late(who text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE s aquaterra_storms := aquaterra_storm_current(); v bigint;
BEGIN
  v := aquaterra_storm_dinner(s.id, who);
  IF v > 0 THEN UPDATE aquaterra_storms SET points = points + v WHERE id = s.id; END IF;
  RETURN v;
END $fn$;

-- One line of each live function changes; it must be found exactly once.
CREATE OR REPLACE FUNCTION pg_temp.aq_patch(f text, mark text, a text, b text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE src text;
BEGIN
  IF to_regprocedure(f) IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef(to_regprocedure(f));
  IF position(mark IN src) > 0 THEN RETURN; END IF;
  IF (length(src) - length(replace(src, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'defender: anchor of % not found once', f; END IF;
  EXECUTE replace(src, a, b);
END $fn$;

SELECT pg_temp.aq_patch('aquaterra_storm_settle()', '''dinner''', 'FILTER (WHERE kind <> ''shift'') val', 'FILTER (WHERE kind NOT IN (''shift'', ''dinner'')) val');
SELECT pg_temp.aq_patch('aquaterra_storm_view(text)', 'AND kind NOT IN (''shift'', ''dinner'')', 'AND email = me AND kind <> ''shift''), 0)', 'AND email = me AND kind NOT IN (''shift'', ''dinner'')), 0)');
SELECT pg_temp.aq_patch('aquaterra_storm_view(text)', '''defended''', '''safe'', aquaterra_storm_safe(s.id, me),',
  '''safe'', aquaterra_storm_safe(s.id, me), ''defended'', aquaterra_storm_defended(me), ''dined'', aquaterra_storm_dined(me),');
SELECT pg_temp.aq_patch('aquaterra_storm_view(text)', '''dinnerPoints''', '''safePoints'', aquaterra_storm_param(''safe_points''),',
  '''safePoints'', aquaterra_storm_param(''safe_points''), ''dinnerPoints'', aquaterra_storm_param(''dinner_points''),');
SELECT pg_temp.aq_patch('aquaterra_storm(jsonb)', 'aquaterra_storm_dinner(', 'VALUES (s.id, me, ''shift'', v_pts);', 'VALUES (s.id, me, ''shift'', v_pts); v_pts := v_pts + aquaterra_storm_dinner(s.id, me);');
SELECT pg_temp.aq_patch('aquaterra_forage(jsonb)', 'aquaterra_storm_dinner_late(', 'res := jsonb_build_object(''kept'', d.id);', 'res := jsonb_build_object(''kept'', d.id, ''stormPoints'', aquaterra_storm_dinner_late(me));');
SELECT pg_temp.aq_patch('aquaterra_forage(jsonb)', '''dinner'', jsonb', '''mastery'', aquaterra_forage_mastery(me),',
  '''mastery'', aquaterra_forage_mastery(me), ''dinner'', jsonb_build_object(''done'', aquaterra_storm_dined(me), ''points'', aquaterra_storm_param(''dinner_points'')),');
SELECT pg_temp.aq_patch('aquaterra_resident_card(text,text)', '''stormsDefended''', '''founder'', p.role = ''founder'',', '''founder'', p.role = ''founder'', ''stormsDefended'', aquaterra_storm_defended(who),');
