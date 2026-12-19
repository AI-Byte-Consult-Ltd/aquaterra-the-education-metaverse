-- AquaTerra browser push (standard Web Push with VAPID, no Firebase). One-off migration, safe to run again.
-- The site subscribes with the browser's PushManager and registers the subscription endpoint as a device
-- with platform 'web' (n8n [77 PUBLIC] AquaTerra Push, action push_register).
-- n8n [78 OPS] AquaTerra Push Sender writes each web message into aquaterra_push_inbox (rendered text in the
-- device's language), then sends an empty push (VAPID JWT signed with the key in app_secrets
-- 'aquaterra_vapid_private_pem'). The site's service worker (public/sw.js) wakes up, asks [77] for its inbox
-- (action push_inbox, by endpoint) and shows the notifications. No personal data travels through the push service.
-- The VAPID private key was generated inside the database (2026-12-19) and never left the server; its public half
-- is VAPID_PUBLIC in src/game/push/webPush.ts and PUB in [78] Web Request (recovered from two signatures).

ALTER TABLE aquaterra_push_devices DROP CONSTRAINT IF EXISTS aquaterra_push_devices_platform_check;
ALTER TABLE aquaterra_push_devices ADD CONSTRAINT aquaterra_push_devices_platform_check CHECK (platform IN ('android', 'ios', 'web'));

CREATE TABLE IF NOT EXISTS aquaterra_push_inbox (
  id bigserial PRIMARY KEY,
  token text NOT NULL,
  queue_id bigint,
  title text NOT NULL,
  body text NOT NULL,
  path text NOT NULL DEFAULT '/world',
  created_at timestamptz NOT NULL DEFAULT now(),
  shown_at timestamptz
);
CREATE INDEX IF NOT EXISTS aquaterra_push_inbox_open ON aquaterra_push_inbox (token, id) WHERE shown_at IS NULL;

-- Public API (from the app and the site): register / unregister a device, read a browser's inbox.
CREATE OR REPLACE FUNCTION aquaterra_push(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; tok text := left(COALESCE(req->>'token', ''), 4096);
  keep int := aquaterra_ps('devices_per_resident')::int;
  plat text := CASE req->>'platform' WHEN 'ios' THEN 'ios' WHEN 'web' THEN 'web' ELSE 'android' END;
  items jsonb;
BEGIN
  IF act = 'push_unregister' THEN
    IF tok <> '' THEN DELETE FROM aquaterra_push_devices WHERE token = tok; END IF;
    RETURN jsonb_build_object('ok', true);
  END IF;
  IF act = 'push_inbox' THEN
    -- the endpoint itself is the key: only its own browser knows it
    WITH opened AS (
      UPDATE aquaterra_push_inbox SET shown_at = now()
      WHERE id IN (SELECT id FROM aquaterra_push_inbox WHERE token = tok AND shown_at IS NULL
                     AND created_at > now() - interval '1 day' ORDER BY id DESC LIMIT 5)
      RETURNING id, title, body, path)
    SELECT COALESCE(jsonb_agg(jsonb_build_object('id', id, 'title', title, 'body', body, 'path', path) ORDER BY id), '[]'::jsonb)
    INTO items FROM opened;
    DELETE FROM aquaterra_push_inbox WHERE created_at < now() - interval '7 days';
    RETURN jsonb_build_object('ok', true, 'items', items);
  END IF;
  IF act <> 'push_register' THEN RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400); END IF;
  SELECT x.email INTO me FROM aquaterra_sessions x
  WHERE x.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND x.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF length(tok) < 20 OR (plat = 'web' AND tok !~ '^https://[a-zA-Z0-9.-]+/') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400);
  END IF;
  INSERT INTO aquaterra_push_devices (token, email, platform, lang)
  VALUES (tok, me, plat, COALESCE(NULLIF(left(regexp_replace(COALESCE(req->>'lang', ''), '[^a-z]', '', 'g'), 5), ''), 'en'))
  ON CONFLICT (token) DO UPDATE SET email = EXCLUDED.email, platform = EXCLUDED.platform, lang = EXCLUDED.lang, seen_at = now();
  DELETE FROM aquaterra_push_devices d WHERE d.email = me AND d.token IN (
    SELECT token FROM aquaterra_push_devices WHERE email = me ORDER BY seen_at DESC OFFSET keep);
  RETURN jsonb_build_object('ok', true);
END $fn$;

-- From the sender: keep the rendered web messages before the empty pushes go out.
-- items: [{id, token, title, body, path}]
CREATE OR REPLACE FUNCTION aquaterra_push_inbox_put(items jsonb) RETURNS integer LANGUAGE sql AS $fn$
  WITH ins AS (
    INSERT INTO aquaterra_push_inbox (token, queue_id, title, body, path)
    SELECT i->>'token', (i->>'id')::bigint, left(i->>'title', 200), left(i->>'body', 500),
           CASE WHEN left(i->>'path', 1) = '/' THEN left(i->>'path', 100) ELSE '/world' END
    FROM jsonb_array_elements(COALESCE(items, '[]'::jsonb)) i
    WHERE COALESCE(i->>'token', '') <> ''
    RETURNING 1)
  SELECT count(*)::int FROM ins
$fn$;
