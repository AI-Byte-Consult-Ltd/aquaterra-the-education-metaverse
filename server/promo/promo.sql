-- AquaTerra Tide bonus events ("+50% Tide this weekend"). One-off migration, safe to run again.
-- Prices in the stores stay as they are (Google Play / Microsoft Store prices are fixed there);
-- during an event every Tide purchase gets extra Tide from the Reserve, the same way on every route:
-- card / crypto (ledger kind tide_purchase) and app stores (kind store_purchase).
-- The bonus is written as a second ledger row of the same kind, so Store Tide bonus stays Store Tide
-- (spent in the world, not sent; aquaterra_store_locked counts it) and card Tide bonus is free like card Tide.
-- The trigger never stops a purchase: if the bonus fails, the purchase stands without it.
-- n8n [68 PUBLIC] AquaTerra Exchange adds aquaterra_tide_promo_now() as "promo" to offers / store_packs answers.
-- n8n [78 OPS] AquaTerra Push Sender has the texts for push kind 'promo' (queued by aquaterra_tide_promo_push()).

CREATE TABLE IF NOT EXISTS aquaterra_tide_promos (
  id serial PRIMARY KEY,
  title text NOT NULL,
  bonus_pct int NOT NULL CHECK (bonus_pct BETWEEN 1 AND 100),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL CHECK (ends_at > starts_at),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- The event running now, or NULL: the latest started one sets the bonus. When events with that same bonus
-- overlap, the one that ends last is told to players, so "last 24 hours" is never said while it goes on.
CREATE OR REPLACE FUNCTION aquaterra_tide_promo_now() RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', id, 'title', title, 'bonusPct', bonus_pct, 'startsAt', starts_at, 'endsAt', ends_at)
  FROM aquaterra_tide_promos WHERE starts_at <= now() AND ends_at > now()
    AND bonus_pct = (SELECT bonus_pct FROM aquaterra_tide_promos WHERE starts_at <= now() AND ends_at > now() ORDER BY starts_at DESC, id DESC LIMIT 1)
  ORDER BY ends_at DESC, id DESC LIMIT 1
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_tide_promo_on_ledger() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE p jsonb; v_bonus bigint; v_lid bigint;
BEGIN
  p := aquaterra_tide_promo_now();
  IF p IS NULL THEN RETURN NEW; END IF;
  v_bonus := floor(NEW.amount * (p->>'bonusPct')::int / 100.0)::bigint;
  IF v_bonus <= 0 THEN RETURN NEW; END IF;
  BEGIN
    v_lid := aquaterra_move('treasury', NEW.to_account, v_bonus, NEW.kind, NULL,
                            'Bonus +' || (p->>'bonusPct') || '%: ' || (p->>'title'), 'promo');
    UPDATE aquaterra_ledger SET ref = 'promo:' || (p->>'id') || ':' || NEW.id WHERE id = v_lid;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- a bonus must never stop a payment
  END;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_tide_promo_ledger ON aquaterra_ledger;
-- actor 'promo' is the bonus row itself: no bonus on a bonus.
CREATE TRIGGER aquaterra_tide_promo_ledger AFTER INSERT ON aquaterra_ledger
  FOR EACH ROW WHEN (NEW.kind IN ('tide_purchase', 'store_purchase') AND NEW.from_account = 'treasury'
                     AND NEW.actor IS DISTINCT FROM 'promo')
  EXECUTE FUNCTION aquaterra_tide_promo_on_ledger();

-- Tell every resident with the app (one push per event).
CREATE OR REPLACE FUNCTION aquaterra_tide_promo_push(pid int) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE p aquaterra_tide_promos%ROWTYPE;
BEGIN
  SELECT * INTO p FROM aquaterra_tide_promos WHERE id = pid AND ends_at > now();
  IF p.id IS NULL OR aquaterra_ps('push_enabled') <> 1 THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_push_marks WHERE key = 'promo:' || pid) THEN RETURN false; END IF;
  INSERT INTO aquaterra_push_marks (key, at) VALUES ('promo:' || pid, now());
  INSERT INTO aquaterra_push_queue (kind, params, path)
  VALUES ('promo', jsonb_build_object('pct', p.bonus_pct, 'title', p.title), '/wallet');
  RETURN true;
END $fn$;
