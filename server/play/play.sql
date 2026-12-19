-- AquaTerra World: buying Tide inside the Google Play app (Android, Trusted Web Activity).
-- One-off migration, safe to run again. Needs server/msstore/msstore.sql first (same packs, same lock).
--
-- How it works:
--  1. The app shows the packs with the Digital Goods API (provider https://play.google.com/billing).
--     Product ids in Play Console = sku in aquaterra_store_packs: tide_1000, tide_5000, tide_25000.
--  2. Google takes the payment and returns a purchase token. The app sends
--     {action: store_claim, store: play, sku, token} to n8n [68 PUBLIC] AquaTerra Exchange.
--  3. aquaterra_play() checks session, switch, pack and daily cap, and answers next = play_verify.
--  4. n8n asks the Google Play Developer API (purchases.products.get, service account) about the token and
--     hands the answer to aquaterra_play_settle(), which credits the pack once per token, from the Reserve,
--     only when Google says purchaseState = 0 (purchased) and the purchase is not yet consumed.
--     Status 'verified', ledger kind store_purchase, so Play Tide is locked like Microsoft Store Tide
--     (spent in the world, not sent, sold or withdrawn: aquaterra_store_locked).
--  5. The app then consumes the purchase (Digital Goods API consume) so the pack can be bought again.
--     If anything fails before the credit, the app does not consume and retries on the next visit; Google
--     refunds a purchase that is never acknowledged or consumed within 3 days.
--  Switch: play_enabled (0 until the in-app products are active in Play Console and the service account works).

ALTER TABLE aquaterra_store_purchases ADD COLUMN IF NOT EXISTS store text NOT NULL DEFAULT 'msstore';
ALTER TABLE aquaterra_store_purchases ADD COLUMN IF NOT EXISTS order_id text;

INSERT INTO aquaterra_store_settings (key, value, note) VALUES
  ('play_enabled', 0, '1 = residents can buy Tide in the Google Play app')
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_play_me(req jsonb) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT s.email FROM aquaterra_sessions s
  WHERE coalesce(req->>'session', '') <> ''
    AND s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now()
$fn$;

-- Public step (from the webhook): packs, or the checks before asking Google about a token.
CREATE OR REPLACE FUNCTION aquaterra_play(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action';
  me text := aquaterra_play_me(req);
  pk aquaterra_store_packs%ROWTYPE;
  v_hash text; v_row aquaterra_store_purchases%ROWTYPE; v_n int; v_sum bigint;
BEGIN
  IF act = 'store_packs' THEN
    RETURN jsonb_build_object('ok', true, 'status', 200,
      'enabled', aquaterra_ss('play_enabled') = 1,
      -- Starter Pack (starter = true) only while this resident may still buy it (server/play/starter.sql).
      'packs', COALESCE((SELECT jsonb_agg(jsonb_build_object('sku', sku, 'tide', tide, 'label', label, 'starter', starter) ORDER BY sort)
                         FROM aquaterra_store_packs WHERE active AND coalesce(store, 'play') = 'play'
                           AND (NOT starter OR (CASE WHEN me IS NULL THEN aquaterra_xp('starter_enabled') = 1
                                                     ELSE aquaterra_starter_open(me) END))), '[]'::jsonb),
      'locked', CASE WHEN me IS NULL THEN NULL ELSE aquaterra_store_locked(me) END);
  END IF;
  IF act <> 'store_claim' THEN RETURN jsonb_build_object('ok', false, 'error', 'invalid', 'status', 400); END IF;
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF aquaterra_ss('play_enabled') <> 1 THEN RETURN jsonb_build_object('ok', false, 'error', 'store_off', 'status', 403); END IF;
  SELECT * INTO pk FROM aquaterra_store_packs WHERE sku = req->>'sku' AND active AND coalesce(store, 'play') = 'play';
  IF pk.sku IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'pack', 'status', 400); END IF;
  IF length(coalesce(req->>'token', '')) < 16 THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400); END IF;
  v_hash := encode(sha256(convert_to(req->>'token', 'UTF8')), 'hex');

  SELECT * INTO v_row FROM aquaterra_store_purchases WHERE token_hash = v_hash;
  IF v_row.id IS NOT NULL THEN
    IF v_row.account <> me THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 409); END IF;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'already', true, 'id', v_row.id,
      'balance', (SELECT balance FROM aquaterra_wallets WHERE account = me));
  END IF;

  -- One Starter Pack per resident: a second one is not credited (never consumed, Google refunds it).
  IF pk.starter AND NOT aquaterra_starter_open(me) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'starter_used', 'status', 409);
  END IF;
  SELECT count(*), COALESCE(sum(tide), 0) INTO v_n, v_sum FROM aquaterra_store_purchases
  WHERE account = me AND created_at > now() - interval '24 hours' AND status <> 'rejected';
  IF v_n >= aquaterra_ss('store_daily_claims') OR v_sum + pk.tide > aquaterra_ss('store_daily_tide') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'daily_limit', 'status', 429);
  END IF;

  RETURN jsonb_build_object('ok', true, 'status', 202, 'next', 'play_verify', 'sku', pk.sku, 'token', req->>'token');
END $fn$;

-- Internal step (n8n only, after Google answered). g = the purchases.products.get answer, or {} on error.
CREATE OR REPLACE FUNCTION aquaterra_play_settle(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  me text := aquaterra_play_me(req);
  g jsonb := coalesce(req->'g', '{}'::jsonb);
  pk aquaterra_store_packs%ROWTYPE;
  v_hash text; v_id bigint; v_lid bigint; v_n int; v_sum bigint;
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  SELECT * INTO pk FROM aquaterra_store_packs WHERE sku = req->>'sku' AND active AND coalesce(store, 'play') = 'play';
  IF pk.sku IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'pack', 'status', 400); END IF;
  v_hash := encode(sha256(convert_to(coalesce(req->>'token', ''), 'UTF8')), 'hex');

  -- Google did not answer (network, credential): try again later, nothing credited, app keeps the purchase.
  IF g->>'purchaseState' IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'verify_unavailable', 'status', 503); END IF;
  -- 0 purchased, 1 cancelled, 2 pending.
  IF (g->>'purchaseState')::int = 2 THEN RETURN jsonb_build_object('ok', false, 'error', 'pending', 'status', 202); END IF;
  IF (g->>'purchaseState')::int <> 0 THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 402); END IF;

  PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
  SELECT id INTO v_id FROM aquaterra_store_purchases WHERE token_hash = v_hash;
  IF v_id IS NOT NULL THEN
    IF (SELECT account FROM aquaterra_store_purchases WHERE id = v_id) <> me THEN
      RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 409);
    END IF;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'already', true, 'id', v_id,
      'balance', (SELECT balance FROM aquaterra_wallets WHERE account = me));
  END IF;
  -- Consumed already but never credited here: not ours to credit (another client or a replay).
  IF coalesce((g->>'consumptionState')::int, 0) <> 0 THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 409); END IF;

  -- One Starter Pack per resident: a second one is not credited (never consumed, Google refunds it).
  IF pk.starter AND NOT aquaterra_starter_open(me) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'starter_used', 'status', 409);
  END IF;
  SELECT count(*), COALESCE(sum(tide), 0) INTO v_n, v_sum FROM aquaterra_store_purchases
  WHERE account = me AND created_at > now() - interval '24 hours' AND status <> 'rejected';
  IF v_n >= aquaterra_ss('store_daily_claims') OR v_sum + pk.tide > aquaterra_ss('store_daily_tide') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'daily_limit', 'status', 429);
  END IF;

  BEGIN
    v_lid := aquaterra_move('treasury', me, pk.tide, 'store_purchase', NULL, 'Google Play: ' || pk.label, me);
  EXCEPTION WHEN OTHERS THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', CASE SQLERRM WHEN 'treasury_empty' THEN 503 ELSE 400 END);
  END;
  INSERT INTO aquaterra_store_purchases (account, sku, tide, token_hash, ledger_id, status, store, order_id, checked_at)
  VALUES (me, pk.sku, pk.tide, v_hash, v_lid, 'verified', 'play', left(g->>'orderId', 64), now()) RETURNING id INTO v_id;
  UPDATE aquaterra_ledger SET ref = 'play:' || v_id WHERE id = v_lid;

  RETURN jsonb_build_object('ok', true, 'status', 200, 'id', v_id, 'tide', pk.tide,
    'balance', (SELECT balance FROM aquaterra_wallets WHERE account = me));
END $fn$;
