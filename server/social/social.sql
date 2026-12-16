-- AquaTerra "Guestbooks, likes and the city chat" (2026-12-16). One-off migration, safe to run again.
-- Run after economy, governance, treasury, residents and farm.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- social | sign | like | chat | chatreport | chatdelete to aquaterra_social().
--
-- Item 11 of the Upland comparison (decision of Alexander, 2026-12-16):
--  * Guestbooks. A resident signs the guestbook of someone else's plot, once a UTC day per plot, with an
--    optional short note. The owner gets sign_tide TIDE from the Reserve (income) for each signature, at most
--    signs_per_day signatures a resident a day.
--  * Likes. One like per resident per plot (press again to take it back). The most liked plots are shown.
--  * City chat. One room for the whole city and one per district. Messages are plain text (msg_max chars, no
--    links), at most one every chat_gap seconds and chat_per_hour an hour. Residents can report a message;
--    after hide_reports reports it is hidden. Authors can delete their own messages.
--  Text from residents is data: it is stored and shown as text only, never run or sent anywhere.

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_social_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_social_params (key, value, note) VALUES
  ('sign_tide', 2, 'TIDE the plot owner gets for a guestbook signature'),
  ('signs_per_day', 10, 'Guestbooks a resident may sign a UTC day'),
  ('note_max', 140, 'Longest guestbook note, characters'),
  ('msg_max', 280, 'Longest chat message, characters'),
  ('chat_gap', 8, 'Seconds between two chat messages of one resident'),
  ('chat_per_hour', 40, 'Chat messages a resident may send an hour'),
  ('hide_reports', 3, 'Reports that hide a chat message')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_social_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_social_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_guestbook (
  id bigserial PRIMARY KEY,
  plot_id int NOT NULL,
  owner text NOT NULL,
  visitor text NOT NULL,
  note text,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'UTC')::date,
  at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plot_id, visitor, day)
);
CREATE INDEX IF NOT EXISTS aquaterra_guestbook_owner ON aquaterra_guestbook (owner, id DESC);
CREATE INDEX IF NOT EXISTS aquaterra_guestbook_plot ON aquaterra_guestbook (plot_id, id DESC);

CREATE TABLE IF NOT EXISTS aquaterra_plot_likes (
  plot_id int NOT NULL,
  email text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (plot_id, email)
);

CREATE TABLE IF NOT EXISTS aquaterra_chat (
  id bigserial PRIMARY KEY,
  room text NOT NULL,
  email text NOT NULL,
  msg text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  reports int NOT NULL DEFAULT 0,
  hidden boolean NOT NULL DEFAULT false
);
CREATE INDEX IF NOT EXISTS aquaterra_chat_room ON aquaterra_chat (room, id DESC);
CREATE INDEX IF NOT EXISTS aquaterra_chat_email ON aquaterra_chat (email, at DESC);
CREATE TABLE IF NOT EXISTS aquaterra_chat_reports (
  msg_id bigint NOT NULL REFERENCES aquaterra_chat (id) ON DELETE CASCADE,
  email text NOT NULL,
  PRIMARY KEY (msg_id, email)
);

-- ------------------------------------------------------------------ helpers

-- Cleans resident text: no control characters, no angle brackets, single spaces. NULL if empty.
CREATE OR REPLACE FUNCTION aquaterra_social_clean(t text, maxlen int) RETURNS text LANGUAGE sql IMMUTABLE AS $fn$
  SELECT NULLIF(left(btrim(regexp_replace(regexp_replace(COALESCE(t, ''), '[[:cntrl:]<>]', ' ', 'g'), '\s+', ' ', 'g')), maxlen), '')
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_social_has_link(t text) RETURNS boolean LANGUAGE sql IMMUTABLE AS $fn$
  SELECT COALESCE(t, '') ~* '(https?:|www\.|t\.me|[a-z0-9-]+\.(com|net|org|io|ru|xyz|me|app|gg|ly|co)(\W|$)|@[a-z0-9_]{4,}bot)'
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_social_plot(p int, me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', x.id, 'address', x.address, 'district', x.district, 'tiles', x.tiles,
    'owner', aquaterra_name(o.owner), 'mine', me IS NOT NULL AND o.owner = me,
    'likes', (SELECT count(*) FROM aquaterra_plot_likes l WHERE l.plot_id = x.id),
    'liked', me IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_plot_likes l WHERE l.plot_id = x.id AND l.email = me),
    'visits', (SELECT count(*) FROM aquaterra_guestbook g WHERE g.plot_id = x.id),
    'signedToday', me IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_guestbook g WHERE g.plot_id = x.id AND g.visitor = me
      AND g.day = (now() AT TIME ZONE 'UTC')::date))
  FROM aquaterra_plots x JOIN aquaterra_plot_owners o ON o.plot_id = x.id WHERE x.id = p
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_social_room(r text, me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(jsonb_agg(m ORDER BY (m->>'id')::bigint), '[]'::jsonb) FROM (
    SELECT jsonb_build_object('id', c.id, 'name', aquaterra_name(c.email), 'msg', c.msg, 'at', floor(extract(epoch FROM c.at)),
      'mine', me IS NOT NULL AND c.email = me,
      'reported', me IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_chat_reports x WHERE x.msg_id = c.id AND x.email = me)) m
    FROM aquaterra_chat c WHERE c.room = r AND NOT c.hidden ORDER BY c.id DESC LIMIT 60) z
$fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_social_view(me text, v_room text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb; v_here int; today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  IF me IS NOT NULL THEN SELECT district_id INTO v_here FROM aquaterra_locations WHERE email = me; END IF;
  res := jsonb_build_object(
    'rules', jsonb_build_object('signTide', aquaterra_social_param('sign_tide'), 'signsPerDay', aquaterra_social_param('signs_per_day'),
      'noteMax', aquaterra_social_param('note_max'), 'msgMax', aquaterra_social_param('msg_max'), 'chatGap', aquaterra_social_param('chat_gap')),
    'room', v_room,
    'roomName', CASE WHEN v_room = 'city' THEN NULL ELSE (SELECT name FROM aquaterra_districts WHERE 'd:' || id = v_room) END,
    'messages', aquaterra_social_room(v_room, me),
    'popular', COALESCE((SELECT jsonb_agg(aquaterra_social_plot(z.plot_id, me) ORDER BY z.n DESC, z.plot_id) FROM (
        SELECT l.plot_id, count(*) n FROM aquaterra_plot_likes l JOIN aquaterra_plot_owners o ON o.plot_id = l.plot_id
        GROUP BY l.plot_id ORDER BY 2 DESC, 1 LIMIT 8) z), '[]'::jsonb),
    'visit', COALESCE((SELECT jsonb_agg(aquaterra_social_plot(z.plot_id, me) ORDER BY z.k) FROM (
        SELECT o.plot_id, md5(o.plot_id || ':' || today || ':' || COALESCE(me, '')) k
        FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id
        WHERE (me IS NULL OR o.owner <> me)
          AND (v_here IS NULL OR p.district = (SELECT name FROM aquaterra_districts WHERE id = v_here)
               OR NOT EXISTS (SELECT 1 FROM aquaterra_plots p2 JOIN aquaterra_plot_owners o2 ON o2.plot_id = p2.id
                 WHERE p2.district = (SELECT name FROM aquaterra_districts WHERE id = v_here) AND (me IS NULL OR o2.owner <> me)))
        ORDER BY 2 LIMIT 12) z), '[]'::jsonb),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'here', CASE WHEN v_here IS NULL THEN NULL ELSE jsonb_build_object('id', v_here, 'name', (SELECT name FROM aquaterra_districts WHERE id = v_here)) END,
    'signsToday', (SELECT count(*) FROM aquaterra_guestbook WHERE visitor = me AND day = today),
    'guestbook', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', g.id, 'plot', (SELECT address FROM aquaterra_plots WHERE id = g.plot_id),
        'visitor', aquaterra_name(g.visitor), 'note', g.note, 'at', floor(extract(epoch FROM g.at))) ORDER BY g.id DESC)
      FROM (SELECT * FROM aquaterra_guestbook WHERE owner = me ORDER BY id DESC LIMIT 30) g), '[]'::jsonb),
    'visitors', (SELECT count(*) FROM aquaterra_guestbook WHERE owner = me),
    'likes', (SELECT count(*) FROM aquaterra_plot_likes l JOIN aquaterra_plot_owners o ON o.plot_id = l.plot_id WHERE o.owner = me),
    'myPlots', COALESCE((SELECT jsonb_agg(aquaterra_social_plot(o.plot_id, me) ORDER BY o.plot_id) FROM
      (SELECT plot_id FROM aquaterra_plot_owners WHERE owner = me ORDER BY plot_id LIMIT 30) o), '[]'::jsonb)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, plotId, text, id (district id for a room, or message id)}
CREATE OR REPLACE FUNCTION aquaterra_social(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; v_txt text; v_id bigint; v_plot int; v_owner text; v_room text := 'city'; v_note text; v_rep int; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'social' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'id', '');
  v_id := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 12 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'plotId', '');
  v_plot := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::int END;
  IF act IN ('social', 'chat') AND v_id IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_districts WHERE id = v_id) THEN v_room := 'd:' || v_id; END IF;
  BEGIN
    IF act = 'sign' THEN
      SELECT owner INTO v_owner FROM aquaterra_plot_owners WHERE plot_id = v_plot;
      IF v_owner IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF v_owner = me THEN RAISE EXCEPTION 'own'; END IF;
      IF (SELECT count(*) FROM aquaterra_guestbook WHERE visitor = me AND day = today) >= aquaterra_social_param('signs_per_day') THEN RAISE EXCEPTION 'limit'; END IF;
      v_note := aquaterra_social_clean(req->>'text', aquaterra_social_param('note_max')::int);
      IF aquaterra_social_has_link(v_note) THEN RAISE EXCEPTION 'link'; END IF;
      INSERT INTO aquaterra_guestbook (plot_id, owner, visitor, note) VALUES (v_plot, v_owner, me, v_note);
      IF aquaterra_social_param('sign_tide') >= 1 THEN
        PERFORM aquaterra_move('treasury', v_owner, aquaterra_social_param('sign_tide')::bigint, 'income', v_plot, 'Guestbook: a visitor signed', v_owner);
      END IF;
      PERFORM aquaterra_notice(v_owner, 'guestbook', format('%s signed the guestbook of %s.', aquaterra_name(me), (SELECT address FROM aquaterra_plots WHERE id = v_plot)));
      res := jsonb_build_object('signed', v_plot);

    ELSIF act = 'like' THEN
      IF NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = v_plot) THEN RAISE EXCEPTION 'not_found'; END IF;
      DELETE FROM aquaterra_plot_likes WHERE plot_id = v_plot AND email = me;
      IF NOT FOUND THEN
        INSERT INTO aquaterra_plot_likes (plot_id, email) VALUES (v_plot, me);
        res := jsonb_build_object('liked', v_plot);
      ELSE
        res := jsonb_build_object('unliked', v_plot);
      END IF;

    ELSIF act = 'chat' THEN
      v_note := aquaterra_social_clean(req->>'text', aquaterra_social_param('msg_max')::int);
      IF v_note IS NULL THEN RAISE EXCEPTION 'empty'; END IF;
      IF aquaterra_social_has_link(v_note) THEN RAISE EXCEPTION 'link'; END IF;
      PERFORM pg_advisory_xact_lock(hashtext('aquaterra_chat:' || me));
      IF EXISTS (SELECT 1 FROM aquaterra_chat WHERE email = me AND at > now() - make_interval(secs => aquaterra_social_param('chat_gap')::int)) THEN RAISE EXCEPTION 'slow'; END IF;
      IF (SELECT count(*) FROM aquaterra_chat WHERE email = me AND at > now() - interval '1 hour') >= aquaterra_social_param('chat_per_hour') THEN RAISE EXCEPTION 'slow'; END IF;
      INSERT INTO aquaterra_chat (room, email, msg) VALUES (v_room, me, v_note) RETURNING id INTO v_id;
      res := jsonb_build_object('sent', v_id);

    ELSIF act = 'chatreport' THEN
      IF v_id IS NULL OR NOT EXISTS (SELECT 1 FROM aquaterra_chat WHERE id = v_id AND email <> me) THEN RAISE EXCEPTION 'not_found'; END IF;
      SELECT room INTO v_room FROM aquaterra_chat WHERE id = v_id;
      INSERT INTO aquaterra_chat_reports (msg_id, email) VALUES (v_id, me) ON CONFLICT DO NOTHING;
      UPDATE aquaterra_chat SET reports = (SELECT count(*) FROM aquaterra_chat_reports WHERE msg_id = v_id) WHERE id = v_id RETURNING reports INTO v_rep;
      IF v_rep >= aquaterra_social_param('hide_reports') THEN UPDATE aquaterra_chat SET hidden = true WHERE id = v_id; END IF;
      res := jsonb_build_object('reported', v_id);

    ELSIF act = 'chatdelete' THEN
      SELECT room INTO v_room FROM aquaterra_chat WHERE id = v_id AND email = me;
      IF v_room IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      DELETE FROM aquaterra_chat WHERE id = v_id;
      res := jsonb_build_object('deleted', v_id);

    ELSIF act <> 'social' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_social_view(me, v_room);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'signed'
      WHEN SQLERRM IN ('not_found', 'own', 'limit', 'link', 'empty', 'slow', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_social(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'social route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Guestbooks, likes and the city chat: server/social/social.sql, same webhook.\n  IF act IN (''social'', ''sign'', ''like'', ''chat'', ''chatreport'', ''chatdelete'') THEN RETURN aquaterra_social(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
