-- AquaTerra 1.7.3: packs that carry things, not only Tide (approved by Alexander, 2026-12-22).
-- One-off migration, safe to run again. Run after build.sql, decor.sql, winter.sql, landdrive.sql, funnel.sql,
-- founders.sql, play.sql and starter.sql. After a new run of build.sql, funnel.sql or play.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Starter Pack (Play product tide_starter, website pack 4): 2,500 Tide and now a home. The home is a voucher: the
--    next cottage of this resident costs nothing, permit included, also in place of the starter home of the map.
--  * Winter Pack (Play product winter_pack, website pack 6): a little Tide, a frosted fir and a garland arch. One per
--    resident, on sale while the winter holidays are on (server/winter/winter.sql). Its decor is never sold for Tide.
--    The snowman is a prize of New Year Land and is not in any pack.
--  * Things are given by aquaterra_packs_fix(account): every credited purchase once (primary key). A trigger calls it
--    with the payment; if it ever fails the payment stands, and the next look at the packs gives what is missing.
--  * A free home is worth 0 to the Reserve: selling it back pays nothing and pulling it down gives no materials.
--  * Switch: UPDATE aquaterra_exchange_params SET value = 0 WHERE key = 'winter_pack_enabled';

INSERT INTO aquaterra_exchange_params (key, value, note) VALUES
  ('pack_6_tide', 300, 'Winter Pack: TIDE that come with it'),
  ('pack_6_eur_cents', 99, 'Winter Pack: price, euro cents'),
  ('pack_6_usdt_micro', 1090000, 'Winter Pack: price, millionths of USDT'),
  ('winter_pack_enabled', 0, 'Winter Pack on sale (1) or not (0)')
ON CONFLICT (key) DO NOTHING;

INSERT INTO aquaterra_store_packs (sku, tide, label, sort, active, store, starter)
VALUES ('winter_pack', 300, 'Winter Pack', 0, true, 'play', false)
ON CONFLICT (sku) DO NOTHING;

INSERT INTO aquaterra_decor_items (key, price, bonus_pct, tier, sort, prize) VALUES
  ('frostfir', 250, 10, 2, 24, true),
  ('garlandarch', 80, 6, 2, 25, true)
ON CONFLICT (key) DO UPDATE SET price = EXCLUDED.price, bonus_pct = EXCLUDED.bonus_pct, tier = EXCLUDED.tier, sort = EXCLUDED.sort, prize = true;

-- Things already given: ref is play:<purchase id> or order:<order id>.
CREATE TABLE IF NOT EXISTS aquaterra_packs_given (
  ref text PRIMARY KEY,
  email text NOT NULL,
  pack text NOT NULL CHECK (pack IN ('starter', 'winter')),
  at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS aquaterra_home_vouchers (
  ref text PRIMARY KEY REFERENCES aquaterra_packs_given (ref),
  email text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  plot_id int,
  used_at timestamptz
);
CREATE INDEX IF NOT EXISTS aquaterra_home_vouchers_email ON aquaterra_home_vouchers (email) WHERE used_at IS NULL;

-- Starter Packs bought before this file did not promise a home.
CREATE TABLE IF NOT EXISTS aquaterra_packs_since (one boolean PRIMARY KEY DEFAULT true CHECK (one), at timestamptz NOT NULL DEFAULT now());
INSERT INTO aquaterra_packs_since DEFAULT VALUES ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_packs_fix(who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN
    SELECT 'play:' || sp.id AS ref, CASE WHEN pk.starter THEN 'starter' ELSE 'winter' END AS pack
      FROM aquaterra_store_purchases sp JOIN aquaterra_store_packs pk ON pk.sku = sp.sku, aquaterra_packs_since s
      WHERE sp.account = who AND sp.status <> 'rejected' AND (pk.starter OR pk.sku = 'winter_pack') AND sp.created_at >= s.at
    UNION ALL
    SELECT 'order:' || o.id, CASE WHEN o.pack = 4 THEN 'starter' ELSE 'winter' END
      FROM aquaterra_tide_orders o, aquaterra_packs_since s
      WHERE o.account = who AND o.status = 'credited' AND o.pack IN (4, 6) AND o.created_at >= s.at
  LOOP
    -- the primary key lets only one of two calls through
    INSERT INTO aquaterra_packs_given (ref, email, pack) VALUES (r.ref, who, r.pack) ON CONFLICT DO NOTHING;
    CONTINUE WHEN NOT FOUND;
    IF r.pack = 'starter' THEN
      INSERT INTO aquaterra_home_vouchers (ref, email) VALUES (r.ref, who);
    ELSE
      INSERT INTO aquaterra_decor_owned (email, item) VALUES (who, 'frostfir'), (who, 'garlandarch');
      INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (who, 'gift', 'Winter Pack: frosted fir and garland arch');
    END IF;
    n := n + 1;
  END LOOP;
  RETURN n;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_packs_on_paid() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM aquaterra_packs_fix(NEW.account);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'packs: %', SQLERRM;  -- never stops a payment; the next look at the packs gives the things
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_packs_store ON aquaterra_store_purchases;
CREATE TRIGGER aquaterra_packs_store AFTER INSERT ON aquaterra_store_purchases
  FOR EACH ROW WHEN (NEW.sku IN ('tide_starter', 'winter_pack')) EXECUTE FUNCTION aquaterra_packs_on_paid();
DROP TRIGGER IF EXISTS aquaterra_packs_order ON aquaterra_tide_orders;
CREATE TRIGGER aquaterra_packs_order AFTER UPDATE OF status ON aquaterra_tide_orders
  FOR EACH ROW WHEN (NEW.status = 'credited' AND OLD.status IS DISTINCT FROM 'credited' AND NEW.pack IN (4, 6))
  EXECUTE FUNCTION aquaterra_packs_on_paid();

-- ------------------------------------------------------------------ the Winter Pack

CREATE OR REPLACE FUNCTION aquaterra_winter_pack_bought(acct text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack = 6
      AND (status = 'credited' OR (status = 'pending' AND method <> 'card' AND expires_at > now())))
    OR EXISTS (SELECT 1 FROM aquaterra_store_purchases WHERE account = acct AND sku = 'winter_pack' AND status <> 'rejected')
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_winter_pack_on() RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT aquaterra_xp('winter_pack_enabled') = 1 AND aquaterra_winter_on() $fn$;

-- For the website (n8n [68] adds it to the offers answer as winter).
CREATE OR REPLACE FUNCTION aquaterra_winter_pack_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN aquaterra_winter_pack_on() THEN jsonb_build_object(
    'pack', 6, 'tide', aquaterra_xp('pack_6_tide'), 'eurCents', aquaterra_xp('pack_6_eur_cents'),
    'usdtMicro', aquaterra_xp('pack_6_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_6_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'endsAt', (SELECT ends_at FROM aquaterra_winter),
    'open', acct IS NULL OR NOT aquaterra_winter_pack_bought(acct)) END
$fn$;

-- ------------------------------------------------------------------ the home of the Starter Pack

CREATE OR REPLACE FUNCTION aquaterra_home_ready(who text) RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT EXISTS (SELECT 1 FROM aquaterra_home_vouchers WHERE email = who AND used_at IS NULL) $fn$;

-- Uses one voucher for this plot. False when there is none.
CREATE OR REPLACE FUNCTION aquaterra_home_use(who text, pid int) RETURNS boolean LANGUAGE plpgsql AS $fn$
BEGIN
  UPDATE aquaterra_home_vouchers SET used_at = now(), plot_id = pid
  WHERE ref = (SELECT ref FROM aquaterra_home_vouchers WHERE email = who AND used_at IS NULL ORDER BY at LIMIT 1 FOR UPDATE);
  RETURN FOUND;
END $fn$;

-- ------------------------------------------------------------------ hooks

-- Only these lines of the live functions change; each must be found exactly the given number of times.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    -- a voucher pays for the cottage and its permit
    (1, 'aquaterra_build(jsonb)', 1, 'v_fee := round(v_cost * aquaterra_build_param(''permit_pct'') / 100.0);',
      'v_fee := round(v_cost * aquaterra_build_param(''permit_pct'') / 100.0);' || chr(10)
      || '        -- the home of the Starter Pack: server/packs/packs.sql' || chr(10)
      || '        IF act = ''build'' AND v_kind = ''cottage'' AND aquaterra_home_use(me, pid) THEN v_cost := 0; v_fee := 0; END IF;', 'aquaterra_home_use'),
    -- and clears the starter home of the map for it (never a building of a resident)
    (2, 'aquaterra_build(jsonb)', 1, 'v_fee := aquaterra_build_param(''demolish_cost'');',
      'v_fee := CASE WHEN act = ''build'' AND req->>''kind'' = ''cottage'' AND b.plot_id IS NULL AND aquaterra_home_ready(me) THEN 0 ELSE aquaterra_build_param(''demolish_cost'') END;', 'aquaterra_home_ready(me) THEN 0'),
    (3, 'aquaterra_build(jsonb)', 1, '''free'', greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)),',
      '''freeHome'', aquaterra_home_ready(me),' || chr(10)
      || '        ''free'', greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)),', '''freeHome'''),
    -- website orders: pack 6 while it is on sale, once per resident (card and crypto)
    (4, 'aquaterra_exchange(jsonb)', 2, 'IF v_pack NOT BETWEEN 1 AND 5 THEN RAISE EXCEPTION ''pack''; END IF;',
      'IF v_pack NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION ''pack''; END IF;' || chr(10)
      || '      IF v_pack = 6 AND NOT aquaterra_winter_pack_on() THEN RAISE EXCEPTION ''pack''; END IF;' || chr(10)
      || '      IF v_pack = 6 AND aquaterra_winter_pack_bought(me) THEN RAISE EXCEPTION ''starter_used''; END IF;', 'aquaterra_winter_pack_on'),
    -- Google Play: list it to apps that can show it (v >= 173)
    (5, 'aquaterra_play(jsonb)', 1, 'FROM aquaterra_store_packs WHERE active AND coalesce(store, ''play'') = ''play''' || chr(10),
      'FROM aquaterra_store_packs WHERE active AND coalesce(store, ''play'') = ''play''' || chr(10)
      || '                           AND (sku <> ''winter_pack'' OR (aquaterra_winter_pack_on() AND coalesce((req->>''v'')::int, 0) >= 173'
      || ' AND (me IS NULL OR NOT aquaterra_winter_pack_bought(me))))' || chr(10), 'aquaterra_winter_pack_on'),
    -- one per resident; a purchase paid in the last minute of the holidays is still credited
    (6, 'aquaterra_play(jsonb)', 1, 'IF pk.starter AND NOT aquaterra_starter_open(me) THEN',
      'IF (pk.starter AND NOT aquaterra_starter_open(me)) OR (pk.sku = ''winter_pack'' AND aquaterra_winter_pack_bought(me)) THEN', 'pk.sku = ''winter_pack'''),
    (7, 'aquaterra_play_settle(jsonb)', 1, 'IF pk.starter AND NOT aquaterra_starter_open(me) THEN',
      'IF (pk.starter AND NOT aquaterra_starter_open(me)) OR (pk.sku = ''winter_pack'' AND aquaterra_winter_pack_bought(me)) THEN', 'pk.sku = ''winter_pack''')
  ) AS x(i, fn, times, a, b, done) ORDER BY i LOOP
    IF to_regprocedure(r.fn) IS NULL THEN RAISE EXCEPTION 'packs: % is missing', r.fn; END IF;
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> r.times THEN RAISE EXCEPTION 'packs: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
