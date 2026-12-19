-- AquaTerra "Founding Citizen #1-100" (2026-12-19). One-off migration, safe to run again. Uses $fn$ quoting.
-- Decision of Alexander, 2026-12-19: sell 100 numbered places in the history of AquaTerra World, 9.99 EUR each.
--   A seat is pack 5 of the exchange: card (Revolut) or crypto (USDT / CRO), one per resident,
--   and it brings 3,000 Tide with it. The number is given in the order the payments arrive and is never reused.
--   Promised to buyers: a permanent Founding Citizen badge and the name on the memorial stele by the
--   First Light Tower. Alexander, 2026-12-19: build the badge and the stele in the game only after the
--   first payments. Until then this file keeps the paid seats, and /founders shows the list.
-- The seat trigger never stops a payment: if it fails, the purchase stands without it.
-- n8n [68 PUBLIC] AquaTerra Exchange adds "founders" to the offers answer and routes action founders here.

INSERT INTO aquaterra_exchange_params (key, value, note) VALUES
  ('pack_5_tide', 3000, 'Founding Citizen seat: TIDE that come with it'),
  ('pack_5_eur_cents', 999, 'Founding Citizen seat: price, euro cents'),
  ('pack_5_usdt_micro', 11000000, 'Founding Citizen seat: price, millionths of USDT'),
  ('founders_enabled', 1, 'Founding Citizen seats on sale (1) or not (0)'),
  ('founders_seats', 100, 'Founding Citizen: number of seats, ever')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_founding_citizens (
  email text PRIMARY KEY,
  n int UNIQUE,                 -- seat number 1..100; NULL only if a late payment came after the last seat was taken
  order_id bigint,
  at timestamptz NOT NULL DEFAULT now()
);

-- Seats taken plus seats held by crypto orders that may still be paid, and fresh card checkouts (1 hour).
CREATE OR REPLACE FUNCTION aquaterra_founders_held() RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT (SELECT count(*) FROM aquaterra_founding_citizens WHERE n IS NOT NULL)
       + (SELECT count(DISTINCT account) FROM aquaterra_tide_orders o WHERE o.pack = 5 AND o.status = 'pending'
            AND ((o.method <> 'card' AND o.expires_at > now()) OR (o.method = 'card' AND o.created_at > now() - interval '1 hour'))
            AND NOT EXISTS (SELECT 1 FROM aquaterra_founding_citizens f WHERE f.email = o.account))
$fn$;

-- May this resident order a seat now?
CREATE OR REPLACE FUNCTION aquaterra_founder_open(acct text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('founders_enabled') = 1
    AND NOT EXISTS (SELECT 1 FROM aquaterra_founding_citizens WHERE email = acct)
    AND NOT EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack = 5
                    AND status = 'pending' AND method <> 'card' AND expires_at > now())
    AND (aquaterra_founders_held() < aquaterra_xp('founders_seats')
         OR EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack = 5 AND status = 'pending'
                    AND method = 'card' AND created_at > now() - interval '1 hour'))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_founders_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'enabled', aquaterra_xp('founders_enabled') = 1,
    'pack', 5, 'tide', aquaterra_xp('pack_5_tide'), 'eurCents', aquaterra_xp('pack_5_eur_cents'),
    'usdtMicro', aquaterra_xp('pack_5_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_5_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'seats', aquaterra_xp('founders_seats'),
    'taken', (SELECT count(*) FROM aquaterra_founding_citizens WHERE n IS NOT NULL),
    'left', greatest(0, aquaterra_xp('founders_seats') - aquaterra_founders_held()),
    'open', acct IS NULL OR aquaterra_founder_open(acct),
    'mine', (SELECT n FROM aquaterra_founding_citizens WHERE email = acct))
$fn$;

-- Public list of the seats (action founders). Names as residents show them, never emails.
CREATE OR REPLACE FUNCTION aquaterra_founders(req jsonb) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('ok', true, 'status', 200,
    'founders', aquaterra_founders_json(aquaterra_session_email(req->>'session')),
    'list', COALESCE((SELECT jsonb_agg(jsonb_build_object('n', f.n, 'name', aquaterra_name(f.email), 'handle', p.handle, 'at', f.at) ORDER BY f.n)
             FROM aquaterra_founding_citizens f LEFT JOIN aquaterra_players p ON p.email = f.email WHERE f.n IS NOT NULL), '[]'::jsonb))
$fn$;

-- A paid seat order gets the lowest free number.
CREATE OR REPLACE FUNCTION aquaterra_founders_on_credit() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE v_n int;
BEGIN
  BEGIN
    PERFORM pg_advisory_xact_lock(hashtext('aquaterra_founding_citizens'));
    IF EXISTS (SELECT 1 FROM aquaterra_founding_citizens WHERE email = NEW.account) THEN RETURN NEW; END IF;
    SELECT min(s) INTO v_n FROM generate_series(1, aquaterra_xp('founders_seats')::int) s
      WHERE NOT EXISTS (SELECT 1 FROM aquaterra_founding_citizens WHERE n = s);
    INSERT INTO aquaterra_founding_citizens (email, n, order_id) VALUES (NEW.account, v_n, NEW.id);
  EXCEPTION WHEN OTHERS THEN
    NULL; -- a seat must never stop a payment
  END;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_founders_credit ON aquaterra_tide_orders;
CREATE TRIGGER aquaterra_founders_credit AFTER UPDATE OF status ON aquaterra_tide_orders
  FOR EACH ROW WHEN (NEW.status = 'credited' AND OLD.status IS DISTINCT FROM 'credited' AND NEW.pack = 5)
  EXECUTE FUNCTION aquaterra_founders_on_credit();

-- The exchange accepts pack 5 once per resident while seats are left. Patched in place (after server/funnel/funnel.sql).
DO $do$
DECLARE d text;
  old_check text := $r$IF v_pack NOT BETWEEN 1 AND 4 THEN RAISE EXCEPTION 'pack'; END IF;$r$;
  old_desc text := $r$ 'description', o.tide || ' TIDE for AquaTerra World'$r$;
BEGIN
  d := pg_get_functiondef('aquaterra_exchange(jsonb)'::regprocedure);
  IF position('founder_closed' IN d) = 0 THEN
    IF position(old_check IN d) = 0 THEN RAISE EXCEPTION 'aquaterra_exchange changed: pack check not found'; END IF;
    d := replace(d, old_check, $r$IF v_pack NOT BETWEEN 1 AND 5 THEN RAISE EXCEPTION 'pack'; END IF;
      IF v_pack = 5 AND NOT aquaterra_founder_open(me) THEN RAISE EXCEPTION 'founder_closed'; END IF;$r$);
    IF position(old_desc IN d) > 0 THEN
      d := replace(d, old_desc, $r$ 'description', CASE WHEN o.pack = 5 THEN 'Founding Citizen seat in AquaTerra World (with ' || o.tide || ' TIDE)' ELSE o.tide || ' TIDE for AquaTerra World' END$r$);
    END IF;
    EXECUTE d;
  END IF;
END $do$;
