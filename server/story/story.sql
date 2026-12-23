-- "The Seven Lighthouses", chapter 1 (1.7.9, approved by Alexander 2026-12-23): the Guest on the Lantern Pier, seven short
-- talks, the Guest Book, one lantern signal a day and the light of the First Light Tower.
-- One-off migration, safe to run again. Needs lanterns.sql, handles (aquaterra_name) and push.sql.
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters.
--
-- Same webhook as building (n8n "[68 PUBLIC] AquaTerra Build"): actions story_* go to aquaterra_story_api().
-- Nothing here moves Tide or gives anything of value: the whole chapter is free. The texts live in the game.
-- Until enabled = 1 every action answers {on: false} and changes nothing.

CREATE TABLE IF NOT EXISTS aquaterra_story_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_story_params (key, value, note) VALUES
  ('enabled', 0, '1 = the story is on for everyone, 0 = nobody sees it'),
  ('goal', 150, 'signals that light the First Light Tower; once the story is on only ever lower it'),
  ('night_hours', 24, 'hours of the moonless night after the tower is lit'),
  ('push_hour', 14, 'UTC hour of the story notifications (14 = 21:00 Vietnam, 16:00 Sofia)')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_story (
  email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  started_at timestamptz NOT NULL DEFAULT now(), -- counted the lanterns with NICS and Neda
  talks int NOT NULL DEFAULT 0 CHECK (talks BETWEEN 0 AND 7),
  talked_on date,                                 -- UTC day of the last talk: one new talk a day
  show_name boolean NOT NULL DEFAULT false,       -- agreed to be named on the tower
  ended_at timestamptz                            -- saw the last scene (the second boat)
);

CREATE TABLE IF NOT EXISTS aquaterra_story_signals (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  to_email text,                                  -- NULL: to the whole city
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (email, day)
);
CREATE INDEX IF NOT EXISTS aquaterra_story_signals_to ON aquaterra_story_signals (to_email, at DESC) WHERE to_email IS NOT NULL;

CREATE TABLE IF NOT EXISTS aquaterra_story_towers (
  chapter int PRIMARY KEY,
  lit_at timestamptz NOT NULL DEFAULT now(),
  signals int NOT NULL                            -- how many it took
);

-- which story notification a resident already got: each one comes once
CREATE TABLE IF NOT EXISTS aquaterra_story_pushes (
  email text NOT NULL,
  kind text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, kind)
);

CREATE OR REPLACE FUNCTION aquaterra_story_param(k text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT value FROM aquaterra_story_params WHERE key = k
$fn$;

-- Lights the tower once there are enough signals. Safe to call at any time.
CREATE OR REPLACE FUNCTION aquaterra_story_light() RETURNS void LANGUAGE sql AS $fn$
  INSERT INTO aquaterra_story_towers (chapter, signals)
  SELECT 1, n FROM (SELECT count(*)::int AS n FROM aquaterra_story_signals) s
  WHERE aquaterra_story_param('enabled') = 1 AND n >= aquaterra_story_param('goal')
  ON CONFLICT (chapter) DO NOTHING
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_story_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE
  today date := (now() AT TIME ZONE 'UTC')::date;
  lit timestamptz; s aquaterra_story; res jsonb; v_plot int; v_lamp boolean;
BEGIN
  SELECT lit_at INTO lit FROM aquaterra_story_towers WHERE chapter = 1;
  res := jsonb_build_object('ok', true, 'status', 200, 'on', true,
    'now', floor(extract(epoch FROM now()))::bigint,
    'tower', jsonb_build_object(
      'signals', (SELECT count(*) FROM aquaterra_story_signals),
      'goal', aquaterra_story_param('goal'),
      'litAt', floor(extract(epoch FROM lit))::bigint,
      'nightUntil', floor(extract(epoch FROM lit + make_interval(hours => aquaterra_story_param('night_hours')::int)))::bigint,
      -- those who helped to light it and agreed to be named, in the order of their first signal
      'names', COALESCE((SELECT jsonb_agg(q.name ORDER BY q.first) FROM (
          SELECT aquaterra_name(g.email) AS name, min(g.id) AS first
          FROM aquaterra_story_signals g JOIN aquaterra_story y ON y.email = g.email AND y.show_name AND g.email NOT LIKE 'former-%' -- a deleted account
          WHERE lit IS NULL OR g.at <= lit
          GROUP BY g.email ORDER BY 2 LIMIT 300) q WHERE q.name IS NOT NULL), '[]'::jsonb)));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;

  SELECT * INTO s FROM aquaterra_story WHERE email = me;
  -- the home of the Guest Book: the first lit one, else the first land
  SELECT o.plot_id, aquaterra_lantern_since(o.plot_id) IS NOT NULL INTO v_plot, v_lamp
  FROM aquaterra_plot_owners o WHERE o.owner = me
  ORDER BY aquaterra_lantern_since(o.plot_id) NULLS LAST, o.bought_at, o.plot_id LIMIT 1;

  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'started', s.email IS NOT NULL,
    'talks', COALESCE(s.talks, 0),
    -- the talk that is open now, or null: tomorrow there is another one
    'open', CASE WHEN s.email IS NOT NULL AND s.talks < 7 AND (s.talked_on IS NULL OR s.talked_on < today) THEN s.talks + 1 END,
    'showName', COALESCE(s.show_name, false),
    'ended', s.ended_at IS NOT NULL,
    'signalled', EXISTS (SELECT 1 FROM aquaterra_story_signals g WHERE g.email = me AND g.day = today),
    'book', jsonb_build_object(
      -- residents are numbered in the order they came
      'number', (SELECT count(*) FROM aquaterra_players p JOIN aquaterra_players m ON m.email = me
                 WHERE (p.created_at, p.email) <= (m.created_at, m.email)),
      'name', aquaterra_name(me),
      'district', (SELECT district FROM aquaterra_plots WHERE id = v_plot),
      'lantern', COALESCE(v_lamp, false)),
    'greetings', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', g.id, 'name', aquaterra_name(g.email)) ORDER BY g.id DESC)
      FROM (SELECT * FROM aquaterra_story_signals WHERE to_email = me AND at > now() - interval '3 days' ORDER BY id DESC LIMIT 10) g), '[]'::jsonb)));
END $fn$;

-- req: {action, session, value, plotId, key}
--   story         what the player sees now (a guest sees only the tower)
--   story_count   counted the lanterns: the chapter begins
--   story_talk    value = the talk just finished; a talk that is not open yet is refused, an old one changes nothing
--   story_signal  one light a day, to the city or (plotId) to the resident of that home
--   story_name    key = show | hide: my name on the tower
--   story_end     saw the second boat
CREATE OR REPLACE FUNCTION aquaterra_story_api(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; s aquaterra_story; n int; v_to text;
BEGIN
  IF COALESCE(aquaterra_story_param('enabled'), 0) <> 1 THEN RETURN jsonb_build_object('ok', true, 'status', 200, 'on', false); END IF;
  IF act NOT IN ('story', 'story_count', 'story_talk', 'story_signal', 'story_name', 'story_end') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400);
  END IF;
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'story' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;

  IF act = 'story_count' THEN
    INSERT INTO aquaterra_story (email) VALUES (me) ON CONFLICT (email) DO NOTHING;

  ELSIF act = 'story_talk' THEN
    n := (req->>'value')::int;
    SELECT * INTO s FROM aquaterra_story WHERE email = me FOR UPDATE;
    IF s.email IS NULL OR n IS NULL OR n < 1 OR n > s.talks + 1 OR n > 7 THEN RETURN jsonb_build_object('ok', false, 'error', 'not_yet', 'status', 400); END IF;
    IF n = s.talks + 1 THEN
      IF s.talked_on >= today THEN RETURN jsonb_build_object('ok', false, 'error', 'not_yet', 'status', 400); END IF;
      UPDATE aquaterra_story SET talks = n, talked_on = today WHERE email = me;
    END IF;

  ELSIF act = 'story_signal' THEN
    IF req->>'plotId' IS NOT NULL THEN
      SELECT owner INTO v_to FROM aquaterra_plot_owners WHERE plot_id = (req->>'plotId')::int;
      IF v_to IS NULL OR v_to = me OR aquaterra_lantern_since((req->>'plotId')::int) IS NULL THEN
        RETURN jsonb_build_object('ok', false, 'error', 'neighbour', 'status', 400);
      END IF;
    END IF;
    INSERT INTO aquaterra_story_signals (email, day, to_email) VALUES (me, today, v_to) ON CONFLICT (email, day) DO NOTHING;
    IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'tomorrow', 'status', 400); END IF;
    PERFORM aquaterra_story_light();

  ELSIF act = 'story_name' THEN
    UPDATE aquaterra_story SET show_name = COALESCE(req->>'key', '') = 'show' WHERE email = me;

  ELSIF act = 'story_end' THEN
    -- the second boat comes only after the tower is lit
    UPDATE aquaterra_story SET ended_at = now() WHERE email = me AND ended_at IS NULL
      AND EXISTS (SELECT 1 FROM aquaterra_story_towers WHERE chapter = 1);
  END IF;
  RETURN aquaterra_story_view(me);
END $fn$;

-- ------------------------------------------------------------------ notifications

-- At most one story notification a day per resident, each kind once, only to residents with a device:
--   story_start  the story is on and the lanterns are not counted yet
--   story_sign   the fifth talk is open: the lantern on the boat gives the sign
--   story_lit    the First Light Tower is lit: at once, or as soon as the day allows while the night lasts
-- Switch: aquaterra_push_settings 'story' (1 on). A resident switches all notifications off in the app as before.
INSERT INTO aquaterra_push_settings (key, value, note) VALUES ('story', 1, 'notifications of the story of the lighthouses') ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_story_push(last timestamptz) RETURNS integer LANGUAGE plpgsql AS $fn$
DECLARE n int := 0; r record; slot timestamptz; today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF COALESCE(aquaterra_story_param('enabled'), 0) <> 1 OR COALESCE(aquaterra_ps('story'), 0) <> 1 THEN RETURN 0; END IF;
  PERFORM aquaterra_story_light(); -- the goal may have been lowered
  slot := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' + make_interval(hours => aquaterra_story_param('push_hour')::int);
  FOR r IN
    SELECT DISTINCT ON (q.email) q.email, q.kind, q.path FROM (
      SELECT d.email, 1 AS rank, 'story_lit' AS kind, '/world?at=First%20Light%20Tower' AS path
      FROM aquaterra_push_devices d
      WHERE EXISTS (SELECT 1 FROM aquaterra_story_towers WHERE chapter = 1
        AND lit_at > now() - make_interval(hours => aquaterra_story_param('night_hours')::int))
      UNION ALL
      SELECT y.email, 2, 'story_sign', '/world?story=1' FROM aquaterra_story y WHERE y.talks = 4 AND y.talked_on < today
      UNION ALL
      SELECT d.email, 3, 'story_start', '/world?story=1' FROM aquaterra_push_devices d
      WHERE NOT EXISTS (SELECT 1 FROM aquaterra_story y WHERE y.email = d.email)
    ) q
    WHERE (q.kind = 'story_lit' OR (slot > last AND slot <= now()))
      AND EXISTS (SELECT 1 FROM aquaterra_push_devices d WHERE d.email = q.email)
      AND NOT EXISTS (SELECT 1 FROM aquaterra_story_pushes p WHERE p.email = q.email AND (p.kind = q.kind OR p.at > now() - interval '22 hours'))
    ORDER BY q.email, q.rank LOOP
    INSERT INTO aquaterra_story_pushes (email, kind) VALUES (r.email, r.kind);
    INSERT INTO aquaterra_push_queue (email, kind, path) VALUES (r.email, r.kind, r.path);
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
