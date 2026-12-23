-- AquaTerra 1.8.0: Resident+, a small monthly subscription (approved by Alexander, 2026-12-23).
-- One-off migration, safe to run again. Run after sets.sql, forage.sql, storage.sql, social.sql and residents.sql;
-- after a new run of exchange.sql, storage.sql, social.sql or residents.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * 1.99 EUR a month. In the Android app it is the Google Play subscription resident_plus, renewed by Google until the
--    resident cancels it. On the website it is pack 10 of the exchange, 30 days by card, never renewed by itself.
--  * While it runs: 5 000 more units in the storehouse, a colour for the name (chat, guestbook, map).
--  * Every paid month one decoration without income, not for sale, kept for ever.
--  * No Tide, no income, no votes. Nothing is taken away at the end, and there is no rent for the larger stock for
--    14 days. (The storehouse settles up to 7 days at once, so the space itself stays for 21 days.)
--  * n8n [79 PUBLIC] AquaTerra Plus: plus | plus_color | plus_claim go to aquaterra_plus(). For plus_claim n8n asks
--    Google (purchases.subscriptionsv2.get) and hands the answer to aquaterra_plus_settle(). Every hour the same
--    workflow asks again about the tokens of aquaterra_plus_due().
--  * Switch on: UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'plus_enabled';

INSERT INTO aquaterra_exchange_params (key, value, note) VALUES
  ('plus_enabled', 0, 'Resident+ on sale (1) or not (0)'),
  ('pack_10_tide', 0, 'Resident+: no TIDE comes with it'),
  ('pack_10_eur_cents', 199, 'Resident+: price of 30 days on the website, euro cents'),
  ('plus_units', 5000, 'Resident+: more units in the storehouse')
ON CONFLICT (key) DO NOTHING;
-- an order without Tide
ALTER TABLE aquaterra_tide_orders DROP CONSTRAINT IF EXISTS aquaterra_tide_orders_tide_check;
ALTER TABLE aquaterra_tide_orders ADD CONSTRAINT aquaterra_tide_orders_tide_check CHECK (tide > 0 OR (tide = 0 AND pack = 10));

INSERT INTO aquaterra_decor_items (key, price, bonus_pct, tier, sort, prize, resale) VALUES
  ('icelantern', 100, 0, 3, 28, true, false), ('rosearch', 100, 0, 3, 29, true, false), ('cherrytree', 100, 0, 3, 30, true, false)
ON CONFLICT (key) DO UPDATE SET bonus_pct = 0, tier = 3, sort = EXCLUDED.sort, prize = true, resale = false;

-- The decoration of a month. A month without one gives the next decoration of the calendar.
CREATE TABLE IF NOT EXISTS aquaterra_plus_decor (month int PRIMARY KEY CHECK (month BETWEEN 1 AND 12), item text NOT NULL REFERENCES aquaterra_decor_items (key));
INSERT INTO aquaterra_plus_decor (month, item) VALUES (1, 'icelantern'), (2, 'rosearch'), (3, 'cherrytree') ON CONFLICT (month) DO UPDATE SET item = EXCLUDED.item;

CREATE TABLE IF NOT EXISTS aquaterra_plus_subs (
  ref text PRIMARY KEY,          -- order:<order id> or play:<hash of the token>
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  token text,                    -- Google Play: needed to ask about renewals
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  auto boolean NOT NULL DEFAULT false,   -- renews by itself
  state text NOT NULL DEFAULT 'paid',
  order_id text,
  checked_at timestamptz NOT NULL DEFAULT now(),
  closed boolean NOT NULL DEFAULT false  -- over, Google is not asked any more
);
CREATE INDEX IF NOT EXISTS aquaterra_plus_subs_email ON aquaterra_plus_subs (email, ends_at DESC);
CREATE TABLE IF NOT EXISTS aquaterra_plus_gifts (
  ref text NOT NULL,
  period date NOT NULL,          -- first day of the paid month
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  item text,                     -- null: waits for the next new decoration
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (ref, period)
);
CREATE INDEX IF NOT EXISTS aquaterra_plus_gifts_email ON aquaterra_plus_gifts (email);
CREATE TABLE IF NOT EXISTS aquaterra_plus_colors (email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE, color text NOT NULL);

CREATE OR REPLACE FUNCTION aquaterra_plus_until(who text) RETURNS timestamptz LANGUAGE sql STABLE AS
$fn$ SELECT max(ends_at) FROM aquaterra_plus_subs WHERE email = who $fn$;
CREATE OR REPLACE FUNCTION aquaterra_plus_active(who text) RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE(aquaterra_plus_until(who) > now(), false) $fn$;
-- Extra space, 21 days longer than the subscription.
CREATE OR REPLACE FUNCTION aquaterra_plus_space(who text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT CASE WHEN aquaterra_plus_until(who) > now() - interval '21 days' THEN aquaterra_xp('plus_units') ELSE 0 END::numeric $fn$;
-- Colour of the name; null: the usual one.
CREATE OR REPLACE FUNCTION aquaterra_plus_color(who text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT NULLIF(COALESCE((SELECT color FROM aquaterra_plus_colors WHERE email = who), 'gold'), 'none') WHERE aquaterra_plus_active(who)
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_plus_open(who text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('plus_enabled') = 1
    AND NOT EXISTS (SELECT 1 FROM aquaterra_plus_subs WHERE email = who AND auto AND ends_at > now())
    AND COALESCE(aquaterra_plus_until(who), now()) < now() + interval '7 days'
$fn$;

-- One decoration for every paid month: the one of this month, else the next of the calendar this resident does not have.
-- Gifts that wait are filled first.
CREATE OR REPLACE FUNCTION aquaterra_plus_give(who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE g record; v_item text; n int := 0; m int := extract(month FROM now() AT TIME ZONE 'UTC')::int;
BEGIN
  FOR g IN SELECT ref, period FROM aquaterra_plus_gifts WHERE email = who AND item IS NULL ORDER BY period FOR UPDATE LOOP
    SELECT d.item INTO v_item FROM aquaterra_plus_decor d
      WHERE NOT EXISTS (SELECT 1 FROM aquaterra_plus_gifts x WHERE x.email = who AND x.item = d.item)
      ORDER BY (d.month - m + 12) % 12 LIMIT 1;
    EXIT WHEN v_item IS NULL;
    UPDATE aquaterra_plus_gifts SET item = v_item, at = now() WHERE ref = g.ref AND period = g.period;
    INSERT INTO aquaterra_decor_owned (email, item) VALUES (who, v_item);
    INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (who, 'gift', 'Resident+: ' || v_item);
    n := n + 1;
  END LOOP;
  RETURN n;
END $fn$;

-- Website: every credited order of pack 10 once, 30 days after what is already paid.
CREATE OR REPLACE FUNCTION aquaterra_plus_fix(who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE o record; v_from timestamptz; n int := 0;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_plus:' || who));
  FOR o IN SELECT id FROM aquaterra_tide_orders t WHERE account = who AND pack = 10 AND status = 'credited'
      AND NOT EXISTS (SELECT 1 FROM aquaterra_plus_subs s WHERE s.ref = 'order:' || t.id) ORDER BY id LOOP
    v_from := greatest(now(), COALESCE(aquaterra_plus_until(who), now()));
    INSERT INTO aquaterra_plus_subs (ref, email, starts_at, ends_at, closed) VALUES ('order:' || o.id, who, v_from, v_from + interval '30 days', true);
    INSERT INTO aquaterra_plus_gifts (ref, period, email) VALUES ('order:' || o.id, (v_from AT TIME ZONE 'UTC')::date, who) ON CONFLICT DO NOTHING;
    n := n + 1;
  END LOOP;
  PERFORM aquaterra_plus_give(who);
  RETURN n;
END $fn$;
CREATE OR REPLACE FUNCTION aquaterra_plus_on_paid() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM aquaterra_plus_fix(NEW.account);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'plus: %', SQLERRM;  -- never stops a payment; the next look at Resident+ gives what is missing
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_plus_order ON aquaterra_tide_orders;
CREATE TRIGGER aquaterra_plus_order AFTER UPDATE OF status ON aquaterra_tide_orders
  FOR EACH ROW WHEN (NEW.status = 'credited' AND OLD.status IS DISTINCT FROM 'credited' AND NEW.pack = 10) EXECUTE FUNCTION aquaterra_plus_on_paid();

CREATE OR REPLACE FUNCTION aquaterra_plus_json(who text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'enabled', aquaterra_xp('plus_enabled') = 1,
    'pack', 10, 'sku', 'resident_plus', 'eurCents', aquaterra_xp('pack_10_eur_cents'), 'units', aquaterra_xp('plus_units'),
    'active', aquaterra_plus_active(who),
    'until', aquaterra_plus_until(who),
    'auto', EXISTS (SELECT 1 FROM aquaterra_plus_subs WHERE email = who AND auto AND ends_at > now()),
    'open', who IS NULL OR aquaterra_plus_open(who),
    'color', aquaterra_plus_color(who),
    'got', COALESCE((SELECT jsonb_agg(item ORDER BY at) FROM aquaterra_plus_gifts WHERE email = who AND item IS NOT NULL), '[]'::jsonb),
    'months', (SELECT jsonb_agg(jsonb_build_object('month', month, 'item', item) ORDER BY (month - extract(month FROM now() AT TIME ZONE 'UTC')::int + 12) % 12) FROM aquaterra_plus_decor))
$fn$;

-- Public step, from the webhook.
CREATE OR REPLACE FUNCTION aquaterra_plus(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := req->>'action'; me text := aquaterra_session_email(req->>'session'); v_ref text; v_row aquaterra_plus_subs;
BEGIN
  IF act = 'plus' AND me IS NULL THEN RETURN jsonb_build_object('ok', true, 'status', 200, 'plus', aquaterra_plus_json(NULL)); END IF;
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF act = 'plus_color' THEN
    IF NOT aquaterra_plus_active(me) THEN RETURN jsonb_build_object('ok', false, 'error', 'forbidden', 'status', 403); END IF;
    IF COALESCE(req->>'color', '') NOT IN ('none', 'gold', 'rose', 'teal', 'blue', 'orange', 'lime', 'violet') THEN
      RETURN jsonb_build_object('ok', false, 'error', 'invalid', 'status', 400);
    END IF;
    INSERT INTO aquaterra_plus_colors (email, color) VALUES (me, req->>'color') ON CONFLICT (email) DO UPDATE SET color = EXCLUDED.color;
  ELSIF act = 'plus_claim' THEN
    IF length(COALESCE(req->>'token', '')) < 16 THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400); END IF;
    v_ref := 'play:' || encode(sha256(convert_to(req->>'token', 'UTF8')), 'hex');
    SELECT * INTO v_row FROM aquaterra_plus_subs WHERE ref = v_ref;
    IF v_row.ref IS NOT NULL AND v_row.email <> me THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 409); END IF;
    -- known, running and asked less than an hour ago: nothing new to learn
    IF v_row.ref IS NULL OR v_row.ends_at < now() OR v_row.checked_at < now() - interval '1 hour' THEN
      RETURN jsonb_build_object('ok', true, 'status', 202, 'next', 'plus_verify', 'token', req->>'token');
    END IF;
  ELSIF act <> 'plus' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid', 'status', 400);
  END IF;
  PERFORM aquaterra_plus_fix(me);
  RETURN jsonb_build_object('ok', true, 'status', 200, 'plus', aquaterra_plus_json(me));
END $fn$;

-- Internal step (n8n only). g = the answer of Google purchases.subscriptionsv2.get, or {} on error.
-- With a session: the claim of a resident. Without: the hourly look at a token that is already known.
-- ack = true: n8n acknowledges the purchase now, else Google refunds it after 3 days.
CREATE OR REPLACE FUNCTION aquaterra_plus_settle(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  me text := aquaterra_session_email(req->>'session'); g jsonb := COALESCE(req->'g', '{}'::jsonb);
  st text := replace(COALESCE(g->>'subscriptionState', ''), 'SUBSCRIPTION_STATE_', '');
  v_ref text := 'play:' || encode(sha256(convert_to(COALESCE(req->>'token', ''), 'UTF8')), 'hex');
  old aquaterra_plus_subs; li jsonb; v_ends timestamptz; v_auto boolean; v_ack boolean; v_from timestamptz;
BEGIN
  SELECT * INTO old FROM aquaterra_plus_subs WHERE ref = v_ref FOR UPDATE;
  IF COALESCE(req->>'session', '') <> '' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF old.ref IS NULL AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 404); END IF;
  IF old.ref IS NOT NULL AND me IS NOT NULL AND old.email <> me THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 409); END IF;
  me := COALESCE(old.email, me);
  IF st = '' THEN
    -- Google did not answer: later again. A token it has forgotten long after the end is closed.
    UPDATE aquaterra_plus_subs SET checked_at = now(), closed = ends_at < now() - interval '60 days' WHERE ref = v_ref;
    RETURN jsonb_build_object('ok', false, 'error', 'verify_unavailable', 'status', 503);
  END IF;
  IF st = 'PENDING' THEN RETURN jsonb_build_object('ok', false, 'error', 'pending', 'status', 202); END IF;
  SELECT l INTO li FROM jsonb_array_elements(COALESCE(g->'lineItems', '[]'::jsonb)) l WHERE l->>'productId' = 'resident_plus' LIMIT 1;
  v_ends := (li->>'expiryTime')::timestamptz;
  IF v_ends IS NULL OR st = 'PENDING_PURCHASE_CANCELED' THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 402); END IF;
  v_auto := st IN ('ACTIVE', 'IN_GRACE_PERIOD') AND COALESCE((li->'autoRenewingPlan'->>'autoRenewEnabled')::boolean, false);
  v_ack := COALESCE(g->>'acknowledgementState', '') = 'ACKNOWLEDGEMENT_STATE_PENDING' AND st IN ('ACTIVE', 'CANCELED', 'IN_GRACE_PERIOD');
  -- on hold and paused: not paid, so nothing runs now
  IF st IN ('ON_HOLD', 'PAUSED', 'EXPIRED') THEN v_ends := least(v_ends, now()); END IF;

  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_plus:' || me));
  INSERT INTO aquaterra_plus_subs (ref, email, token, starts_at, ends_at, auto, state, order_id, checked_at, closed)
  VALUES (v_ref, me, req->>'token', COALESCE((g->>'startTime')::timestamptz, now()), v_ends, v_auto, st, left(g->>'latestOrderId', 64), now(), st = 'EXPIRED')
  ON CONFLICT (ref) DO UPDATE SET ends_at = EXCLUDED.ends_at, auto = EXCLUDED.auto, state = EXCLUDED.state, order_id = EXCLUDED.order_id,
    checked_at = now(), closed = EXCLUDED.closed;
  -- a new paid month: the end is ahead, and the last paid month began at least 20 days before this one
  IF st IN ('ACTIVE', 'CANCELED') AND v_ends > now() THEN
    v_from := v_ends - interval '1 month';
    IF NOT EXISTS (SELECT 1 FROM aquaterra_plus_gifts WHERE ref = v_ref AND period > (v_from AT TIME ZONE 'UTC')::date - 20) THEN
      INSERT INTO aquaterra_plus_gifts (ref, period, email) VALUES (v_ref, (v_from AT TIME ZONE 'UTC')::date, me);
      IF old.ref IS NOT NULL THEN
        PERFORM aquaterra_notice(me, 'gift', 'Resident+: a new decoration is waiting for you. Open Decor and put it on your plot.');
      END IF;
    END IF;
  END IF;
  PERFORM aquaterra_plus_fix(me);
  RETURN jsonb_build_object('ok', true, 'status', 200, 'ack', v_ack, 'plus', aquaterra_plus_json(me));
END $fn$;

-- Tokens to ask Google about: over since the last look (hourly), running ones once a day.
CREATE OR REPLACE FUNCTION aquaterra_plus_due() RETURNS TABLE (token text) LANGUAGE sql STABLE AS $fn$
  SELECT s.token FROM aquaterra_plus_subs s WHERE s.token IS NOT NULL AND NOT s.closed
    AND s.checked_at < now() - CASE WHEN s.ends_at < now() THEN interval '50 minutes' ELSE interval '1 day' END
  ORDER BY s.checked_at LIMIT 40
$fn$;

-- ------------------------------------------------------------------ hooks
-- Only these lines of the live functions change; each must be found exactly the given number of times.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_storage_space(text)', 1, '(aquaterra_storage_param(''storage_free'')', '(aquaterra_storage_param(''storage_free'') + aquaterra_plus_space(who)', 'aquaterra_plus_space'),
    (2, 'aquaterra_x_credit(bigint,text)', 1, 'INSERT INTO aquaterra_wallets (account) VALUES (o.account) ON CONFLICT DO NOTHING;',
      'INSERT INTO aquaterra_wallets (account) VALUES (o.account) ON CONFLICT DO NOTHING;' || chr(10)
      || '  IF o.tide = 0 THEN  -- Resident+: server/plus/plus.sql' || chr(10)
      || '    UPDATE aquaterra_tide_orders SET status = ''credited'', credited_at = now(), tx_hash = COALESCE(tx, tx_hash) WHERE id = o.id;' || chr(10)
      || '    RETURN true;' || chr(10) || '  END IF;', 'IF o.tide = 0'),
    (4, 'aquaterra_exchange(jsonb)', 2, 'IF v_pack NOT BETWEEN 1 AND 9 THEN RAISE EXCEPTION ''pack''; END IF;',
      'IF v_pack NOT BETWEEN 1 AND 10 OR (v_pack = 10 AND act <> ''buy_card'') THEN RAISE EXCEPTION ''pack''; END IF;' || chr(10)
      || '      IF v_pack = 10 AND NOT aquaterra_plus_open(me) THEN RAISE EXCEPTION ''plus_closed''; END IF;', 'aquaterra_plus_open'),
    (5, 'aquaterra_exchange(jsonb)', 1, '''description'', CASE WHEN', '''description'', CASE WHEN o.pack = 10 THEN ''Resident+ in AquaTerra World, 30 days'' WHEN', 'Resident+ in AquaTerra'),
    (6, 'aquaterra_social_room(text,text)', 1, '''name'', aquaterra_name(c.email),', '''name'', aquaterra_name(c.email), ''color'', aquaterra_plus_color(c.email),', 'aquaterra_plus_color'),
    (7, 'aquaterra_social_view(text,text)', 1, '''visitor'', aquaterra_name(g.visitor),', '''visitor'', aquaterra_name(g.visitor), ''color'', aquaterra_plus_color(g.visitor),', 'aquaterra_plus_color'),
    (8, 'aquaterra_residents(jsonb)', 1, '''hue'', r.avatar_hue,', '''hue'', r.avatar_hue, ''color'', aquaterra_plus_color(r.email),', 'aquaterra_plus_color')
  ) AS x(i, fn, times, a, b, done) ORDER BY i LOOP
    IF to_regprocedure(r.fn) IS NULL THEN RAISE EXCEPTION 'plus: % is missing', r.fn; END IF;
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> r.times THEN RAISE EXCEPTION 'plus: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
