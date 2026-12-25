-- AquaTerra: Expo Park and its ten monuments, one of each in the whole world (Alexander, 2026-12-25).
-- One-off migration, safe to run again. Run after sets.sql and plus.sql; after a new run of funnel.sql, play.sql,
-- packs.sql, founders.sql, sets.sql or plus.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Every monument has its own design and one owner, whose name stands on its plate. Sold once, never again.
--    Packs 11..20 on the site (card or crypto), products mon_* in Google Play (apps from 1.9.2, v >= 192).
--  * They stand in Expo Park, on water plots 47..49-28..30, all owned by VoyageR.
--  * Only beauty: no income, no votes.
--  * The Friend, Keeper and arch sets are one of a kind too: set_single_<tier> = 1 closes a set for everyone once
--    somebody has it. Tier 2 (Founding Citizen) keeps its 100 seats while its switch is 0.
--  * While somebody pays, the thing is held: a card checkout for 1 hour, a crypto order until it expires, Google Play
--    for 15 minutes (action founders with a sku). Nobody else can order it meanwhile.
--  * A payment that arrives after the thing went to someone else is kept in aquaterra_monument_late, and the founder
--    gets a notice to send the money back. In Google Play such a purchase is refused before it is consumed, and
--    Google returns the money by itself.

CREATE TABLE IF NOT EXISTS aquaterra_monuments (
  id text PRIMARY KEY,
  pack int NOT NULL UNIQUE,
  sku text NOT NULL UNIQUE,
  label text NOT NULL,
  owner text,          -- email; the account deletion swaps in the anonymous id
  ref text UNIQUE,     -- play:<purchase id> or order:<order id>
  sold_at timestamptz
);
CREATE TABLE IF NOT EXISTS aquaterra_one_holds (   -- somebody is paying in Google Play right now
  sku text PRIMARY KEY,
  email text NOT NULL,
  until timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS aquaterra_monument_late (
  ref text PRIMARY KEY,
  sku text NOT NULL,
  email text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  refunded_at timestamptz
);

INSERT INTO aquaterra_monuments (id, pack, sku, label) VALUES
  ('stones', 11, 'mon_stones', 'Circle of Dawn Stones'),
  ('guardians', 12, 'mon_guardians', 'Guardians of the Isle'),
  ('leaning', 13, 'mon_leaning', 'Leaning Bell Tower'),
  ('steps', 14, 'mon_steps', 'Temple of the Sun Steps'),
  ('arena', 15, 'mon_arena', 'Great Arena'),
  ('beacon', 16, 'mon_beacon', 'Vermilion Beacon'),
  ('lace', 17, 'mon_lace', 'Iron Lace Tower'),
  ('lighthouse', 18, 'mon_lighthouse', 'Lighthouse of the Ancients'),
  ('pyramid', 19, 'mon_pyramid', 'Great Pyramid'),
  ('spire', 20, 'mon_spire', 'Desert Star Spire')
ON CONFLICT (id) DO NOTHING;

INSERT INTO aquaterra_exchange_params (key, value, note)
SELECT 'pack_' || p || '_' || k, CASE k WHEN 'tide' THEN tide WHEN 'eur_cents' THEN eur ELSE usdt END, 'Expo Park: ' || m.label || ', ' || k
FROM (VALUES (11, 400, 449, 4950000), (12, 500, 499, 5500000), (13, 600, 599, 6600000), (14, 700, 699, 7700000), (15, 800, 799, 8800000),
             (16, 1000, 999, 11000000), (17, 1300, 1299, 14300000), (18, 1500, 1499, 16500000), (19, 2000, 1999, 22000000),
             (20, 2500, 2499, 27500000)) AS v(p, tide, eur, usdt)
JOIN aquaterra_monuments m ON m.pack = v.p CROSS JOIN (VALUES ('tide'), ('eur_cents'), ('usdt_micro')) AS x(k)
ON CONFLICT (key) DO NOTHING;
INSERT INTO aquaterra_exchange_params (key, value, note) VALUES
  ('monuments_enabled', 1, 'Expo Park monuments on sale (1) or not (0)'),
  ('set_single_1', 1, 'Friend of the World: one for the whole world (1) or one per resident (0)'),
  ('set_single_2', 0, 'Founding Citizen: one for the whole world (1) or 100 seats (0)'),
  ('set_single_3', 1, 'Keeper of the Light: one for the whole world (1) or one per resident (0)'),
  ('set_single_4', 1, 'Arch of the First Friends: one for the whole world (1) or one per resident (0)')
ON CONFLICT (key) DO NOTHING;
INSERT INTO aquaterra_store_packs (sku, tide, label, sort, active, store, starter)
SELECT m.sku, aquaterra_xp('pack_' || m.pack || '_tide'), m.label, 49 + m.pack, true, 'play', false FROM aquaterra_monuments m
ON CONFLICT (sku) DO NOTHING;

-- ------------------------------------------------------------------ is it free?

-- Is somebody else paying for this right now? p: the pack, s: the Play product.
CREATE OR REPLACE FUNCTION aquaterra_one_held(acct text, p int, s text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_tide_orders o WHERE o.pack = p AND o.status = 'pending' AND o.account IS DISTINCT FROM acct
           AND ((o.method <> 'card' AND o.expires_at > now()) OR (o.method = 'card' AND o.created_at > now() - interval '1 hour')))
      OR EXISTS (SELECT 1 FROM aquaterra_one_holds h WHERE h.sku = s AND h.email IS DISTINCT FROM acct AND h.until > now())
$fn$;

-- Has anybody this set? A higher set holds everything of the lower ones, so it closes them too.
CREATE OR REPLACE FUNCTION aquaterra_set_sold(t int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('set_single_' || t) = 1 AND CASE WHEN t = 4 THEN EXISTS (SELECT 1 FROM aquaterra_first_friends)
    ELSE EXISTS (SELECT 1 FROM aquaterra_founder_sets WHERE tier >= t) END
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_set_held(acct text, t int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('set_single_' || t) = 1 AND aquaterra_one_held(acct,
    CASE t WHEN 1 THEN 7 WHEN 2 THEN 5 WHEN 3 THEN 8 WHEN 4 THEN 9 END,
    CASE t WHEN 1 THEN 'founder_friend' WHEN 2 THEN 'founding_citizen' WHEN 3 THEN 'light_keeper' WHEN 4 THEN 'friends_arch' END)
$fn$;

-- As in sets.sql, with the switch for one of a kind.
CREATE OR REPLACE FUNCTION aquaterra_set_open(acct text, t int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('sets_enabled') = 1 AND NOT aquaterra_set_owned(acct, t)
    AND NOT aquaterra_set_sold(t) AND NOT aquaterra_set_held(acct, t)
    AND NOT EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND aquaterra_set_tier_of_pack(pack) = t
                    AND status = 'pending' AND method <> 'card' AND expires_at > now())
    AND (t IN (1, 4) OR EXISTS (SELECT 1 FROM aquaterra_founding_citizens WHERE email = acct AND n IS NOT NULL)
         OR aquaterra_founders_held() < aquaterra_xp('founders_seats')
         OR EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack IN (5, 8) AND status = 'pending'
                    AND method = 'card' AND created_at > now() - interval '1 hour'))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_monument_open(acct text, p int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('monuments_enabled') = 1 AND EXISTS (SELECT 1 FROM aquaterra_monuments m WHERE m.pack = p AND m.sold_at IS NULL
      AND NOT aquaterra_one_held(acct, p, m.sku))
    AND NOT EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack = p AND status = 'pending' AND method <> 'card' AND expires_at > now())
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_monument_pack(s text) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT pack FROM aquaterra_monuments WHERE sku = s $fn$;

-- Before an order: everyone who wants a thing of which there is one waits in line, then it is checked.
CREATE OR REPLACE FUNCTION aquaterra_one_check(acct text, p int) RETURNS boolean LANGUAGE plpgsql AS $fn$
BEGIN
  IF p IS NULL OR p NOT IN (5, 7, 8, 9) AND p < 11 THEN RETURN true; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_one_of_a_kind'));
  RETURN CASE WHEN p >= 11 THEN aquaterra_monument_open(acct, p) ELSE aquaterra_set_open(acct, aquaterra_set_tier_of_pack(p)) END;
END $fn$;

-- A paid Google Play purchase of a thing that went to someone else meanwhile: refuse it, Google gives the money back.
CREATE OR REPLACE FUNCTION aquaterra_one_gone(acct text, s text) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE p int := aquaterra_monument_pack(s); t int := aquaterra_set_tier_of_sku(s);
BEGIN
  IF p IS NULL AND t IS NULL THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_one_of_a_kind'));
  IF p IS NOT NULL THEN
    RETURN EXISTS (SELECT 1 FROM aquaterra_monuments WHERE pack = p AND sold_at IS NOT NULL) OR aquaterra_one_held(acct, p, s);
  END IF;
  RETURN aquaterra_set_sold(t) OR aquaterra_set_held(acct, t);
END $fn$;

-- ------------------------------------------------------------------ paid: it is theirs

CREATE OR REPLACE FUNCTION aquaterra_monuments_fix(who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE r record; n int := 0;
BEGIN
  FOR r IN
    SELECT * FROM (
      SELECT 'play:' || s.id AS ref, s.sku, s.created_at AS at FROM aquaterra_store_purchases s JOIN aquaterra_monuments m ON m.sku = s.sku
        WHERE s.account = who AND s.status <> 'rejected'
      UNION ALL
      SELECT 'order:' || o.id, m.sku, o.created_at FROM aquaterra_tide_orders o JOIN aquaterra_monuments m ON m.pack = o.pack
        WHERE o.account = who AND o.status = 'credited') q
    WHERE NOT EXISTS (SELECT 1 FROM aquaterra_monuments m WHERE m.ref = q.ref)
      AND NOT EXISTS (SELECT 1 FROM aquaterra_monument_late l WHERE l.ref = q.ref) ORDER BY q.at
  LOOP
    UPDATE aquaterra_monuments SET owner = who, ref = r.ref, sold_at = now() WHERE sku = r.sku AND sold_at IS NULL;
    IF FOUND THEN n := n + 1; CONTINUE; END IF;
    INSERT INTO aquaterra_monument_late (ref, sku, email) VALUES (r.ref, r.sku, who) ON CONFLICT DO NOTHING;
    IF FOUND THEN
      PERFORM aquaterra_notice(p.email, 'monument', 'Refund needed: ' || r.sku || ' was paid (' || r.ref || ') after it was sold to someone else.')
      FROM aquaterra_players p WHERE p.role = 'founder';
      PERFORM aquaterra_notice(who, 'monument', 'Your payment arrived after this monument went to someone else. We will send the money back.');
    END IF;
  END LOOP;
  RETURN n;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_monuments_on_paid() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM aquaterra_monuments_fix(NEW.account);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'monuments: %', SQLERRM;  -- never stops a payment
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_monuments_store ON aquaterra_store_purchases;
CREATE TRIGGER aquaterra_monuments_store AFTER INSERT ON aquaterra_store_purchases
  FOR EACH ROW WHEN (NEW.sku LIKE 'mon\_%') EXECUTE FUNCTION aquaterra_monuments_on_paid();
DROP TRIGGER IF EXISTS aquaterra_monuments_order ON aquaterra_tide_orders;
CREATE TRIGGER aquaterra_monuments_order AFTER UPDATE OF status ON aquaterra_tide_orders
  FOR EACH ROW WHEN (NEW.status = 'credited' AND OLD.status IS DISTINCT FROM 'credited' AND NEW.pack >= 11)
  EXECUTE FUNCTION aquaterra_monuments_on_paid();

-- ------------------------------------------------------------------ what the page and the park show

CREATE OR REPLACE FUNCTION aquaterra_set_json(acct text, t int, p int) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('tier', t, 'pack', p, 'tide', aquaterra_xp('pack_' || p || '_tide'),
    'eurCents', aquaterra_xp('pack_' || p || '_eur_cents'), 'usdtMicro', aquaterra_xp('pack_' || p || '_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_' || p || '_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'open', aquaterra_xp('sets_enabled') = 1 AND (CASE WHEN acct IS NULL THEN NOT aquaterra_set_sold(t) ELSE aquaterra_set_open(acct, t) END),
    'single', aquaterra_xp('set_single_' || t) = 1, 'sold', aquaterra_set_sold(t), 'held', aquaterra_set_held(acct, t))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_monuments_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(jsonb_agg(jsonb_build_object('id', m.id, 'pack', m.pack, 'sku', m.sku,
    'tide', aquaterra_xp('pack_' || m.pack || '_tide'), 'eurCents', aquaterra_xp('pack_' || m.pack || '_eur_cents'),
    'usdtMicro', aquaterra_xp('pack_' || m.pack || '_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_' || m.pack || '_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'sold', m.sold_at IS NOT NULL, 'mine', m.owner IS NOT NULL AND m.owner = acct,
    'name', CASE WHEN m.sold_at IS NOT NULL THEN COALESCE(p.display_name, 'Citizen') END, 'handle', p.handle,
    'held', m.sold_at IS NULL AND aquaterra_one_held(acct, m.pack, m.sku),
    'open', aquaterra_xp('monuments_enabled') = 1 AND m.sold_at IS NULL AND (acct IS NULL OR aquaterra_monument_open(acct, m.pack))) ORDER BY m.pack), '[]'::jsonb)
  FROM aquaterra_monuments m LEFT JOIN aquaterra_players p ON p.email = m.owner
$fn$;

-- Action founders with a sku, signed in: hold this thing for 15 minutes while Google Play takes the payment.
CREATE OR REPLACE FUNCTION aquaterra_one_hold(acct text, s text) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE p int := COALESCE(aquaterra_monument_pack(s),
  CASE s WHEN 'founder_friend' THEN 7 WHEN 'founding_citizen' THEN 5 WHEN 'light_keeper' THEN 8 WHEN 'friends_arch' THEN 9 END);
BEGIN
  IF acct IS NULL OR p IS NULL OR NOT aquaterra_one_check(acct, p) THEN RETURN false; END IF;
  DELETE FROM aquaterra_one_holds WHERE email = acct OR until < now();   -- one hold per resident
  INSERT INTO aquaterra_one_holds (sku, email, until) VALUES (s, acct, now() + interval '15 minutes')
  ON CONFLICT (sku) DO UPDATE SET email = EXCLUDED.email, until = EXCLUDED.until;
  RETURN true;
END $fn$;

-- ------------------------------------------------------------------ hooks into the live functions
-- Each line must be found exactly the given number of times.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_exchange(jsonb)', 2, 'IF v_pack NOT BETWEEN 1 AND 10 OR (v_pack = 10',
      'IF NOT aquaterra_one_check(me, v_pack) THEN RAISE EXCEPTION ''founder_closed''; END IF;' || chr(10)
      || '      IF v_pack NOT BETWEEN 1 AND 20 OR (v_pack = 10', 'aquaterra_one_check'),
    (2, 'aquaterra_exchange(jsonb)', 1, '''description'', CASE WHEN o.pack = 10',
      '''description'', CASE WHEN o.pack >= 11 THEN (SELECT m.label FROM aquaterra_monuments m WHERE m.pack = o.pack) || '' in Expo Park, AquaTerra World (with '' || o.tide || '' TIDE)'' WHEN o.pack = 10', 'in Expo Park'),
    (3, 'aquaterra_play(jsonb)', 1, 'AND (aquaterra_set_tier_of_sku(sku) IS NULL OR',
      'AND (aquaterra_monument_pack(sku) IS NULL OR (coalesce((req->>''v'')::int, 0) >= 192 AND aquaterra_xp(''monuments_enabled'') = 1'
      || ' AND (me IS NULL OR aquaterra_monument_open(me, aquaterra_monument_pack(sku)))))' || chr(10)
      || '                           AND (aquaterra_set_tier_of_sku(sku) IS NULL OR', 'aquaterra_monument_pack'),
    (4, 'aquaterra_play(jsonb)', 1, 'IF aquaterra_set_owned(me, aquaterra_set_tier_of_sku(pk.sku)) OR',
      'IF aquaterra_one_gone(me, pk.sku) OR aquaterra_set_owned(me, aquaterra_set_tier_of_sku(pk.sku)) OR', 'aquaterra_one_gone'),
    (5, 'aquaterra_play_settle(jsonb)', 1, 'IF aquaterra_set_owned(me, aquaterra_set_tier_of_sku(pk.sku)) OR',
      'IF aquaterra_one_gone(me, pk.sku) OR aquaterra_set_owned(me, aquaterra_set_tier_of_sku(pk.sku)) OR', 'aquaterra_one_gone'),
    (6, 'aquaterra_founders(jsonb)', 1, 'IF me IS NOT NULL THEN PERFORM aquaterra_sets_fix(me); END IF;',
      'IF coalesce(req->>''sku'', '''') <> '''' AND NOT aquaterra_one_hold(me, req->>''sku'') THEN' || chr(10)
      || '    RETURN jsonb_build_object(''ok'', false, ''error'', ''founder_closed'', ''status'', 409); END IF;' || chr(10)
      || '  IF me IS NOT NULL THEN PERFORM aquaterra_sets_fix(me); PERFORM aquaterra_monuments_fix(me); END IF;', 'aquaterra_monuments_fix'),
    (7, 'aquaterra_founders(jsonb)', 1, '''founders'', aquaterra_founders_json(me),',
      '''founders'', aquaterra_founders_json(me), ''monuments'', aquaterra_monuments_json(me),', 'aquaterra_monuments_json')
  ) AS x(i, fn, times, a, b, done) ORDER BY i LOOP
    IF to_regprocedure(r.fn) IS NULL THEN RAISE EXCEPTION 'monuments: % is missing', r.fn; END IF;
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> r.times THEN RAISE EXCEPTION 'monuments: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
