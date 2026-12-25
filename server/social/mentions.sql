-- AquaTerra 1.9.2: calling a resident in the City Square with @handle. One-off migration (never per request). Safe to run again.
-- Run after social.sql. A run of social.sql needs this file again.
--  * A message with @handle puts a notice in the bell of that resident: at most 5 residents a message, never the writer,
--    and at most 5 calls an hour from the same writer to the same resident.
--  * chatfind {text}: up to 6 residents whose name or @handle begins with the text, or holds it. Signed-in residents only, no emails.
CREATE OR REPLACE FUNCTION aquaterra_social_plain(t text) RETURNS text LANGUAGE sql STABLE AS $fn$
  -- the link check takes @something_bot for a link of Telegram: handles of our own residents are not links
  SELECT COALESCE(string_agg(CASE WHEN w ~* '^@[a-z0-9_]{3,20}' AND w !~ '[^A-Za-z0-9_@,:;!?]' AND EXISTS (
      SELECT 1 FROM aquaterra_players p WHERE p.handle = lower(substring(w from '^@([A-Za-z0-9_]{3,20})'))) THEN '' ELSE w END, ' ' ORDER BY n), '')
  FROM regexp_split_to_table(t, ' ') WITH ORDINALITY x(w, n)
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_social_mention(me text, note text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE r record; n int := 0; who text := aquaterra_name(me);
BEGIN
  FOR r IN SELECT DISTINCT p.email FROM regexp_matches(lower(note), '@([a-z0-9_]{3,20})', 'g') m JOIN aquaterra_players p ON p.handle = m[1]
      WHERE p.email <> me LIMIT 5 LOOP
    IF (SELECT count(*) FROM aquaterra_notices x WHERE x.email = r.email AND x.kind = 'mention' AND x.at > now() - interval '1 hour' AND starts_with(x.text, who || ' ')) < 5 THEN
      PERFORM aquaterra_notice(r.email, 'mention', who || ' called you in the City Square: "' || note || '"');
      n := n + 1;
    END IF;
  END LOOP;
  RETURN n;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_chatfind(req jsonb) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE me text; q text := lower(btrim(replace(left(COALESCE(req->>'text', ''), 30), '@', '')));
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
   WHERE s.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  RETURN jsonb_build_object('ok', true, 'found', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', z.n, 'handle', z.handle) ORDER BY z.k, z.handle) FROM (
    SELECT COALESCE(p.display_name, 'Citizen') n, p.handle, CASE WHEN starts_with(p.handle, q) OR starts_with(lower(p.display_name), q) THEN 0 ELSE 1 END k
    FROM aquaterra_players p WHERE q <> '' AND p.handle IS NOT NULL AND p.email <> me AND p.email NOT LIKE '%@deleted.invalid'
      AND (position(q IN p.handle) > 0 OR position(q IN lower(p.display_name)) > 0) ORDER BY 3, 2 LIMIT 6) z), '[]'::jsonb));
END $fn$;

DO $do$
DECLARE src text; old text;
BEGIN
  src := pg_get_functiondef('aquaterra_social(jsonb)'::regprocedure);
  IF position('aquaterra_social_mention' IN src) = 0 THEN
    old := src;
    src := regexp_replace(src, '(RAISE EXCEPTION .empty.; END IF;\s*IF aquaterra_social_has_link\()v_note\)', '\1aquaterra_social_plain(v_note))');
    IF src = old THEN RAISE EXCEPTION 'mentions: link anchor not found'; END IF;
    old := src;
    src := replace(src, 'VALUES (v_room, me, v_note) RETURNING id INTO v_id;', 'VALUES (v_room, me, v_note) RETURNING id INTO v_id; PERFORM aquaterra_social_mention(me, v_note);');
    IF src = old THEN RAISE EXCEPTION 'mentions: chat anchor not found'; END IF;
    EXECUTE src;
  END IF;
END $do$;
