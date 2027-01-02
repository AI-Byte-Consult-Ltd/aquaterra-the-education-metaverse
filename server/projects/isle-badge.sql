-- The badge Mist Lifter: everyone who gave anything to the project "signal" (Signal Isle), however small the gift,
-- also before this file ran. Gifts are voluntary: aquaterra_projects takes something only by the action give of a signed-in
-- resident, and keeps every gift with its giver. The badge is never sold and gives no income and no votes.
-- One-off patch of live functions, safe to run again. Run after projects.sql and residents/card.sql; after a new run of either again.
-- n8n quirks: no double-dollar quotes, no positional parameters in the text, no apostrophes in comments.

CREATE OR REPLACE FUNCTION aquaterra_proj_gave(p text, who text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT who IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_city_project_gifts WHERE project = p AND email = who)
$fn$;

-- One line of each live function changes; it must be found exactly once.
CREATE OR REPLACE FUNCTION pg_temp.aq_patch(f text, mark text, a text, b text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE src text;
BEGIN
  IF to_regprocedure(f) IS NULL THEN RAISE EXCEPTION 'isle badge: % is missing', f; END IF;
  src := pg_get_functiondef(to_regprocedure(f));
  IF position(mark IN src) > 0 THEN RETURN; END IF;
  IF (length(src) - length(replace(src, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'isle badge: anchor of % not found once', f; END IF;
  EXECUTE replace(src, a, b);
END $fn$;

SELECT pg_temp.aq_patch('aquaterra_proj_view(text,text)', '''gave''', '''mine'', CASE WHEN me IS NOT NULL',
  '''gave'', aquaterra_proj_gave(c.key, me), ''mine'', CASE WHEN me IS NOT NULL');
SELECT pg_temp.aq_patch('aquaterra_resident_card(text,text)', '''mistLifter''', '''founder'', p.role = ''founder'',',
  '''founder'', p.role = ''founder'', ''mistLifter'', aquaterra_proj_gave(''signal'', who),');
