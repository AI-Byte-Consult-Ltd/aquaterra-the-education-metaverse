-- AquaTerra push notifications (native app, Firebase Cloud Messaging). One-off migration, safe to run again.
-- Devices: the app sends its FCM token after sign-in (n8n [77 PUBLIC] AquaTerra Push, POST aquaterra-push,
-- actions push_register / push_unregister). Events go into aquaterra_push_queue:
--   * Tide received by transfer  -> trigger on aquaterra_ledger (kind 'transfer'), to that resident only;
--   * the Star Caravan arrives    -> aquaterra_push_due() at each slot in aquaterra_caravan_slots, to everyone;
--   * a storm starts              -> aquaterra_push_due() when aquaterra_storms.starts_at passes, to everyone.
-- n8n [78 OPS] AquaTerra Push Sender runs every 2 minutes: aquaterra_push_due(), aquaterra_push_take(), sends
-- each message to FCM HTTP v1 in the device's language, then aquaterra_push_done() (drops dead tokens).
-- Texts live in the sender (by kind + params), so the queue never holds personal data beyond the email key.
-- Switch: aquaterra_push_settings push_enabled (1 on, 0 nothing is queued).

CREATE TABLE IF NOT EXISTS aquaterra_push_settings (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_push_settings (key, value, note) VALUES
  ('push_enabled', 1, '1: queue and send push notifications; 0: queue nothing'),
  ('devices_per_resident', 5, 'most devices kept per resident (oldest dropped)'),
  ('caravan', 1, 'tell everyone when the Star Caravan arrives'),
  ('storm', 1, 'tell everyone when a storm starts'),
  ('transfer', 1, 'tell a resident when Tide is sent to them'),
  ('transfer_min', 10, 'smallest transfer worth a notification, TIDE')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_ps(k text) RETURNS numeric LANGUAGE sql STABLE AS
$$ SELECT COALESCE((SELECT value FROM aquaterra_push_settings WHERE key = k), 0) $$;

CREATE TABLE IF NOT EXISTS aquaterra_push_devices (
  token text PRIMARY KEY,
  email text NOT NULL,
  platform text NOT NULL DEFAULT 'android' CHECK (platform IN ('android', 'ios')),
  lang text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now(),
  seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_push_devices_email ON aquaterra_push_devices (email);

CREATE TABLE IF NOT EXISTS aquaterra_push_queue (
  id bigserial PRIMARY KEY,
  email text,                         -- NULL: everyone with a device
  kind text NOT NULL,                 -- transfer | caravan | storm
  params jsonb NOT NULL DEFAULT '{}'::jsonb,
  path text NOT NULL DEFAULT '/world',
  created_at timestamptz NOT NULL DEFAULT now(),
  taken_at timestamptz,
  sent integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS aquaterra_push_queue_open ON aquaterra_push_queue (id) WHERE taken_at IS NULL;

CREATE TABLE IF NOT EXISTS aquaterra_push_marks (key text PRIMARY KEY, at timestamptz NOT NULL);

-- Public API (from the app): register / unregister a device.
CREATE OR REPLACE FUNCTION aquaterra_push(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; tok text := left(COALESCE(req->>'token', ''), 4096);
  keep int := aquaterra_ps('devices_per_resident')::int;
BEGIN
  IF act = 'push_unregister' THEN
    IF tok <> '' THEN DELETE FROM aquaterra_push_devices WHERE token = tok; END IF;
    RETURN jsonb_build_object('ok', true);
  END IF;
  IF act <> 'push_register' THEN RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400); END IF;
  SELECT x.email INTO me FROM aquaterra_sessions x
  WHERE x.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND x.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF length(tok) < 20 THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400); END IF;
  INSERT INTO aquaterra_push_devices (token, email, platform, lang)
  VALUES (tok, me, CASE WHEN req->>'platform' = 'ios' THEN 'ios' ELSE 'android' END,
          COALESCE(NULLIF(left(regexp_replace(COALESCE(req->>'lang', ''), '[^a-z]', '', 'g'), 5), ''), 'en'))
  ON CONFLICT (token) DO UPDATE SET email = EXCLUDED.email, platform = EXCLUDED.platform, lang = EXCLUDED.lang, seen_at = now();
  DELETE FROM aquaterra_push_devices d WHERE d.email = me AND d.token IN (
    SELECT token FROM aquaterra_push_devices WHERE email = me ORDER BY seen_at DESC OFFSET keep);
  RETURN jsonb_build_object('ok', true);
END $$;

-- Tide sent to a resident: queue a note for them (only residents with a device, and only real transfers).
CREATE OR REPLACE FUNCTION aquaterra_push_on_ledger() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.kind = 'transfer' AND NEW.to_account IS NOT NULL AND NEW.amount >= aquaterra_ps('transfer_min')
     AND aquaterra_ps('push_enabled') = 1 AND aquaterra_ps('transfer') = 1
     AND EXISTS (SELECT 1 FROM aquaterra_push_devices WHERE email = NEW.to_account) THEN
    INSERT INTO aquaterra_push_queue (email, kind, params, path)
    VALUES (NEW.to_account, 'transfer', jsonb_build_object('tide', NEW.amount), '/wallet');
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RETURN NEW; -- a notification must never stop a payment
END $$;
DROP TRIGGER IF EXISTS aquaterra_push_ledger ON aquaterra_ledger;
CREATE TRIGGER aquaterra_push_ledger AFTER INSERT ON aquaterra_ledger
  FOR EACH ROW WHEN (NEW.kind = 'transfer') EXECUTE FUNCTION aquaterra_push_on_ledger();

-- Timed events since the last run (called by the sender every few minutes).
CREATE OR REPLACE FUNCTION aquaterra_push_due() RETURNS integer LANGUAGE plpgsql AS $$
DECLARE
  last timestamptz; n int := 0; s record; slot timestamptz;
BEGIN
  IF aquaterra_ps('push_enabled') <> 1 THEN RETURN 0; END IF;
  SELECT at INTO last FROM aquaterra_push_marks WHERE key = 'due' FOR UPDATE;
  IF last IS NULL THEN
    INSERT INTO aquaterra_push_marks (key, at) VALUES ('due', now()) ON CONFLICT (key) DO UPDATE SET at = now();
    RETURN 0;
  END IF;
  last := greatest(last, now() - interval '30 minutes'); -- never replay a long outage
  IF aquaterra_ps('caravan') = 1 THEN
    FOR slot IN SELECT date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' + make_interval(hours => hour_utc) + d * interval '1 day'
                FROM aquaterra_caravan_slots, generate_series(-1, 0) d LOOP
      IF slot > last AND slot <= now() THEN
        INSERT INTO aquaterra_push_queue (kind, path) VALUES ('caravan', '/caravan'); n := n + 1;
      END IF;
    END LOOP;
  END IF;
  IF aquaterra_ps('storm') = 1 THEN
    FOR s IN SELECT name FROM aquaterra_storms WHERE starts_at > last AND starts_at <= now() LOOP
      INSERT INTO aquaterra_push_queue (kind, params, path) VALUES ('storm', jsonb_build_object('name', s.name), '/storm'); n := n + 1;
    END LOOP;
  END IF;
  UPDATE aquaterra_push_marks SET at = now() WHERE key = 'due';
  RETURN n;
END $$;

-- A row with created_at in the future is a planned message: it waits until that time.
-- Takes open messages and expands them to devices: [{id, token, kind, params, path, lang, platform}].
CREATE OR REPLACE FUNCTION aquaterra_push_take(lim int DEFAULT 50) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE ids bigint[]; out jsonb;
BEGIN
  SELECT array_agg(id) INTO ids FROM (
    SELECT id FROM aquaterra_push_queue WHERE taken_at IS NULL AND created_at <= now() ORDER BY id LIMIT lim FOR UPDATE SKIP LOCKED) q;
  IF ids IS NULL THEN RETURN '[]'::jsonb; END IF;
  UPDATE aquaterra_push_queue SET taken_at = now() WHERE id = ANY (ids);
  -- stale entries (older than a day) are dropped, not sent late
  SELECT COALESCE(jsonb_agg(jsonb_build_object('id', q.id, 'token', d.token, 'kind', q.kind, 'params', q.params,
                                               'path', q.path, 'lang', d.lang, 'platform', d.platform)), '[]'::jsonb)
  INTO out
  FROM aquaterra_push_queue q
  JOIN aquaterra_push_devices d ON (q.email IS NULL OR d.email = q.email)
  WHERE q.id = ANY (ids) AND q.created_at > now() - interval '1 day'
    -- a deleted account (delete_account.sql) leaves no player row: its devices get nothing
    AND EXISTS (SELECT 1 FROM aquaterra_players p WHERE p.email = d.email);
  RETURN out;
END $$;

-- After sending: count what went out, forget tokens Google says are gone.
CREATE OR REPLACE FUNCTION aquaterra_push_done(res jsonb) RETURNS jsonb LANGUAGE plpgsql AS $$
DECLARE r jsonb; dead int := 0;
BEGIN
  FOR r IN SELECT * FROM jsonb_array_elements(COALESCE(res, '[]'::jsonb)) LOOP
    IF (r->>'ok')::boolean THEN
      UPDATE aquaterra_push_queue SET sent = sent + 1 WHERE id = (r->>'id')::bigint;
    ELSIF r->>'error' IN ('UNREGISTERED', 'NOT_FOUND', 'INVALID_ARGUMENT') THEN
      DELETE FROM aquaterra_push_devices WHERE token = r->>'token'; dead := dead + 1;
    END IF;
  END LOOP;
  DELETE FROM aquaterra_push_queue WHERE created_at < now() - interval '30 days';
  RETURN jsonb_build_object('ok', true, 'dead', dead);
END $$;

-- Deleting an account: the app unregisters its device; any device left behind gets nothing (see push_take).
