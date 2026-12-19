-- AquaTerra "First Residents" (2026-12-19). One-off migration, safe to run again.
-- Decision of Alexander, 2026-12-19: the first people who settled in AquaTerra get
--  * the First Resident status (badge on the profile): everyone who joined before 2027-01-01 Sofia time;
--  * a gift with their first Tide purchase: a NICS Beacon decor piece (legendary, 1 500 TIDE in the shop),
--    put in their decor storeroom, once per resident;
--  * a 48-hour Tide bonus event (row in aquaterra_tide_promos, see server/promo/promo.sql), inserted
--    separately when the letters go out.
-- The gift trigger never stops a payment: if it fails, the purchase stands without it.

CREATE TABLE IF NOT EXISTS aquaterra_first_resident_gifts (
  email text PRIMARY KEY,
  item text NOT NULL,
  ledger_id bigint,
  at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION aquaterra_first_resident(who text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_players
                 WHERE email = who AND created_at < timestamptz '2027-01-01 00:00:00+02')
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_first_resident_on_ledger() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  IF NOT aquaterra_first_resident(NEW.to_account) THEN RETURN NEW; END IF;
  BEGIN
    INSERT INTO aquaterra_first_resident_gifts (email, item, ledger_id) VALUES (NEW.to_account, 'beacon', NEW.id)
      ON CONFLICT (email) DO NOTHING;
    IF FOUND THEN
      INSERT INTO aquaterra_decor_owned (email, item) VALUES (NEW.to_account, 'beacon');
      INSERT INTO aquaterra_decor_log (email, kind, what, tide) VALUES (NEW.to_account, 'gift', 'First Resident gift: NICS Beacon', 0);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- a gift must never stop a payment
  END;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_first_resident_ledger ON aquaterra_ledger;
CREATE TRIGGER aquaterra_first_resident_ledger AFTER INSERT ON aquaterra_ledger
  FOR EACH ROW WHEN (NEW.kind IN ('tide_purchase', 'store_purchase') AND NEW.from_account = 'treasury'
                     AND NEW.actor IS DISTINCT FROM 'promo')
  EXECUTE FUNCTION aquaterra_first_resident_on_ledger();

-- Mail journal for the First Residents letters (letter 1 = offer, letter 2 = reminder).
CREATE TABLE IF NOT EXISTS aquaterra_first_resident_mail (
  email text NOT NULL,
  letter int NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, letter)
);
