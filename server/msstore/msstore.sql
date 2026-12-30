-- AquaTerra World: buying Tide inside the Microsoft Store app.
-- Then run server/funnel/gifts.sql again: it adds gift Tide to aquaterra_locked.
-- One-off migration, safe to run again. Needs economy.sql (and, if present, heritage.sql) first.
--
-- How it works:
--  1. The Store app (PWA from Microsoft Store) shows packs with the Digital Goods API.
--     Product ids are the add-on ids (InAppOfferToken) made in Partner Center: tide_1000, tide_5000, tide_25000.
--  2. Microsoft takes the payment and returns a purchase token. The app sends {action:store_claim, sku, token}.
--  3. This function credits the pack once per token, from the Reserve, ledger kind store_purchase.
--     The app then consumes the purchase so it can be bought again.
--  4. Microsoft Store policy 10.8.1/10.8.2: Tide bought through the Store must not turn into real money.
--     So Store Tide is locked like welcome coins: it can be spent in the world but not sent to other
--     residents, sold on the Tide Market or withdrawn as a token (aquaterra_store_locked).
--  5. Tokens cannot be checked with Microsoft from a PWA without the Store collections key, so every
--     claim starts as unverified, is capped per day, and is matched against Partner Center
--     add-on acquisitions later (status verified / rejected; rejected claims are taken back by hand).
--  Switch: store_enabled (0 until the add-ons are live in Partner Center).

CREATE TABLE IF NOT EXISTS aquaterra_store_packs (
  sku text PRIMARY KEY,
  tide bigint NOT NULL CHECK (tide > 0),
  label text NOT NULL,
  sort int NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);
INSERT INTO aquaterra_store_packs (sku, tide, label, sort) VALUES
  ('tide_1000', 1000, 'Pouch of Tide', 1),
  ('tide_5000', 5000, 'Chest of Tide', 2),
  ('tide_25000', 25000, 'Vault of Tide', 3)
ON CONFLICT (sku) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_store_settings (
  key text PRIMARY KEY,
  value bigint NOT NULL,
  note text
);
INSERT INTO aquaterra_store_settings (key, value, note) VALUES
  ('store_enabled', 0, '1 = residents can buy Tide in the Microsoft Store app'),
  ('store_daily_tide', 60000, 'Most Store Tide one resident can claim in 24 hours'),
  ('store_daily_claims', 6, 'Most Store purchases one resident can claim in 24 hours')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_store_purchases (
  id bigserial PRIMARY KEY,
  account text NOT NULL,
  sku text NOT NULL,
  tide bigint NOT NULL,
  token_hash text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'unverified',   -- unverified | verified | rejected
  ledger_id bigint,
  created_at timestamptz NOT NULL DEFAULT now(),
  checked_at timestamptz
);
CREATE INDEX IF NOT EXISTS aquaterra_store_purchases_acct ON aquaterra_store_purchases (account, created_at DESC);

CREATE OR REPLACE FUNCTION aquaterra_ss(k text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_store_settings WHERE key = k), 0) $fn$;

-- Store Tide not yet spent in the world. Spending goes to welcome and swap coins first (they are locked
-- by aquaterra_locked_base already), then to Store Tide. World spending = Tide paid to anyone who is not a
-- resident, except the market escrow and the token bridge.
CREATE OR REPLACE FUNCTION aquaterra_store_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  WITH s AS (SELECT COALESCE(sum(amount), 0) AS bought FROM aquaterra_ledger WHERE kind = 'store_purchase' AND to_account = acct)
  SELECT CASE WHEN s.bought = 0 THEN 0 ELSE greatest(0, s.bought - greatest(0,
    COALESCE((SELECT sum(l.amount) FROM aquaterra_ledger l
              WHERE l.from_account = acct
                AND l.to_account NOT IN ('market:escrow', 'bridge:cronos')
                AND NOT EXISTS (SELECT 1 FROM aquaterra_players p WHERE p.email = l.to_account)), 0)
    - COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE to_account = acct AND kind IN ('welcome', 'nft_swap_tide')), 0)))
  END::bigint FROM s
$fn$;

-- aquaterra_locked = whatever it was before (welcome + swap coins) + Store Tide.
DO $do$
DECLARE src text;
BEGIN
  IF to_regprocedure('aquaterra_locked_base(text)') IS NOT NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_locked(text)'::regprocedure);
  src := replace(src, 'public.aquaterra_locked(acct text)', 'public.aquaterra_locked_base(acct text)');
  IF position('aquaterra_locked_base' IN src) = 0 THEN RAISE EXCEPTION 'store patch: cannot rename aquaterra_locked'; END IF;
  EXECUTE src;
  EXECUTE $q$
CREATE OR REPLACE FUNCTION aquaterra_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $b$
  SELECT (aquaterra_locked_base(acct) + aquaterra_store_locked(acct))::bigint
$b$ $q$;
END $do$;

-- Name for the ledger (the Reserve pays, memo says Microsoft Store).
CREATE OR REPLACE FUNCTION aquaterra_store(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action';
  me text;
  pk aquaterra_store_packs%ROWTYPE;
  v_hash text; v_id bigint; v_lid bigint; v_n int; v_sum bigint;
BEGIN
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;

  IF act = 'store_packs' THEN
    RETURN jsonb_build_object('ok', true, 'status', 200,
      'enabled', aquaterra_ss('store_enabled') = 1,
      'packs', COALESCE((SELECT jsonb_agg(jsonb_build_object('sku', sku, 'tide', tide, 'label', label) ORDER BY sort)
                         FROM aquaterra_store_packs WHERE active), '[]'::jsonb),
      'locked', CASE WHEN me IS NULL THEN NULL ELSE aquaterra_store_locked(me) END);
  END IF;

  IF act <> 'store_claim' THEN RETURN jsonb_build_object('ok', false, 'error', 'invalid', 'status', 400); END IF;
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF aquaterra_ss('store_enabled') <> 1 THEN RETURN jsonb_build_object('ok', false, 'error', 'store_off', 'status', 403); END IF;

  SELECT * INTO pk FROM aquaterra_store_packs WHERE sku = req->>'sku' AND active;
  IF pk.sku IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'pack', 'status', 400); END IF;
  IF length(coalesce(req->>'token', '')) < 16 THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400); END IF;
  v_hash := encode(sha256(convert_to(req->>'token', 'UTF8')), 'hex');

  -- The same token again (app retried after a lost answer): say it is done, credit nothing.
  SELECT id INTO v_id FROM aquaterra_store_purchases WHERE token_hash = v_hash;
  IF v_id IS NOT NULL THEN
    IF (SELECT account FROM aquaterra_store_purchases WHERE id = v_id) <> me THEN
      RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 409);
    END IF;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'already', true, 'id', v_id,
      'balance', (SELECT balance FROM aquaterra_wallets WHERE account = me));
  END IF;

  PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
  SELECT count(*), COALESCE(sum(tide), 0) INTO v_n, v_sum FROM aquaterra_store_purchases
  WHERE account = me AND created_at > now() - interval '24 hours' AND status <> 'rejected';
  IF v_n >= aquaterra_ss('store_daily_claims') OR v_sum + pk.tide > aquaterra_ss('store_daily_tide') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'daily_limit', 'status', 429);
  END IF;

  BEGIN
    v_lid := aquaterra_move('treasury', me, pk.tide, 'store_purchase', NULL, 'Microsoft Store: ' || pk.label, me);
  EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', CASE SQLERRM WHEN 'treasury_empty' THEN 503 ELSE 400 END);
  END;
  INSERT INTO aquaterra_store_purchases (account, sku, tide, token_hash, ledger_id)
  VALUES (me, pk.sku, pk.tide, v_hash, v_lid) RETURNING id INTO v_id;
  UPDATE aquaterra_ledger SET ref = 'msstore:' || v_id WHERE id = v_lid;

  RETURN jsonb_build_object('ok', true, 'status', 200, 'id', v_id, 'tide', pk.tide,
    'balance', (SELECT balance FROM aquaterra_wallets WHERE account = me));
END $fn$;
