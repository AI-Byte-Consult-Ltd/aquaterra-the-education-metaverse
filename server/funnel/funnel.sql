-- AquaTerra new-player funnel (2026-12-19): Starter Pack and "Bring a neighbour" referrals.
-- Then run server/funnel/gifts.sql: it holds the newer aquaterra_referral and its reward trigger.
-- One-off migration, safe to run again. Uses $fn$ quoting (n8n eats a bare double dollar).
--
-- Starter Pack: pack 4 of the exchange, one per resident, card or crypto (not in the app stores yet).
--   2,500 Tide for 2.49 EUR (the 1,000 Tide pack is 4.99 EUR). Blocked once credited or while a crypto order waits.
-- Referrals: a newcomer opens /start?ref=<handle>; after sign-in the site calls ref_claim within 7 days of joining.
--   The newcomer gets 250 Tide at once; the friend who invited gets 1,000 Tide when the newcomer makes
--   a first real purchase (card, crypto, Google Play or Microsoft Store). At most 50 rewarded invites per resident.
-- n8n [68 PUBLIC] AquaTerra Exchange routes ref_claim / ref_info here and adds "starter" to the offers answer.

INSERT INTO aquaterra_exchange_params (key, value, note) VALUES
  ('pack_4_tide', 2500, 'Starter Pack: TIDE (one per resident)'),
  ('pack_4_eur_cents', 249, 'Starter Pack: price, euro cents'),
  ('pack_4_usdt_micro', 2750000, 'Starter Pack: price, millionths of USDT'),
  ('starter_enabled', 1, 'Starter Pack on sale (1) or not (0)'),
  ('ref_enabled', 1, 'Referrals on (1) or off (0)'),
  ('ref_invitee_tide', 250, 'Referral: Tide for the newcomer at sign-up'),
  ('ref_referrer_tide', 1000, 'Referral: Tide for the inviter at the newcomer first purchase'),
  ('ref_max', 50, 'Referral: rewarded invites per resident'),
  ('ref_claim_days', 7, 'Referral: days after joining a newcomer can still name who invited them')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_referrals (
  invitee text PRIMARY KEY REFERENCES aquaterra_players(email) ON DELETE CASCADE,
  referrer text NOT NULL REFERENCES aquaterra_players(email) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  rewarded_at timestamptz,
  CHECK (invitee <> referrer)
);
CREATE INDEX IF NOT EXISTS aquaterra_referrals_referrer ON aquaterra_referrals (referrer);

CREATE OR REPLACE FUNCTION aquaterra_session_email(tok text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT s.email FROM aquaterra_sessions s
  WHERE coalesce(tok, '') <> '' AND s.token_hash = encode(sha256(convert_to(tok, 'UTF8')), 'hex') AND s.expires_at > now()
$fn$;

-- Marks the Starter Pack among app store packs (server/play/starter.sql).
ALTER TABLE aquaterra_store_packs ADD COLUMN IF NOT EXISTS starter boolean NOT NULL DEFAULT false;

-- May this resident buy the Starter Pack now?
CREATE OR REPLACE FUNCTION aquaterra_starter_open(acct text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('starter_enabled') = 1 AND NOT EXISTS (
    SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack = 4
      AND (status = 'credited' OR (status = 'pending' AND method <> 'card' AND expires_at > now())))
  -- a Starter Pack bought in the Google Play app counts too (server/play/starter.sql)
  AND NOT EXISTS (
    SELECT 1 FROM aquaterra_store_purchases sp JOIN aquaterra_store_packs pk ON pk.sku = sp.sku
    WHERE sp.account = acct AND pk.starter AND sp.status <> 'rejected')
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_starter_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN aquaterra_xp('starter_enabled') = 1 THEN jsonb_build_object(
    'pack', 4, 'tide', aquaterra_xp('pack_4_tide'), 'eurCents', aquaterra_xp('pack_4_eur_cents'),
    'usdtMicro', aquaterra_xp('pack_4_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_4_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'open', acct IS NULL OR aquaterra_starter_open(acct)) END
$fn$;

-- The exchange accepts pack 4 once per resident. Patched in place so later edits of the function stay.
DO $do$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('aquaterra_exchange(jsonb)'::regprocedure);
  IF position('starter_used' IN d) = 0 THEN
    IF (length(d) - length(replace(d, $r$IF v_pack NOT BETWEEN 1 AND 3 THEN RAISE EXCEPTION 'pack'; END IF;$r$, ''))) = 0 THEN
      RAISE EXCEPTION 'aquaterra_exchange changed: pack check not found';
    END IF;
    d := replace(d, $r$IF v_pack NOT BETWEEN 1 AND 3 THEN RAISE EXCEPTION 'pack'; END IF;$r$,
      $r$IF v_pack NOT BETWEEN 1 AND 4 THEN RAISE EXCEPTION 'pack'; END IF;
      IF v_pack = 4 AND NOT aquaterra_starter_open(me) THEN RAISE EXCEPTION 'starter_used'; END IF;$r$);
    EXECUTE d;
  END IF;
END $do$;

-- Referral API (actions ref_claim, ref_info), called by n8n [68].
CREATE OR REPLACE FUNCTION aquaterra_referral(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  me text := aquaterra_session_email(req->>'session');
  p aquaterra_players%ROWTYPE; v_ref text; v_lid bigint; r aquaterra_referrals%ROWTYPE;
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF req->>'action' = 'ref_info' THEN
    SELECT * INTO r FROM aquaterra_referrals WHERE invitee = me;
    RETURN jsonb_build_object('ok', true, 'status', 200,
      'enabled', aquaterra_xp('ref_enabled') = 1,
      'handle', (SELECT handle FROM aquaterra_players WHERE email = me),
      'inviteeTide', aquaterra_xp('ref_invitee_tide'), 'referrerTide', aquaterra_xp('ref_referrer_tide'),
      'invited', (SELECT count(*) FROM aquaterra_referrals WHERE referrer = me),
      'rewarded', (SELECT count(*) FROM aquaterra_referrals WHERE referrer = me AND rewarded_at IS NOT NULL),
      'earned', COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE kind = 'referral' AND to_account = me), 0),
      'max', aquaterra_xp('ref_max'),
      'invitedBy', CASE WHEN r.referrer IS NOT NULL THEN aquaterra_name(r.referrer) END);
  ELSIF req->>'action' = 'ref_claim' THEN
    IF aquaterra_xp('ref_enabled') <> 1 THEN RETURN jsonb_build_object('ok', false, 'error', 'disabled', 'status', 400); END IF;
    v_ref := lower(btrim(coalesce(req->>'ref', ''), ' @'));
    SELECT * INTO p FROM aquaterra_players WHERE handle = v_ref;
    IF p.email IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404); END IF;
    IF p.email = me THEN RETURN jsonb_build_object('ok', false, 'error', 'self', 'status', 400); END IF;
    IF EXISTS (SELECT 1 FROM aquaterra_referrals WHERE invitee = me) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'already', 'status', 400);
    END IF;
    IF (SELECT created_at FROM aquaterra_players WHERE email = me) < now() - make_interval(days => aquaterra_xp('ref_claim_days')::int)
       OR EXISTS (SELECT 1 FROM aquaterra_referrals WHERE invitee = p.email AND referrer = me) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'too_late', 'status', 400);
    END IF;
    IF (SELECT count(*) FROM aquaterra_referrals WHERE referrer = p.email) >= aquaterra_xp('ref_max') THEN
      RETURN jsonb_build_object('ok', false, 'error', 'full', 'status', 400);
    END IF;
    INSERT INTO aquaterra_referrals (invitee, referrer) VALUES (me, p.email);
    INSERT INTO aquaterra_wallets (account) VALUES (me) ON CONFLICT DO NOTHING;
    BEGIN
      v_lid := aquaterra_move('treasury', me, aquaterra_xp('ref_invitee_tide'), 'referral', NULL,
                              'Welcome gift: invited by ' || aquaterra_name(p.email), 'referral');
      UPDATE aquaterra_ledger SET ref = 'referral:' || me WHERE id = v_lid;
    EXCEPTION WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 503);
    END;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'tide', aquaterra_xp('ref_invitee_tide'), 'invitedBy', aquaterra_name(p.email));
  END IF;
  RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400);
END $fn$;

-- Reward for the inviter: the first real purchase of the newcomer (not a promo bonus row).
CREATE OR REPLACE FUNCTION aquaterra_referral_on_ledger() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE r aquaterra_referrals%ROWTYPE; v_lid bigint;
BEGIN
  SELECT * INTO r FROM aquaterra_referrals WHERE invitee = NEW.to_account AND rewarded_at IS NULL FOR UPDATE;
  IF r.invitee IS NULL THEN RETURN NEW; END IF;
  BEGIN
    INSERT INTO aquaterra_wallets (account) VALUES (r.referrer) ON CONFLICT DO NOTHING;
    v_lid := aquaterra_move('treasury', r.referrer, aquaterra_xp('ref_referrer_tide'), 'referral', NULL,
                            'Neighbour reward: ' || aquaterra_name(r.invitee) || ' settled in', 'referral');
    UPDATE aquaterra_ledger SET ref = 'referral:' || r.invitee WHERE id = v_lid;
    UPDATE aquaterra_referrals SET rewarded_at = now() WHERE invitee = r.invitee;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- a reward must never stop a payment
  END;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_referral_ledger ON aquaterra_ledger;
CREATE TRIGGER aquaterra_referral_ledger AFTER INSERT ON aquaterra_ledger
  FOR EACH ROW WHEN (NEW.kind IN ('tide_purchase', 'store_purchase') AND NEW.from_account = 'treasury'
                     AND NEW.actor IS DISTINCT FROM 'promo')
  EXECUTE FUNCTION aquaterra_referral_on_ledger();
