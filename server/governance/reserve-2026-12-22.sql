-- AquaTerra 1.7.3: the Codex shows the Reserve next to the State Treasury (2026-12-22).
-- Safe to run again. Run after the file that defines aquaterra_gov_state. Adds one field, changes no rule.
DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_gov_state()'::regprocedure);
  a text := '''residents'', (SELECT count(*) FROM aquaterra_residents),';
BEGIN
  IF position('''reserve'', ' IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'reserve: hook not found'; END IF;
  EXECUTE replace(def, a, a || chr(10) || '    ''reserve'', COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = ''treasury''), 0),');
END $do$;
