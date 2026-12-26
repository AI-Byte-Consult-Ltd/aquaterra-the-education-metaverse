-- AquaTerra Patrons: people who supported the world on Ko-fi (2026-12-26). One-off migration, safe to run again.
-- Decision of Alexander, 2026-12-19: build the Patron rank in the game only after the first money comes; the first
-- support came on 2026-12-26 and Alexander said "да" to start it.
-- What a patron gets: a Patron badge on the profile and a name on the Patrons list of /founders. Nothing else:
--   no Tide, no income, no votes (the same promise as in the Support window and on the Ko-fi page).
-- How a support finds its resident: the e-mail of the Ko-fi payment equals the resident's login e-mail, or the
--   Ko-fi message carries the resident's @handle. Otherwise it waits in the table until an admin links it
--   (aquaterra_patron_link). A name is shown on the list only when the supporter left the Ko-fi support public.
-- n8n "[80 PUBLIC] AquaTerra Ko-fi" gets Ko-fi's webhook (form field data = JSON), checks verification_token
--   against app_secrets key 'kofi_verification_token' and calls aquaterra_kofi_receive(). Payloads are kept
--   without the token. Repeated deliveries are dropped by message_id.

CREATE TABLE IF NOT EXISTS aquaterra_patrons (
  message_id text PRIMARY KEY,           -- Ko-fi message_id, unique per payment
  kind text NOT NULL DEFAULT 'Donation', -- Donation | Subscription | Commission | Shop Order
  from_name text,
  kofi_email text,
  amount numeric(12, 2),
  currency text,
  is_public boolean NOT NULL DEFAULT false,
  message text,
  resident text REFERENCES aquaterra_players (email) ON DELETE SET NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_patrons_resident ON aquaterra_patrons (resident);

-- The resident a support belongs to: login e-mail first, then the first @handle in the message.
CREATE OR REPLACE FUNCTION aquaterra_patron_match(p_email text, p_message text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(
    (SELECT email FROM aquaterra_players WHERE lower(email) = lower(trim(p_email)) LIMIT 1),
    (SELECT email FROM aquaterra_players
      WHERE handle IS NOT NULL AND handle = lower(substring(COALESCE(p_message, '') FROM '@([A-Za-z0-9_]{3,20})')) LIMIT 1))
$fn$;

-- One Ko-fi delivery (the parsed "data" JSON). Returns {ok, new, matched}.
CREATE OR REPLACE FUNCTION aquaterra_kofi_receive(d jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE v_id text := left(trim(COALESCE(d->>'message_id', '')), 80); v_new boolean; v_res text;
BEGIN
  IF v_id = '' THEN RETURN jsonb_build_object('ok', false, 'error', 'message_id'); END IF;
  v_res := aquaterra_patron_match(d->>'email', d->>'message');
  INSERT INTO aquaterra_patrons (message_id, kind, from_name, kofi_email, amount, currency, is_public, message, resident, at)
  VALUES (v_id, left(COALESCE(d->>'type', 'Donation'), 40), left(d->>'from_name', 80), left(lower(trim(d->>'email')), 200),
          CASE WHEN (d->>'amount') ~ '^[0-9]+(\.[0-9]+)?$' THEN (d->>'amount')::numeric END, left(upper(d->>'currency'), 8),
          COALESCE((d->>'is_public')::boolean, false), left(d->>'message', 500), v_res,
          COALESCE(CASE WHEN (d->>'timestamp') ~ '^\d{4}-\d{2}-\d{2}' THEN (d->>'timestamp')::timestamptz END, now()))
  ON CONFLICT (message_id) DO NOTHING;
  GET DIAGNOSTICS v_new = ROW_COUNT;
  RETURN jsonb_build_object('ok', true, 'new', v_new, 'matched', v_res IS NOT NULL);
END $fn$;

-- Admin: link a support that found nobody to a resident by @handle or e-mail.
CREATE OR REPLACE FUNCTION aquaterra_patron_link(p_message_id text, p_who text) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE v_res text;
BEGIN
  SELECT email INTO v_res FROM aquaterra_players
   WHERE lower(email) = lower(trim(p_who)) OR handle = lower(ltrim(trim(p_who), '@')) LIMIT 1;
  IF v_res IS NULL THEN RETURN false; END IF;
  UPDATE aquaterra_patrons SET resident = v_res WHERE message_id = p_message_id;
  RETURN FOUND;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_is_patron(acct text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT acct IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_patrons WHERE resident = acct)
$fn$;

-- For /founders and the profile: am I a patron, how many supports there were, and the public names
-- (in-game names of linked residents who left the support public; never e-mails or amounts).
CREATE OR REPLACE FUNCTION aquaterra_patrons_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'mine', aquaterra_is_patron(acct),
    'count', (SELECT count(*) FROM aquaterra_patrons),
    'list', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', COALESCE(p.display_name, 'Citizen'), 'handle', p.handle) ORDER BY q.at)
      FROM (SELECT resident, min(at) AS at FROM aquaterra_patrons WHERE resident IS NOT NULL AND is_public GROUP BY resident) q
      JOIN aquaterra_players p ON p.email = q.resident), '[]'::jsonb))
$fn$;

-- ------------------------------------------------------------------ hook
-- aquaterra_founders() (server/founders/sets.sql) also answers 'patrons'. One line of the live function changes;
-- it must be found exactly once.
DO $do$
DECLARE def text; a text := '''friends'', COALESCE('; n int;
BEGIN
  IF to_regprocedure('aquaterra_founders(jsonb)') IS NULL THEN RAISE EXCEPTION 'patrons: aquaterra_founders is missing'; END IF;
  def := pg_get_functiondef('aquaterra_founders(jsonb)'::regprocedure);
  IF position('aquaterra_patrons_json' IN def) > 0 THEN RETURN; END IF;
  n := (length(def) - length(replace(def, a, ''))) / length(a);
  IF n <> 1 THEN RAISE EXCEPTION 'patrons: hook found % times', n; END IF;
  EXECUTE replace(def, a, '''patrons'', aquaterra_patrons_json(me),' || chr(10) || '    ' || a);
END $do$;
