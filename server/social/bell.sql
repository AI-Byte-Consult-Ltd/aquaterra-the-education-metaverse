-- AquaTerra 1.9.3: likes, Tide from another resident and the fees of guests reach the bell. One-off migration (never per
-- request). Safe to run again, needs nothing after a new run of other files: these are triggers, not patches.
-- A notice must never stop a like or a payment, so every error is swallowed.
--  * Like: one notice a day from the same resident for the same plot, however often the heart is pressed. Never for my own plot.
--  * Tide: a transfer between two residents (the push of push.sql stays as it is).
--  * Guest: the fee for a visit to my plot and for mooring at my pier. Road tolls stay in the wallet, there are too many.
CREATE OR REPLACE FUNCTION aquaterra_bell_like() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE who text; t text;
BEGIN
  SELECT o.owner, format('%s likes your plot %s.', aquaterra_name(NEW.email), p.address) INTO who, t
  FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.plot_id = NEW.plot_id;
  IF who IS NULL OR who = NEW.email THEN RETURN NEW; END IF;
  IF NOT EXISTS (SELECT 1 FROM aquaterra_notices n WHERE n.email = who AND n.kind = 'like' AND n.text = t AND n.at > now() - interval '24 hours') THEN
    PERFORM aquaterra_notice(who, 'like', t);
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_bell_likes ON aquaterra_plot_likes;
CREATE TRIGGER aquaterra_bell_likes AFTER INSERT ON aquaterra_plot_likes FOR EACH ROW EXECUTE FUNCTION aquaterra_bell_like();

CREATE OR REPLACE FUNCTION aquaterra_bell_ledger() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE amt text := to_char(NEW.amount, 'FM999,999,999,999');
BEGIN
  IF NEW.from_account IS NULL OR NEW.to_account IS NULL OR NEW.from_account = NEW.to_account
     OR position('@' IN NEW.from_account) = 0 OR position('@' IN NEW.to_account) = 0 THEN RETURN NEW; END IF;
  IF NEW.kind = 'transfer' THEN
    PERFORM aquaterra_notice(NEW.to_account, 'transfer', format('%s sent you %s TIDE.%s', aquaterra_name(NEW.from_account), amt,
      CASE WHEN btrim(COALESCE(NEW.memo, '')) = '' THEN '' ELSE ' "' || btrim(NEW.memo) || '"' END));
  ELSIF starts_with(NEW.memo, 'Guest fee, ') THEN
    PERFORM aquaterra_notice(NEW.to_account, 'guest', format('%s visited %s and paid you %s TIDE.', aquaterra_name(NEW.from_account), substr(NEW.memo, 12), amt));
  ELSIF starts_with(NEW.memo, 'Mooring, ') THEN
    PERFORM aquaterra_notice(NEW.to_account, 'guest', format('%s moored at your pier, %s, and paid you %s TIDE.', aquaterra_name(NEW.from_account), substr(NEW.memo, 10), amt));
  END IF;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_bell_money ON aquaterra_ledger;
CREATE TRIGGER aquaterra_bell_money AFTER INSERT ON aquaterra_ledger
  FOR EACH ROW WHEN (NEW.kind IN ('transfer', 'fare')) EXECUTE FUNCTION aquaterra_bell_ledger();
