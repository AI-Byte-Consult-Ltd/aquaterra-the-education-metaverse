-- AquaTerra 1.7.8: the founder sets and the steles on the First Light plaza (approved by Alexander, 2026-12-23).
-- One-off migration, safe to run again. Run after founders.sql, packs.sql and lanterns.sql; after a new run of
-- funnel.sql, play.sql, packs.sql, founders.sql or lanterns.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  1 Friend of the World  4.99 EUR  pack 7, Play founder_friend:    name on the Roman column, plate at home, memorial ribbon
--  2 Founding Citizen    14.99 EUR  pack 5, Play founding_citizen:  number 1..100, Egyptian obelisk, rare lantern, all of 1
--  3 Keeper of the Light 49.99 EUR  pack 8, Play light_keeper:      white obelisk, named lantern, golden frame, all of 1 and 2
--  * Only beauty: no income, no votes, no bonus. One of each per resident; a higher set closes the lower ones.
--  * Sets 2 and 3 carry a number, so both close when the 100 numbers are gone.
--  * aquaterra_sets_fix(account) gives what was paid, once per purchase. The triggers never stop a payment;
--    the next look at the founders gives what is missing.
--  * The arch of the first friends 9.99 EUR, pack 9, Play friends_arch: the name on the arch, seen by everyone.
--    It stands beside the three sets: any resident may have it with or without a set (Alexander, 2026-12-23).
--    The owner may take the name off and put it back (action arch_sign).
--  * Switch on (after the site and the Play products are ready):
--      UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'sets_enabled';

INSERT INTO aquaterra_exchange_params (key, value, note) VALUES
  ('sets_enabled', 0, 'Founder sets on sale (1) or not (0)'),
  ('pack_7_tide', 300, 'Friend of the World: TIDE that come with it'),
  ('pack_7_eur_cents', 499, 'Friend of the World: price, euro cents'),
  ('pack_7_usdt_micro', 5500000, 'Friend of the World: price, millionths of USDT'),
  ('pack_8_tide', 3000, 'Keeper of the Light: TIDE that come with it'),
  ('pack_8_eur_cents', 4999, 'Keeper of the Light: price, euro cents'),
  ('pack_8_usdt_micro', 55000000, 'Keeper of the Light: price, millionths of USDT'),
  ('pack_9_tide', 1000, 'Arch of the First Friends: TIDE that come with it'),
  ('pack_9_eur_cents', 999, 'Arch of the First Friends: price, euro cents'),
  ('pack_9_usdt_micro', 11000000, 'Arch of the First Friends: price, millionths of USDT')
ON CONFLICT (key) DO NOTHING;
-- the seat was 9.99 EUR and nobody had bought one
UPDATE aquaterra_exchange_params SET value = 1499 WHERE key = 'pack_5_eur_cents' AND value = 999;
UPDATE aquaterra_exchange_params SET value = 16500000 WHERE key = 'pack_5_usdt_micro' AND value = 11000000;

INSERT INTO aquaterra_store_packs (sku, tide, label, sort, active, store, starter) VALUES
  ('founder_friend', 300, 'Friend of the World', 50, true, 'play', false),
  ('founding_citizen', 3000, 'Founding Citizen', 51, true, 'play', false),
  ('light_keeper', 3000, 'Keeper of the Light', 52, true, 'play', false),
  ('friends_arch', 1000, 'Arch of the First Friends', 53, true, 'play', false)
ON CONFLICT (sku) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_founder_sets (
  ref text PRIMARY KEY,         -- play:<purchase id> or order:<order id>
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  tier int NOT NULL CHECK (tier BETWEEN 1 AND 3),
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_founder_sets_email ON aquaterra_founder_sets (email);

CREATE TABLE IF NOT EXISTS aquaterra_first_friends (
  email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  invited_at timestamptz NOT NULL DEFAULT now(),  -- when it was bought
  agreed_at timestamptz                           -- null: the owner took the name off
);

CREATE OR REPLACE FUNCTION aquaterra_set_tier_of_sku(s text) RETURNS int LANGUAGE sql IMMUTABLE AS
$fn$ SELECT CASE s WHEN 'founder_friend' THEN 1 WHEN 'founding_citizen' THEN 2 WHEN 'light_keeper' THEN 3 WHEN 'friends_arch' THEN 4 END $fn$;
CREATE OR REPLACE FUNCTION aquaterra_set_tier_of_pack(p int) RETURNS int LANGUAGE sql IMMUTABLE AS
$fn$ SELECT CASE p WHEN 7 THEN 1 WHEN 5 THEN 2 WHEN 8 THEN 3 WHEN 9 THEN 4 END $fn$;
-- 0: no set
CREATE OR REPLACE FUNCTION aquaterra_set_tier(who text) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT max(tier) FROM aquaterra_founder_sets WHERE email = who), 0) $fn$;

-- Tier 4 is the arch: it is not a step of the three sets.
CREATE OR REPLACE FUNCTION aquaterra_set_owned(who text, t int) RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT CASE WHEN t = 4 THEN EXISTS (SELECT 1 FROM aquaterra_first_friends WHERE email = who) ELSE aquaterra_set_tier(who) >= t END $fn$;

-- Numbers given plus numbers held by orders that may still be paid.
CREATE OR REPLACE FUNCTION aquaterra_founders_held() RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT (SELECT count(*) FROM aquaterra_founding_citizens WHERE n IS NOT NULL)
       + (SELECT count(DISTINCT account) FROM aquaterra_tide_orders o WHERE o.pack IN (5, 8) AND o.status = 'pending'
            AND ((o.method <> 'card' AND o.expires_at > now()) OR (o.method = 'card' AND o.created_at > now() - interval '1 hour'))
            AND NOT EXISTS (SELECT 1 FROM aquaterra_founding_citizens f WHERE f.email = o.account))
$fn$;

-- May this resident order this set now?
CREATE OR REPLACE FUNCTION aquaterra_set_open(acct text, t int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('sets_enabled') = 1 AND NOT aquaterra_set_owned(acct, t)
    AND NOT EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND aquaterra_set_tier_of_pack(pack) = t
                    AND status = 'pending' AND method <> 'card' AND expires_at > now())
    AND (t IN (1, 4) OR EXISTS (SELECT 1 FROM aquaterra_founding_citizens WHERE email = acct AND n IS NOT NULL)
         OR aquaterra_founders_held() < aquaterra_xp('founders_seats')
         OR EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack IN (5, 8) AND status = 'pending'
                    AND method = 'card' AND created_at > now() - interval '1 hour'))
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_founder_open(acct text) RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT aquaterra_set_open(acct, 2) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_sets_fix(who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN
    SELECT 'play:' || id AS ref, aquaterra_set_tier_of_sku(sku) AS tier, NULL::bigint AS oid FROM aquaterra_store_purchases
      WHERE account = who AND status <> 'rejected' AND aquaterra_set_tier_of_sku(sku) IS NOT NULL
    UNION ALL
    SELECT 'order:' || id, aquaterra_set_tier_of_pack(pack), id FROM aquaterra_tide_orders
      WHERE account = who AND status = 'credited' AND aquaterra_set_tier_of_pack(pack) IS NOT NULL
  LOOP
    IF r.tier = 4 THEN
      INSERT INTO aquaterra_first_friends (email, agreed_at) VALUES (who, now()) ON CONFLICT DO NOTHING;
      CONTINUE;
    END IF;
    INSERT INTO aquaterra_founder_sets (ref, email, tier) VALUES (r.ref, who, r.tier) ON CONFLICT DO NOTHING;
    CONTINUE WHEN NOT FOUND;
    n := n + 1;
    IF r.tier >= 2 THEN
      -- the lowest free number, in the order the payments arrive
      PERFORM pg_advisory_xact_lock(hashtext('aquaterra_founding_citizens'));
      INSERT INTO aquaterra_founding_citizens (email, n, order_id)
      SELECT who, (SELECT min(s) FROM generate_series(1, aquaterra_xp('founders_seats')::int) s
                   WHERE NOT EXISTS (SELECT 1 FROM aquaterra_founding_citizens f WHERE f.n = s)), r.oid
      ON CONFLICT (email) DO NOTHING;
    END IF;
  END LOOP;
  RETURN n;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_sets_on_paid() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM aquaterra_sets_fix(NEW.account);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'sets: %', SQLERRM;  -- never stops a payment
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_founders_credit ON aquaterra_tide_orders;  -- the old seat trigger of founders.sql
DROP TRIGGER IF EXISTS aquaterra_sets_store ON aquaterra_store_purchases;
CREATE TRIGGER aquaterra_sets_store AFTER INSERT ON aquaterra_store_purchases
  FOR EACH ROW WHEN (NEW.sku IN ('founder_friend', 'founding_citizen', 'light_keeper', 'friends_arch')) EXECUTE FUNCTION aquaterra_sets_on_paid();
DROP TRIGGER IF EXISTS aquaterra_sets_order ON aquaterra_tide_orders;
CREATE TRIGGER aquaterra_sets_order AFTER UPDATE OF status ON aquaterra_tide_orders
  FOR EACH ROW WHEN (NEW.status = 'credited' AND OLD.status IS DISTINCT FROM 'credited' AND NEW.pack IN (5, 7, 8, 9))
  EXECUTE FUNCTION aquaterra_sets_on_paid();

-- ------------------------------------------------------------------ what the page and the plaza show

CREATE OR REPLACE FUNCTION aquaterra_set_json(acct text, t int, p int) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('tier', t, 'pack', p, 'tide', aquaterra_xp('pack_' || p || '_tide'),
    'eurCents', aquaterra_xp('pack_' || p || '_eur_cents'), 'usdtMicro', aquaterra_xp('pack_' || p || '_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_' || p || '_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'open', aquaterra_xp('sets_enabled') = 1 AND (acct IS NULL OR aquaterra_set_open(acct, t)))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_founders_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'enabled', aquaterra_xp('sets_enabled') = 1,
    'pack', 5, 'tide', aquaterra_xp('pack_5_tide'), 'eurCents', aquaterra_xp('pack_5_eur_cents'),
    'usdtMicro', aquaterra_xp('pack_5_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_5_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'seats', aquaterra_xp('founders_seats'),
    'taken', (SELECT count(*) FROM aquaterra_founding_citizens WHERE n IS NOT NULL),
    'left', greatest(0, aquaterra_xp('founders_seats') - aquaterra_founders_held()),
    'open', acct IS NULL OR aquaterra_founder_open(acct),
    'mine', (SELECT n FROM aquaterra_founding_citizens WHERE email = acct),
    -- 1.7.8 and later
    'tier', aquaterra_set_tier(acct),
    'arch', (SELECT CASE WHEN agreed_at IS NULL THEN 'hidden' ELSE 'agreed' END FROM aquaterra_first_friends WHERE email = acct),
    'archSet', (SELECT aquaterra_set_json(acct, 4, 9)),
    'sets', (SELECT jsonb_agg(aquaterra_set_json(acct, s.t, s.p) ORDER BY s.t)
      FROM (VALUES (1, 7), (2, 5), (3, 8)) AS s(t, p)))
$fn$;

-- Actions founders (public) and arch_sign (value 1: carve my name on the arch, 0: take it off). Names as residents
-- show them, never emails.
CREATE OR REPLACE FUNCTION aquaterra_founders(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text := aquaterra_session_email(req->>'session');
BEGIN
  IF req->>'action' = 'arch_sign' THEN
    IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
    UPDATE aquaterra_first_friends SET agreed_at = CASE WHEN (req->>'value')::int = 1 THEN COALESCE(agreed_at, now()) END WHERE email = me;
    IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'forbidden', 'status', 403); END IF;
  END IF;
  IF me IS NOT NULL THEN PERFORM aquaterra_sets_fix(me); END IF;
  RETURN jsonb_build_object('ok', true, 'status', 200,
    'founders', aquaterra_founders_json(me),
    'list', COALESCE((SELECT jsonb_agg(jsonb_build_object('n', f.n, 'name', aquaterra_name(f.email), 'handle', p.handle, 'at', f.at) ORDER BY f.n)
             FROM aquaterra_founding_citizens f LEFT JOIN aquaterra_players p ON p.email = f.email WHERE f.n IS NOT NULL), '[]'::jsonb),
    -- everyone with a set, in the order they joined: the steles are read from here
    'people', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', COALESCE(p.display_name, 'Citizen'), 'handle', p.handle, 'tier', q.tier, 'n', f.n) ORDER BY q.at)
             FROM (SELECT email, max(tier) AS tier, min(at) AS at FROM aquaterra_founder_sets GROUP BY email) q
             JOIN aquaterra_players p ON p.email = q.email LEFT JOIN aquaterra_founding_citizens f ON f.email = q.email), '[]'::jsonb),
    'friends', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', COALESCE(p.display_name, 'Citizen'), 'handle', p.handle) ORDER BY a.agreed_at)
             FROM aquaterra_first_friends a JOIN aquaterra_players p ON p.email = a.email WHERE a.agreed_at IS NOT NULL), '[]'::jsonb));
END $fn$;

-- Plots that carry a founder plate and lantern: [plot, set, name].
CREATE OR REPLACE FUNCTION aquaterra_founder_plots() RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(jsonb_agg(jsonb_build_array(o.plot_id, q.tier, COALESCE(p.display_name, 'Citizen')) ORDER BY o.plot_id), '[]'::jsonb)
  FROM (SELECT email, max(tier) AS tier FROM aquaterra_founder_sets GROUP BY email) q
  JOIN aquaterra_players p ON p.email = q.email JOIN aquaterra_plot_owners o ON o.owner = q.email
$fn$;

-- ------------------------------------------------------------------ hooks

-- Only these lines of the live functions change; each must be found exactly the given number of times.
-- A database that already has the hooks without the arch (2026-12-23, first run) is brought to the lines below.
DO $do$
DECLARE def text; def2 text; f text;
BEGIN
  FOREACH f IN ARRAY ARRAY['aquaterra_exchange(jsonb)', 'aquaterra_play(jsonb)', 'aquaterra_play_settle(jsonb)'] LOOP
    CONTINUE WHEN to_regprocedure(f) IS NULL;
    def := pg_get_functiondef(f::regprocedure);
    def2 := replace(replace(def, 'v_pack NOT BETWEEN 1 AND 8 THEN', 'v_pack NOT BETWEEN 1 AND 9 THEN'), 'v_pack IN (7, 8) AND', 'v_pack IN (7, 8, 9) AND');
    def2 := replace(def2, 'aquaterra_set_tier(me) >= aquaterra_set_tier_of_sku(pk.sku)', 'aquaterra_set_owned(me, aquaterra_set_tier_of_sku(pk.sku))');
    def2 := replace(def2, '''description'', CASE WHEN o.pack = 7 THEN', '''description'', CASE WHEN o.pack = 9 THEN ''Name on the Arch of the First Friends in AquaTerra World (with '' || o.tide || '' TIDE)'' WHEN o.pack = 7 THEN');
    IF def2 <> def THEN EXECUTE def2; END IF;
  END LOOP;
END $do$;

DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_exchange(jsonb)', 2, 'IF v_pack NOT BETWEEN 1 AND 6 THEN RAISE EXCEPTION ''pack''; END IF;',
      'IF v_pack NOT BETWEEN 1 AND 9 THEN RAISE EXCEPTION ''pack''; END IF;' || chr(10)
      || '      IF v_pack IN (7, 8, 9) AND NOT aquaterra_set_open(me, aquaterra_set_tier_of_pack(v_pack)) THEN RAISE EXCEPTION ''founder_closed''; END IF;', 'aquaterra_set_open'),
    (2, 'aquaterra_exchange(jsonb)', 1, '''description'', CASE WHEN o.pack = 5',
      '''description'', CASE WHEN o.pack = 9 THEN ''Name on the Arch of the First Friends in AquaTerra World (with '' || o.tide || '' TIDE)'' WHEN o.pack = 7 THEN ''Friend of the World set in AquaTerra World (with '' || o.tide || '' TIDE)'' WHEN o.pack = 8 THEN ''Keeper of the Light set in AquaTerra World (with '' || o.tide || '' TIDE)'' WHEN o.pack = 5', 'Keeper of the Light set'),
    -- Google Play: list them to apps that can show them (v >= 178)
    (3, 'aquaterra_play(jsonb)', 1, 'FROM aquaterra_store_packs WHERE active AND coalesce(store, ''play'') = ''play''' || chr(10),
      'FROM aquaterra_store_packs WHERE active AND coalesce(store, ''play'') = ''play''' || chr(10)
      || '                           AND (aquaterra_set_tier_of_sku(sku) IS NULL OR (coalesce((req->>''v'')::int, 0) >= 178 AND aquaterra_xp(''sets_enabled'') = 1'
      || ' AND (me IS NULL OR aquaterra_set_open(me, aquaterra_set_tier_of_sku(sku)))))' || chr(10), 'aquaterra_set_tier_of_sku(sku) IS NULL'),
    -- one of each; a purchase that was already paid is credited even if the last number went a minute before
    (4, 'aquaterra_play(jsonb)', 1, 'IF (pk.starter AND NOT aquaterra_starter_open(me)) OR',
      'IF aquaterra_set_owned(me, aquaterra_set_tier_of_sku(pk.sku)) OR (pk.starter AND NOT aquaterra_starter_open(me)) OR', 'aquaterra_set_owned(me'),
    (5, 'aquaterra_play_settle(jsonb)', 1, 'IF (pk.starter AND NOT aquaterra_starter_open(me)) OR',
      'IF aquaterra_set_owned(me, aquaterra_set_tier_of_sku(pk.sku)) OR (pk.starter AND NOT aquaterra_starter_open(me)) OR', 'aquaterra_set_owned(me'),
    (6, 'aquaterra_lanterns(jsonb)', 1, 'RETURN jsonb_build_object(''ok'', true, ''status'', 200, ''now''',
      'RETURN jsonb_build_object(''ok'', true, ''status'', 200, ''founders'', aquaterra_founder_plots(), ''now''', 'aquaterra_founder_plots')
  ) AS x(i, fn, times, a, b, done) ORDER BY i LOOP
    IF to_regprocedure(r.fn) IS NULL THEN RAISE EXCEPTION 'sets: % is missing', r.fn; END IF;
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> r.times THEN RAISE EXCEPTION 'sets: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
