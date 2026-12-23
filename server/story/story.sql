-- The story of AquaTerra, chapter 1 (1.7.9, approved by Alexander 2026-12-23): five scenes, a journal that opens one page
-- a day, a search the whole city shares, a last scene and a vote that is only part of the story. The days are each resident's
-- own: day 1 is the day they first opened the first scene. The city finds the page and votes once, for everyone.
-- One-off migration, safe to run again. Needs handles, social.sql, sea.sql and push.sql.
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters.
--
-- Same webhook as building (n8n "[68 PUBLIC] AquaTerra Build"): actions story* go to aquaterra_story_api().
-- Nothing here moves Tide, land or goods, and nothing can be bought. Until enabled = 1 every action answers {on: false}.
--
-- THIS REPOSITORY IS PUBLIC. What the pages, the half-way note, the last scene and the vote say is not in it: the texts are
-- loaded into aquaterra_story_texts from a private file, and the game gets each one only once it is open.

CREATE TABLE IF NOT EXISTS aquaterra_story_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_story_params (key, value, note) VALUES
  ('enabled', 0, '1 = the story is on for everyone, 0 = nobody sees it'),
  ('goal', 80, 'scraps the city has to find; once the story is on only ever lower it'),
  ('pages', 6, 'pages of the journal, one more every day (UTC); the last scene comes the day after the last page'),
  ('vote_days', 7, 'days the vote stays open after the first resident saw the last scene; later ones see the result'),
  ('push_hour', 14, 'UTC hour of the story notifications (14 = 16:00 Sofia, 21:00 Vietnam)')
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_story_param(k text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT value FROM aquaterra_story_params WHERE key = k
$fn$;

-- key: page1 .. page6, half, end, vote (texts by language) and end_image (lang '', {"src": ..., "src2": ...})
CREATE TABLE IF NOT EXISTS aquaterra_story_texts (
  key text NOT NULL,
  lang text NOT NULL,
  body jsonb NOT NULL,
  PRIMARY KEY (key, lang)
);
CREATE OR REPLACE FUNCTION aquaterra_story_text(k text, lng text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT body FROM aquaterra_story_texts WHERE key = k AND lang IN (lng, 'en', '') ORDER BY lang = lng DESC, lang DESC LIMIT 1
$fn$;

CREATE TABLE IF NOT EXISTS aquaterra_story_chapters (
  chapter int PRIMARY KEY,
  starts_on date NOT NULL,     -- UTC day the chapter was switched on
  found_at timestamptz,        -- the city has found every scrap
  vote_from timestamptz        -- the first resident saw the last scene
);

CREATE TABLE IF NOT EXISTS aquaterra_story (
  email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(), -- first opened the first scene: day 1
  scenes int NOT NULL DEFAULT 0 CHECK (scenes BETWEEN 0 AND 5),
  read int NOT NULL DEFAULT 0,  -- pages of the journal already read
  ended_at timestamptz,         -- saw the last scene
  vote text CHECK (vote IN ('a', 'b'))
);

-- one scrap a day from each kind of place
CREATE TABLE IF NOT EXISTS aquaterra_story_finds (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  source text NOT NULL CHECK (source IN ('sea', 'pier', 'visit')),
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email, source, day)
);

-- which story notification a resident already got: each one comes once
CREATE TABLE IF NOT EXISTS aquaterra_story_pushes (
  email text NOT NULL,
  kind text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, kind)
);

-- Which day of the chapter it is for a resident who began then: 1 on the first day.
CREATE OR REPLACE FUNCTION aquaterra_story_day(started timestamptz) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT (now() AT TIME ZONE 'UTC')::date - (started AT TIME ZONE 'UTC')::date + 1
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_story_vote_over() RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT now() > vote_from + make_interval(days => aquaterra_story_param('vote_days')::int) FROM aquaterra_story_chapters WHERE chapter = 1), false)
$fn$;

-- Begins the chapter on the first call after it is switched on, and ends the search once the city has found enough.
-- Safe to call at any time.
CREATE OR REPLACE FUNCTION aquaterra_story_turn() RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
  IF COALESCE(aquaterra_story_param('enabled'), 0) <> 1 THEN RETURN; END IF;
  INSERT INTO aquaterra_story_chapters (chapter, starts_on) VALUES (1, (now() AT TIME ZONE 'UTC')::date) ON CONFLICT (chapter) DO NOTHING;
  UPDATE aquaterra_story_chapters SET found_at = now()
  WHERE chapter = 1 AND found_at IS NULL AND (SELECT count(*) FROM aquaterra_story_finds) >= aquaterra_story_param('goal');
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_story_view(me text, lng text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE
  c aquaterra_story_chapters; s aquaterra_story; res jsonb;
  v_day int; v_found int; v_over boolean := aquaterra_story_vote_over(); v_goal int := aquaterra_story_param('goal');
BEGIN
  res := jsonb_build_object('ok', true, 'status', 200, 'on', true);
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  SELECT * INTO c FROM aquaterra_story_chapters WHERE chapter = 1;
  SELECT * INTO s FROM aquaterra_story WHERE email = me;
  v_day := aquaterra_story_day(s.started_at);
  SELECT count(*) INTO v_found FROM aquaterra_story_finds;
  res := res || jsonb_build_object('me', jsonb_build_object(
    -- lived here before the chapter began: the first scene is a memory
    'veteran', (SELECT p.created_at < c.starts_on FROM aquaterra_players p WHERE p.email = me),
    'scenes', COALESCE(s.scenes, 0), 'read', COALESCE(s.read, 0), 'ended', s.ended_at IS NOT NULL, 'vote', s.vote,
    'today', COALESCE((SELECT jsonb_agg(source) FROM aquaterra_story_finds WHERE email = me AND day = (now() AT TIME ZONE 'UTC')::date), '[]'::jsonb)));
  -- the journal is on the table only after the fifth scene
  IF COALESCE(s.scenes, 0) < 5 THEN RETURN res; END IF;
  res := res || jsonb_build_object(
    'pages', (SELECT jsonb_agg(aquaterra_story_text('page' || n, lng) ORDER BY n) FROM generate_series(1, LEAST(v_day, aquaterra_story_param('pages'))::int) n),
    'total', aquaterra_story_param('pages'),
    'found', CASE WHEN c.found_at IS NULL THEN v_found ELSE GREATEST(v_found, v_goal) END, 'goal', v_goal, 'whole', c.found_at IS NOT NULL,
    'half', CASE WHEN v_found * 2 >= v_goal AND c.found_at IS NULL THEN aquaterra_story_text('half', lng) END,
    'end', CASE WHEN c.found_at IS NOT NULL AND v_day > aquaterra_story_param('pages') THEN aquaterra_story_text('end', lng) || COALESCE(aquaterra_story_text('end_image', ''), '{}'::jsonb) END);
  IF s.ended_at IS NOT NULL THEN
    res := res || jsonb_build_object('vote', aquaterra_story_text('vote', lng), 'over', v_over);
    IF s.vote IS NOT NULL OR v_over THEN
      res := res || (SELECT jsonb_build_object('votes', jsonb_build_object('a', count(*) FILTER (WHERE vote = 'a'), 'b', count(*) FILTER (WHERE vote = 'b'))) FROM aquaterra_story);
    END IF;
  END IF;
  RETURN res;
END $fn$;

-- req: {action, session, lang, value, key, plotId}
--   story        what the player sees now
--   story_scene  value = 0: opened the first scene, day 1 begins; 1 to 5: the scene just seen or skipped, in order
--   story_read   value = the last page read
--   story_find   key = sea | pier | visit: looked for a scrap there; answers with found: true when there was one
--   story_end    saw the last scene
--   story_vote   key = a | b, once, while the vote is open
CREATE OR REPLACE FUNCTION aquaterra_story_api(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  lng text := COALESCE(NULLIF(req->>'lang', ''), 'en');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; s aquaterra_story; n int; src text; got boolean := false; c aquaterra_story_chapters;
BEGIN
  IF COALESCE(aquaterra_story_param('enabled'), 0) <> 1 THEN RETURN jsonb_build_object('ok', true, 'status', 200, 'on', false); END IF;
  IF act NOT IN ('story', 'story_scene', 'story_read', 'story_find', 'story_end', 'story_vote') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400);
  END IF;
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'story' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  PERFORM aquaterra_story_turn();
  IF act = 'story' THEN RETURN aquaterra_story_view(me, lng); END IF;

  IF act = 'story_scene' THEN
    n := (req->>'value')::int;
    INSERT INTO aquaterra_story (email) VALUES (me) ON CONFLICT (email) DO NOTHING;
    SELECT * INTO s FROM aquaterra_story WHERE email = me FOR UPDATE;
    IF n IS NULL OR n < 0 OR n > 5 OR n > s.scenes + 1 THEN RETURN jsonb_build_object('ok', false, 'error', 'not_yet', 'status', 400); END IF;
    UPDATE aquaterra_story SET scenes = GREATEST(scenes, n) WHERE email = me;
    RETURN aquaterra_story_view(me, lng);
  END IF;

  SELECT * INTO s FROM aquaterra_story WHERE email = me FOR UPDATE;
  SELECT * INTO c FROM aquaterra_story_chapters WHERE chapter = 1;
  IF COALESCE(s.scenes, 0) < 5 THEN RETURN jsonb_build_object('ok', false, 'error', 'not_yet', 'status', 400); END IF;

  IF act = 'story_read' THEN
    UPDATE aquaterra_story SET read = GREATEST(read, LEAST((req->>'value')::int, aquaterra_story_day(started_at), aquaterra_story_param('pages'))) WHERE email = me;

  ELSIF act = 'story_find' THEN
    src := req->>'key';
    IF c.found_at IS NULL AND (src = 'pier'
      OR (src = 'visit' AND EXISTS (SELECT 1 FROM aquaterra_guestbook g WHERE g.visitor = me AND g.day = today))
      OR (src = 'sea' AND EXISTS (SELECT 1 FROM aquaterra_sea_log l WHERE l.email = me AND l.kind IN ('comb', 'haul') AND (l.at AT TIME ZONE 'UTC')::date = today))) THEN
      INSERT INTO aquaterra_story_finds (email, source) VALUES (me, src) ON CONFLICT (email, source, day) DO NOTHING;
      got := FOUND;
      PERFORM aquaterra_story_turn();
    END IF;
    RETURN aquaterra_story_view(me, lng) || jsonb_build_object('got', got);

  ELSIF act = 'story_end' THEN
    IF c.found_at IS NULL OR aquaterra_story_day(s.started_at) <= aquaterra_story_param('pages') THEN RETURN jsonb_build_object('ok', false, 'error', 'not_yet', 'status', 400); END IF;
    UPDATE aquaterra_story SET ended_at = COALESCE(ended_at, now()) WHERE email = me;
    UPDATE aquaterra_story_chapters SET vote_from = now() WHERE chapter = 1 AND vote_from IS NULL;

  ELSIF act = 'story_vote' THEN
    IF s.ended_at IS NULL OR aquaterra_story_vote_over() OR COALESCE(req->>'key', '') NOT IN ('a', 'b') THEN RETURN jsonb_build_object('ok', false, 'error', 'not_yet', 'status', 400); END IF;
    UPDATE aquaterra_story SET vote = req->>'key' WHERE email = me AND vote IS NULL;
  END IF;
  RETURN aquaterra_story_view(me, lng);
END $fn$;

-- ------------------------------------------------------------------ notifications

-- At most one story notification a day per resident, each one once, only to residents with a device:
--   story_start  the story is on and the first scene is not seen yet
--   story_page   a new page is open and not read (only to those who have the journal; the first page needs none)
--   story_end    their last scene is open: the same day, between 07 and 20 UTC
-- Switch: aquaterra_push_settings 'story' (1 on). A resident switches all notifications off in the app as before.
INSERT INTO aquaterra_push_settings (key, value, note) VALUES ('story', 1, 'notifications of the story') ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_story_push(last timestamptz) RETURNS integer LANGUAGE plpgsql AS $fn$
DECLARE n int := 0; r record; slot timestamptz; v_pages int := aquaterra_story_param('pages'); v_hour int := extract(hour FROM now() AT TIME ZONE 'UTC');
BEGIN
  IF COALESCE(aquaterra_story_param('enabled'), 0) <> 1 OR COALESCE(aquaterra_ps('story'), 0) <> 1 THEN RETURN 0; END IF;
  PERFORM aquaterra_story_turn();
  slot := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' + make_interval(hours => aquaterra_story_param('push_hour')::int);
  FOR r IN
    SELECT DISTINCT ON (q.email) q.email, q.kind, q.mark FROM (
      SELECT y.email, 1 AS rank, 'story_end' AS kind, 'story_end' AS mark FROM aquaterra_story y
      WHERE y.scenes = 5 AND y.ended_at IS NULL AND aquaterra_story_day(y.started_at) > v_pages
        AND EXISTS (SELECT 1 FROM aquaterra_story_chapters WHERE chapter = 1 AND found_at IS NOT NULL)
      UNION ALL
      SELECT y.email, 2, 'story_page', 'story_page' || aquaterra_story_day(y.started_at) FROM aquaterra_story y
      WHERE y.scenes = 5 AND aquaterra_story_day(y.started_at) BETWEEN 2 AND v_pages AND y.read < aquaterra_story_day(y.started_at)
      UNION ALL
      SELECT d.email, 3, 'story_start', 'story_start' FROM aquaterra_push_devices d
      WHERE NOT EXISTS (SELECT 1 FROM aquaterra_story y WHERE y.email = d.email)
    ) q
    WHERE ((q.kind = 'story_end' AND v_hour BETWEEN 7 AND 19) OR (q.kind <> 'story_end' AND slot > last AND slot <= now()))
      AND EXISTS (SELECT 1 FROM aquaterra_push_devices d WHERE d.email = q.email)
      AND NOT EXISTS (SELECT 1 FROM aquaterra_story_pushes p WHERE p.email = q.email AND (p.kind IN (q.mark, 'never') OR p.at > now() - interval '22 hours'))
    ORDER BY q.email, q.rank LOOP
    INSERT INTO aquaterra_story_pushes (email, kind) VALUES (r.email, r.mark);
    INSERT INTO aquaterra_push_queue (email, kind, path) VALUES (r.email, r.kind, '/world?story=1');
    n := n + 1;
  END LOOP;
  RETURN n;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'story push skipped: %', SQLERRM;
  RETURN 0;
END $fn$;

-- Call it from aquaterra_push_due() (text replace, once).
DO $do$
DECLARE src text; a text; b text;
BEGIN
  SELECT prosrc INTO src FROM pg_proc WHERE proname = 'aquaterra_push_due';
  a := '  UPDATE aquaterra_push_marks SET at = now() WHERE key = ''due'';';
  b := '  n := n + aquaterra_story_push(last);' || chr(10) || a;
  IF src IS NOT NULL AND position('aquaterra_story_push' IN src) = 0 AND position(a IN src) > 0 THEN
    EXECUTE 'CREATE OR REPLACE FUNCTION aquaterra_push_due() RETURNS integer LANGUAGE plpgsql AS ' || quote_literal(replace(src, a, b));
  ELSIF src IS NULL OR position('aquaterra_story_push' IN src) = 0 THEN
    RAISE EXCEPTION 'push_due not patched: text not found';
  END IF;
END $do$;

SELECT position('aquaterra_story_push' IN (SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_push_due')) > 0 AS patched;
