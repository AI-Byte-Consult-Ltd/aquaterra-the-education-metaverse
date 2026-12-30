-- AquaTerra: 100 Founders of 2027 (approved by Alexander, 2026-12-30).
-- One-off migration, safe to run again. Run after monuments.sql, hills.sql, packs.sql and resale.sql; after a new run of
-- founders.sql or monuments.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * From 1 to 10 January 2027 (Sofia) every pack of 25,000 Tide (pack 3 on the site, tide_25000 in the stores) comes with
--    a golden lighthouse that carries a number from 1 to 100 and the name of its owner, a line on the wall of founders in
--    Expo Park, and a golden frame for good. Never more than 100 numbers. The price of the pack does not change.
--  * The dates stand in aquaterra_hundred: nothing opens before starts_at, whatever version of the app is out.
--  * The counter is the number of lighthouses given. While somebody pays, their number is kept for them: a card checkout
--    1 hour, a crypto order until it expires, Google Play 15 minutes (action founders with sku tide_25000).
--  * Who was promised a number and paid after the last one went gets a line in aquaterra_hundred_late, and the founder a
--    notice to send the money back.
--  * A refunded purchase gives its number back: status rejected does it, or SELECT aquaterra_hundred_revoke(number).
--  * Gifts for every resident when 10, 25 and 53 lighthouses are sold: fireworks, a golden lantern, a dawn star. A goal
--    once reached stays reached. The things are given at the next visit until gifts_until.
--  * Only beauty: no income, no votes, not for resale.

CREATE TABLE IF NOT EXISTS aquaterra_hundred (
  one boolean PRIMARY KEY DEFAULT true CHECK (one),
  enabled boolean NOT NULL DEFAULT true,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  gifts_until timestamptz NOT NULL,
  seats int NOT NULL DEFAULT 100 CHECK (seats BETWEEN 1 AND 100)
);
INSERT INTO aquaterra_hundred (starts_at, ends_at, gifts_until)
VALUES ('2027-01-01 00:00:00+02', '2027-01-11 00:00:00+02', '2027-02-01 00:00:00+02') ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_hundred_wall (
  n int PRIMARY KEY CHECK (n BETWEEN 1 AND 100),
  ref text NOT NULL UNIQUE,      -- play:<purchase id> or order:<order id>
  email text NOT NULL,           -- the account deletion swaps in the anonymous id
  decor_id bigint,               -- the lighthouse in aquaterra_decor_owned
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_hundred_wall_email ON aquaterra_hundred_wall (email);
CREATE TABLE IF NOT EXISTS aquaterra_hundred_promised (
  ref text PRIMARY KEY,          -- order:<order id>, or play:<email> while the store takes the payment
  email text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  until timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS aquaterra_hundred_late (
  ref text PRIMARY KEY,
  email text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  refunded_at timestamptz
);
CREATE TABLE IF NOT EXISTS aquaterra_hundred_revoked (ref text PRIMARY KEY, n int NOT NULL, email text NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS aquaterra_hundred_goals (goal int PRIMARY KEY, gift text NOT NULL, item text, reached_at timestamptz);
INSERT INTO aquaterra_hundred_goals (goal, gift, item) VALUES (10, 'fireworks', NULL), (25, 'lantern', 'goldlantern'), (53, 'star', 'dawnstar')
ON CONFLICT (goal) DO NOTHING;
CREATE TABLE IF NOT EXISTS aquaterra_hundred_gifts (goal int NOT NULL, email text NOT NULL, at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (goal, email));

INSERT INTO aquaterra_decor_items (key, price, bonus_pct, tier, sort, prize, resale) VALUES
  ('goldlight', 1500, 0, 4, 31, true, false), ('goldlantern', 100, 0, 3, 32, true, false), ('dawnstar', 300, 0, 4, 33, true, false)
ON CONFLICT (key) DO UPDATE SET bonus_pct = 0, tier = EXCLUDED.tier, sort = EXCLUDED.sort, prize = true, resale = false;

-- ------------------------------------------------------------------ how many are left

CREATE OR REPLACE FUNCTION aquaterra_hundred_on() RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT enabled AND now() >= starts_at AND now() < ends_at FROM aquaterra_hundred), false) $fn$;

-- Numbers that other residents are paying for right now.
CREATE OR REPLACE FUNCTION aquaterra_hundred_held(acct text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT count(*)::int FROM aquaterra_hundred_promised p
  WHERE p.email IS DISTINCT FROM acct AND p.until > now()
    AND (p.ref NOT LIKE 'order:%' OR EXISTS (SELECT 1 FROM aquaterra_tide_orders o WHERE 'order:' || o.id = p.ref AND o.status = 'pending'))
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_hundred_free(acct text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, (SELECT seats FROM aquaterra_hundred) - (SELECT count(*) FROM aquaterra_hundred_wall)::int - aquaterra_hundred_held(acct))
$fn$;

-- ------------------------------------------------------------------ a number kept while somebody pays

CREATE OR REPLACE FUNCTION aquaterra_hundred_on_order() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    IF aquaterra_hundred_on() THEN
      PERFORM pg_advisory_xact_lock(hashtext('aquaterra_hundred'));
      IF aquaterra_hundred_free(NEW.account) > 0 THEN
        INSERT INTO aquaterra_hundred_promised (ref, email, until)
        VALUES ('order:' || NEW.id, NEW.account, CASE WHEN NEW.method = 'card' THEN now() + interval '1 hour' ELSE COALESCE(NEW.expires_at, now() + interval '1 hour') END)
        ON CONFLICT DO NOTHING;
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'hundred: %', SQLERRM;  -- never stops an order
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_hundred_order_new ON aquaterra_tide_orders;
CREATE TRIGGER aquaterra_hundred_order_new AFTER INSERT ON aquaterra_tide_orders
  FOR EACH ROW WHEN (NEW.pack = 3) EXECUTE FUNCTION aquaterra_hundred_on_order();

-- Before a purchase in the store: keeps a number for 15 minutes. False: no number can be promised now.
CREATE OR REPLACE FUNCTION aquaterra_hundred_hold(acct text) RETURNS boolean LANGUAGE plpgsql AS $fn$
BEGIN
  IF acct IS NULL OR NOT aquaterra_hundred_on() THEN RETURN false; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_hundred'));
  IF aquaterra_hundred_free(acct) < 1 THEN RETURN false; END IF;
  INSERT INTO aquaterra_hundred_promised (ref, email, until) VALUES ('play:' || acct, acct, now() + interval '15 minutes')
  ON CONFLICT (ref) DO UPDATE SET at = now(), until = EXCLUDED.until;
  RETURN true;
END $fn$;

-- ------------------------------------------------------------------ paid: a number, a lighthouse, a line on the wall

CREATE OR REPLACE FUNCTION aquaterra_hundred_goal() RETURNS void LANGUAGE sql AS $fn$
  UPDATE aquaterra_hundred_goals SET reached_at = now() WHERE reached_at IS NULL AND goal <= (SELECT count(*) FROM aquaterra_hundred_wall)
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_hundred_fix(who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE h aquaterra_hundred; r record; v_n int; v_id bigint; done int := 0; v_hold text; v_store boolean;
BEGIN
  SELECT * INTO h FROM aquaterra_hundred;
  IF h.one IS NULL OR NOT h.enabled OR now() < h.starts_at THEN RETURN 0; END IF;
  FOR r IN
    SELECT q.* FROM (
      -- a store may confirm a payment a few days after it began: a number kept in time still counts
      SELECT 'play:' || s.id AS ref, s.created_at AS at FROM aquaterra_store_purchases s
        WHERE s.account = who AND s.sku = 'tide_25000' AND s.status <> 'rejected' AND s.created_at >= h.starts_at
          AND (s.created_at < h.ends_at OR (s.created_at < h.ends_at + interval '3 days'
               AND EXISTS (SELECT 1 FROM aquaterra_hundred_promised p WHERE p.ref = 'play:' || who)))
      UNION ALL
      SELECT 'order:' || o.id, o.created_at FROM aquaterra_tide_orders o
        WHERE o.account = who AND o.pack = 3 AND o.status = 'credited' AND o.created_at >= h.starts_at AND o.created_at < h.ends_at) q
    WHERE NOT EXISTS (SELECT 1 FROM aquaterra_hundred_wall w WHERE w.ref = q.ref)
      AND NOT EXISTS (SELECT 1 FROM aquaterra_hundred_late l WHERE l.ref = q.ref)
      AND NOT EXISTS (SELECT 1 FROM aquaterra_hundred_revoked v WHERE v.ref = q.ref)
    ORDER BY q.at
  LOOP
    PERFORM pg_advisory_xact_lock(hashtext('aquaterra_hundred'));
    CONTINUE WHEN EXISTS (SELECT 1 FROM aquaterra_hundred_wall w WHERE w.ref = r.ref);
    v_store := r.ref LIKE 'play:%';
    SELECT p.ref INTO v_hold FROM aquaterra_hundred_promised p WHERE p.ref = CASE WHEN v_store THEN 'play:' || who ELSE r.ref END;
    v_n := NULL;
    IF v_hold IS NOT NULL OR aquaterra_hundred_free(who) > 0 THEN
      SELECT g INTO v_n FROM generate_series(1, h.seats) g WHERE NOT EXISTS (SELECT 1 FROM aquaterra_hundred_wall w WHERE w.n = g) ORDER BY g LIMIT 1;
    END IF;
    IF v_n IS NULL THEN
      INSERT INTO aquaterra_hundred_late (ref, email) VALUES (r.ref, who) ON CONFLICT DO NOTHING;
      IF FOUND AND v_hold IS NOT NULL THEN
        PERFORM aquaterra_notice(p.email, 'monument', 'Refund needed: a Golden Lighthouse 2027 was paid (' || r.ref || ') after the last number went.')
        FROM aquaterra_players p WHERE p.role = 'founder';
        PERFORM aquaterra_notice(who, 'monument', 'Your payment arrived after the last Golden Lighthouse 2027 went. We will write to you about sending the money back.');
      END IF;
    ELSE
      INSERT INTO aquaterra_decor_owned (email, item) VALUES (who, 'goldlight') RETURNING id INTO v_id;
      INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (who, 'gift', 'Golden Lighthouse 2027, number ' || v_n);
      INSERT INTO aquaterra_hundred_wall (n, ref, email, decor_id) VALUES (v_n, r.ref, who, v_id);
      PERFORM aquaterra_hundred_goal();
      done := done + 1;
    END IF;
    IF v_store THEN DELETE FROM aquaterra_hundred_promised WHERE ref = 'play:' || who; END IF;
  END LOOP;
  RETURN done;
END $fn$;

-- The money went back: the lighthouse goes, the number is free again.
CREATE OR REPLACE FUNCTION aquaterra_hundred_revoke(v_n int) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE w aquaterra_hundred_wall;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_hundred'));
  DELETE FROM aquaterra_hundred_wall WHERE n = v_n RETURNING * INTO w;
  IF w.n IS NULL THEN RETURN false; END IF;
  DELETE FROM aquaterra_decor_owned WHERE id = w.decor_id AND item = 'goldlight';
  INSERT INTO aquaterra_hundred_revoked (ref, n, email) VALUES (w.ref, w.n, w.email) ON CONFLICT DO NOTHING;
  RETURN true;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_hundred_on_paid() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM aquaterra_hundred_fix(NEW.account);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'hundred: %', SQLERRM;  -- never stops a payment; the next look at the wall gives what is missing
  END;
  RETURN NULL;
END $fn$;
CREATE OR REPLACE FUNCTION aquaterra_hundred_on_back() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM aquaterra_hundred_revoke(w.n) FROM aquaterra_hundred_wall w WHERE w.ref = 'play:' || NEW.id;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'hundred: %', SQLERRM;
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_hundred_store ON aquaterra_store_purchases;
CREATE TRIGGER aquaterra_hundred_store AFTER INSERT ON aquaterra_store_purchases
  FOR EACH ROW WHEN (NEW.sku = 'tide_25000') EXECUTE FUNCTION aquaterra_hundred_on_paid();
DROP TRIGGER IF EXISTS aquaterra_hundred_store_back ON aquaterra_store_purchases;
CREATE TRIGGER aquaterra_hundred_store_back AFTER UPDATE OF status ON aquaterra_store_purchases
  FOR EACH ROW WHEN (NEW.sku = 'tide_25000' AND NEW.status = 'rejected' AND OLD.status IS DISTINCT FROM 'rejected') EXECUTE FUNCTION aquaterra_hundred_on_back();
DROP TRIGGER IF EXISTS aquaterra_hundred_order ON aquaterra_tide_orders;
CREATE TRIGGER aquaterra_hundred_order AFTER UPDATE OF status ON aquaterra_tide_orders
  FOR EACH ROW WHEN (NEW.status = 'credited' AND OLD.status IS DISTINCT FROM 'credited' AND NEW.pack = 3) EXECUTE FUNCTION aquaterra_hundred_on_paid();

-- ------------------------------------------------------------------ gifts for everyone

CREATE OR REPLACE FUNCTION aquaterra_hundred_give(who text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE g record;
BEGIN
  IF now() >= (SELECT gifts_until FROM aquaterra_hundred) THEN RETURN; END IF;
  FOR g IN SELECT goal, item FROM aquaterra_hundred_goals x WHERE reached_at IS NOT NULL AND item IS NOT NULL
      AND NOT EXISTS (SELECT 1 FROM aquaterra_hundred_gifts y WHERE y.goal = x.goal AND y.email = who) ORDER BY goal LOOP
    INSERT INTO aquaterra_hundred_gifts (goal, email) VALUES (g.goal, who) ON CONFLICT DO NOTHING;
    CONTINUE WHEN NOT FOUND;
    INSERT INTO aquaterra_decor_owned (email, item) VALUES (who, g.item);
    INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (who, 'gift', '100 Founders of 2027: ' || g.goal || ' lighthouses');
  END LOOP;
END $fn$;

-- ------------------------------------------------------------------ what the wall, the shop and the map show

CREATE OR REPLACE FUNCTION aquaterra_hundred_json(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN h.enabled THEN jsonb_build_object(
    'now', floor(extract(epoch FROM now())), 'startsAt', floor(extract(epoch FROM h.starts_at)), 'endsAt', floor(extract(epoch FROM h.ends_at)),
    'giftsUntil', floor(extract(epoch FROM h.gifts_until)), 'pack', 3, 'sku', 'tide_25000',
    'tide', aquaterra_xp('pack_3_tide'), 'eurCents', aquaterra_xp('pack_3_eur_cents'),
    'seats', h.seats, 'sold', (SELECT count(*) FROM aquaterra_hundred_wall),
    'open', aquaterra_hundred_on() AND aquaterra_hundred_free(me) > 0,
    'goals', (SELECT jsonb_agg(jsonb_build_object('goal', goal, 'gift', gift, 'reached', reached_at IS NOT NULL) ORDER BY goal) FROM aquaterra_hundred_goals),
    'wall', COALESCE((SELECT jsonb_agg(jsonb_build_object('n', w.n, 'name', COALESCE(p.display_name, 'Citizen'), 'handle', p.handle, 'plotId', d.plot_id,
        'mine', me IS NOT NULL AND w.email = me, 'decorId', CASE WHEN w.email = me THEN w.decor_id END) ORDER BY w.n)
      FROM aquaterra_hundred_wall w LEFT JOIN aquaterra_players p ON p.email = w.email LEFT JOIN aquaterra_decor_owned d ON d.id = w.decor_id), '[]'::jsonb)) END
  FROM aquaterra_hundred h
$fn$;

-- Hooks into the live function. Each line must be found exactly once.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_founders(jsonb)', 'IF coalesce(req->>''sku'', '''') <> '''' AND NOT aquaterra_one_hold(me, req->>''sku'') THEN',
      'IF coalesce(req->>''sku'', '''') <> '''' AND NOT (CASE WHEN req->>''sku'' = ''tide_25000'' THEN aquaterra_hundred_hold(me) ELSE aquaterra_one_hold(me, req->>''sku'') END) THEN',
      'aquaterra_hundred_hold'),
    (2, 'aquaterra_founders(jsonb)', 'PERFORM aquaterra_monuments_fix(me); END IF;',
      'PERFORM aquaterra_monuments_fix(me); PERFORM aquaterra_hundred_fix(me); PERFORM aquaterra_hundred_give(me); END IF;', 'aquaterra_hundred_fix'),
    (3, 'aquaterra_founders(jsonb)', '''monuments'', aquaterra_monuments_json(me),',
      '''monuments'', aquaterra_monuments_json(me), ''hundred'', aquaterra_hundred_json(me),', 'aquaterra_hundred_json')
  ) AS x(i, fn, a, b, done) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'hundred: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
