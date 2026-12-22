-- AquaTerra World: a resident deletes their own account (Google Play "account deletion" rule,
-- https://support.google.com/googleplay/android-developer/answer/13327111).
-- One-off migration, safe to run again. Called by n8n [62 PUBLIC] AquaTerra Account, action delete_account.
--
-- What happens (also written on /privacy and /delete-account):
--  * Deleted at once: email, sign-in codes and sessions, name, @handle, avatar, linked crypto wallets and
--    wallet sign-in challenges, NICS AI conversations and consent, ideas and their support, notices,
--    presence and position on the map.
--  * The world keeps what was built: land, buildings, farms, roads and coins stay in the world under an
--    anonymous "Former resident" record that nobody can sign in to. The email is replaced everywhere by a
--    random id, so nothing left points to the person.
--  * Kept, without the email: payment and Tide ledger records (amount, time, payment reference), because
--    accounting law requires them and they protect against fraud. Revolut, Microsoft and Google keep their own
--    payment records under their own policies.
--  * Signing in again with the same email later starts a new, empty account.
-- The Founder account cannot be deleted this way (it holds seat 1 of the Council).

CREATE TABLE IF NOT EXISTS aquaterra_account_deletions (
  id bigserial PRIMARY KEY,
  anon_id text NOT NULL UNIQUE,          -- the random id that replaced the email; never the email itself
  via text NOT NULL DEFAULT 'app',       -- app | web
  deleted_at timestamptz NOT NULL DEFAULT now()
);

-- Land belongs to a wallet. When the wallet gets its anonymous id, the land must follow, or an owner of land
-- cannot delete the account at all.
DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'aquaterra_plot_owners'::regclass
                 AND conname = 'aquaterra_plot_owners_owner_fkey' AND confupdtype = 'c') THEN
    ALTER TABLE aquaterra_plot_owners DROP CONSTRAINT IF EXISTS aquaterra_plot_owners_owner_fkey;
    ALTER TABLE aquaterra_plot_owners ADD CONSTRAINT aquaterra_plot_owners_owner_fkey
      FOREIGN KEY (owner) REFERENCES aquaterra_wallets(account) ON UPDATE CASCADE;
  END IF;
END $do$;

CREATE OR REPLACE FUNCTION aquaterra_delete_account(p_session text, p_confirm text, p_via text DEFAULT 'app')
RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  me text; anon text; pat text; r record;
BEGIN
  IF coalesce(p_confirm, '') <> 'DELETE' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'confirm', 'status', 400);
  END IF;
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(p_session, ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF (SELECT role FROM aquaterra_players WHERE email = me) = 'founder' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'founder', 'status', 403);
  END IF;

  pat := '(^|[^A-Za-z0-9._%+@-])' || regexp_replace(me, '([.+*?^$(){}|\[\]\\])', '\\\1', 'g') || '($|[^A-Za-z0-9._%+@-])';
  anon := 'former-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16) || '@deleted.invalid';

  -- 1. Personal data that the world does not need: delete.
  DELETE FROM aquaterra_sessions WHERE email = me;
  DELETE FROM aquaterra_login_codes WHERE email = me;
  DELETE FROM aquaterra_wallet_links WHERE email = me;
  DELETE FROM aquaterra_wallet_challenges WHERE email = me;
  DELETE FROM aquaterra_nics_dialogs WHERE resident = me;
  DELETE FROM aquaterra_nics_consent WHERE email = me;
  DELETE FROM aquaterra_nics_idea_support WHERE email = me;
  DELETE FROM aquaterra_nics_ideas WHERE email = me;
  DELETE FROM aquaterra_notices WHERE email = me;
  DELETE FROM aquaterra_presence WHERE email = me;
  DELETE FROM aquaterra_council WHERE email = me AND kind = 'human';

  -- 2. The anonymous record that keeps the world consistent (no name, no handle, no avatar).
  INSERT INTO aquaterra_players
  SELECT (jsonb_populate_record(NULL::aquaterra_players,
            to_jsonb(p) || jsonb_build_object('email', anon, 'display_name', NULL, 'handle', NULL, 'avatar', NULL, 'role', 'citizen', 'on_map', false))).*
  FROM aquaterra_players p WHERE p.email = me;

  -- The wallet goes first: land points to it, and the plots follow by themselves (ON UPDATE CASCADE).
  UPDATE aquaterra_wallets SET account = anon WHERE account = me;

  -- 3. Every other AquaTerra column that holds the email (owner, seller, ledger account, memo text...): swap in the id.
  FOR r IN
    SELECT c.table_name, c.column_name, c.data_type
    FROM information_schema.columns c
    JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
    WHERE c.table_schema = 'public' AND c.table_name LIKE 'aquaterra%'
      AND c.table_name NOT IN ('aquaterra_players', 'aquaterra_account_deletions')
      AND c.data_type IN ('text', 'character varying', 'jsonb')
  LOOP
    -- Exact value, or the email as a whole word inside free text (never part of a longer email).
    IF r.data_type = 'jsonb' THEN
      EXECUTE format('UPDATE %I SET %I = replace(%I::text, $1, $2)::jsonb WHERE strpos(%I::text, $1) > 0',
                     r.table_name, r.column_name, r.column_name, r.column_name) USING to_jsonb(me)::text, to_jsonb(anon)::text;
    ELSE
      EXECUTE format('UPDATE %I SET %I = CASE WHEN %I = $1 THEN $2 ELSE regexp_replace(%I, $3, ''\1'' || $2 || ''\2'', ''g'') END WHERE %I = $1 OR %I ~ $3',
                     r.table_name, r.column_name, r.column_name, r.column_name, r.column_name, r.column_name) USING me, anon, pat;
    END IF;
  END LOOP;

  -- 4. The account itself.
  DELETE FROM aquaterra_players WHERE email = me;
  INSERT INTO aquaterra_account_deletions (anon_id, via) VALUES (anon, CASE WHEN p_via = 'web' THEN 'web' ELSE 'app' END);

  RETURN jsonb_build_object('ok', true, 'status', 200, 'deleted', true);
END $fn$;
