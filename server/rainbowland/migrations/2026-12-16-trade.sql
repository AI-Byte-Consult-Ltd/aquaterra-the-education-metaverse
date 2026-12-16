-- 2026-12-16 prod migration: Rainbowland trade (sell to the Treasury, exchange for a continent plot).
-- trade.sql in full, plus the changed functions of rainbowland.sql. Stops if prod aquaterra_rainbow is not the one of main.
DO $chk$ BEGIN IF (SELECT md5(prosrc) FROM pg_proc WHERE proname = 'aquaterra_rainbow') <> '1dd541bd0bf29e9c02aa0c4a0e56defd' THEN RAISE EXCEPTION 'aquaterra_rainbow in prod differs from main'; END IF; END $chk$;
-- Rainbowland trade (founder, 2026-12-16): the owner of a Rainbowland plot (a LAND that came home)
-- can sell it to the State Treasury for Tide, or exchange it for a random free plot on the main
-- continent (not in the capital unless asked) with an extra payment.
-- Rerun-safe. Needs rainbowland.sql, heritage.sql (aquaterra_hlaw, aquaterra_h_sell_tide), agency.sql
-- (aquaterra_agency_plot_block, aquaterra_agency_settle_plot) and the economy (aquaterra_move).
--
-- Laws (aquaterra_gov_params):
--   rainbow_sell_tide      Tide for one Rainbowland plot sold to the Treasury (0 = same as nft_sell_tide).
--   rainbow_exchange_fee   flat Tide for an exchange, plus the price difference when the new plot costs more.
-- A sold or exchanged cell stays claimed, held by the State Treasury: the LAND NFT is in the vault
-- and never comes home twice. The Tide of a sale is swap Tide (kind nft_swap_tide), as for a sold NFT:
-- it buys land but cannot pay fees or be sent.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('rainbow_sell_tide', 0, 0, 1000000, 'Rainbowland: Tide for a plot sold to the State Treasury (0 = the Heritage NFT sale price)'),
  ('rainbow_exchange_fee', 500, 0, 1000000, 'Rainbowland: Tide to exchange a plot for a random plot on the main continent, plus any price difference')
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_rainbow_sell_price() RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(nullif(aquaterra_hlaw('rainbow_sell_tide'), 0), aquaterra_hlaw('nft_sell_tide'))
$fn$;

-- A free plot of the main continent, at random. centre: the capital may be picked too.
CREATE OR REPLACE FUNCTION aquaterra_rainbow_pick(centre boolean) RETURNS int LANGUAGE sql VOLATILE AS $fn$
  SELECT p.id FROM aquaterra_plots p JOIN aquaterra_districts d ON d.name = p.district
  WHERE d.land = 'Continent' AND (centre OR NOT d.capital) AND p.id < 1000000
    AND p.address !~* '^(water|lake)'
    AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = p.id)
  ORDER BY random() LIMIT 1
$fn$;

-- Whether a plot may be picked for an exchange (same rules as the pick).
CREATE OR REPLACE FUNCTION aquaterra_rainbow_pickable(pid int, centre boolean) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_plots p JOIN aquaterra_districts d ON d.name = p.district
    WHERE p.id = pid AND d.land = 'Continent' AND (centre OR NOT d.capital) AND p.id < 1000000
      AND p.address !~* '^(water|lake)'
      AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = p.id))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_rainbow_offer(old_price bigint, pid int) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('plotId', p.id, 'address', p.address, 'district', p.district, 'tiles', p.tiles, 'price', p.price,
    'capital', d.capital, 'extra', aquaterra_hlaw('rainbow_exchange_fee') + greatest(0, p.price - old_price))
  FROM aquaterra_plots p JOIN aquaterra_districts d ON d.name = p.district WHERE p.id = pid
$fn$;

-- Why my Rainbowland plot of token t cannot be traded now, or null.
CREATE OR REPLACE FUNCTION aquaterra_rainbow_trade_block(me text, c aquaterra_rainbow_cells) RETURNS text LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF c.token_id IS NULL OR c.email IS DISTINCT FROM me THEN RETURN 'not_owner'; END IF;
  IF NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = c.plot_id AND owner = me) THEN RETURN 'not_owner'; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_buildings WHERE plot_id = c.plot_id AND kind <> 'empty') THEN RETURN 'built'; END IF;
  RETURN aquaterra_agency_plot_block(c.plot_id);
END $fn$;

-- req: {action: trade | sell | exchange, token, plotId?, centre?}
--   trade:    what my plot can do now: sale price, and a random plot to exchange for (with its extra).
--   sell:     sold to the State Treasury.
--   exchange: for plotId (from trade), if it is still free; pays the extra.
CREATE OR REPLACE FUNCTION aquaterra_rainbow_trade(me text, req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action'; t int; c aquaterra_rainbow_cells; p aquaterra_plots; old_price bigint; blk text;
  centre boolean := coalesce(req->>'centre', '') = 'true'; pid int; offer jsonb; v bigint; addr text;
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF coalesce(req->>'token', '') ~ '[^0-9]' OR coalesce(req->>'token', '') = '' OR length(req->>'token') > 6 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400);
  END IF;
  t := (req->>'token')::int;
  SELECT * INTO c FROM aquaterra_rainbow_cells WHERE token_id = t FOR UPDATE;
  BEGIN
    blk := aquaterra_rainbow_trade_block(me, c);
    SELECT price_paid INTO old_price FROM aquaterra_plot_owners WHERE plot_id = c.plot_id;
    SELECT address INTO addr FROM aquaterra_plots WHERE id = c.plot_id;

    IF act = 'trade' THEN
      IF blk = 'not_owner' THEN RAISE EXCEPTION 'not_owner'; END IF;
      pid := aquaterra_rainbow_pick(centre);
      RETURN jsonb_build_object('ok', true, 'status', 200, 'block', blk, 'sellTide', aquaterra_rainbow_sell_price(),
        'fee', aquaterra_hlaw('rainbow_exchange_fee'), 'value', old_price, 'balance', aquaterra_balance(me),
        'offer', CASE WHEN pid IS NOT NULL THEN aquaterra_rainbow_offer(old_price, pid) END);
    END IF;

    IF act NOT IN ('sell', 'exchange') THEN RAISE EXCEPTION 'action'; END IF;
    IF blk IS NOT NULL THEN RAISE EXCEPTION '%', blk; END IF;
    PERFORM aquaterra_agency_settle_plot(c.plot_id, me);

    IF act = 'sell' THEN
      v := aquaterra_rainbow_sell_price();
      UPDATE aquaterra_plot_owners SET owner = 'state:treasury', price_paid = 0, bought_at = now(), income_from = now() WHERE plot_id = c.plot_id;
      UPDATE aquaterra_rainbow_cells SET email = 'state:treasury' WHERE token_id = t;
      IF v > 0 THEN
        PERFORM aquaterra_move('treasury', me, v, 'nft_swap_tide', c.plot_id, 'Sold to the State Treasury: ' || addr, me);
      END IF;
      RETURN jsonb_build_object('ok', true, 'status', 200, 'sold', jsonb_build_object('address', addr, 'tide', v), 'balance', aquaterra_balance(me));
    END IF;

    -- exchange
    pid := CASE WHEN coalesce(req->>'plotId', '') <> '' AND length(req->>'plotId') <= 9 AND req->>'plotId' !~ '[^0-9]' THEN (req->>'plotId')::int END;
    IF pid IS NULL THEN RAISE EXCEPTION 'plot'; END IF;
    PERFORM 1 FROM aquaterra_plots WHERE id = pid FOR UPDATE;
    IF NOT aquaterra_rainbow_pickable(pid, centre) THEN RAISE EXCEPTION 'taken'; END IF;
    offer := aquaterra_rainbow_offer(old_price, pid);
    v := (offer->>'extra')::bigint;
    IF aquaterra_balance(me) < v THEN RAISE EXCEPTION 'insufficient'; END IF;
    SELECT * INTO p FROM aquaterra_plots WHERE id = pid;
    IF v > 0 THEN
      PERFORM aquaterra_move(me, 'treasury', v, 'plot_purchase', pid, 'Rainbowland exchange: ' || addr || ' for ' || p.address, me);
    END IF;
    UPDATE aquaterra_plot_owners SET owner = 'state:treasury', price_paid = 0, bought_at = now(), income_from = now() WHERE plot_id = c.plot_id;
    UPDATE aquaterra_rainbow_cells SET email = 'state:treasury' WHERE token_id = t;
    INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (pid, me, p.price);
    RETURN jsonb_build_object('ok', true, 'status', 200, 'exchanged', offer, 'balance', aquaterra_balance(me));
  EXCEPTION
    WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 400);
  END;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_rainbow_holder(acct text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN acct LIKE 'state:%' THEN 'State Treasury' ELSE aquaterra_name(acct) END
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_rainbow(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action';
  me text; t int; c aquaterra_rainbow_cells; m aquaterra_rainbow_meta; tr aquaterra_rainbow_tiers;
BEGIN
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;

  IF act = 'map' THEN
    RETURN jsonb_build_object('ok', true, 'status', 200,
      'cols', 640, 'rows', 87, 'x0', -128, 'y0', -128, 'total', 55524,
      'tiles', aquaterra_rainbow_tiles_cached(),
      'tiers', (SELECT jsonb_agg(jsonb_build_object('tier', tier, 'label', label, 'code', code, 'tiles', tiles,
                  'price', price, 'subsoilPct', subsoil_pct) ORDER BY sort) FROM aquaterra_rainbow_tiers),
      'claimed', coalesce((SELECT jsonb_agg(jsonb_build_array(c2.token_id, aquaterra_rainbow_holder(c2.email), (c2.email = me)) ORDER BY c2.token_id)
                  FROM aquaterra_rainbow_cells c2), '[]'::jsonb),
      'swapFee', (SELECT value FROM aquaterra_gov_params WHERE key = 'nft_swap_fee'));

  ELSIF act = 'cell' THEN
    IF coalesce(req->>'token', '') ~ '[^0-9]' OR coalesce(req->>'token', '') = '' OR length(req->>'token') > 6 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400);
    END IF;
    t := (req->>'token')::int;
    IF t >= 55524 THEN RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400); END IF;
    SELECT * INTO c FROM aquaterra_rainbow_cells WHERE token_id = t;
    SELECT * INTO m FROM aquaterra_rainbow_meta WHERE token_id = t;
    SELECT * INTO tr FROM aquaterra_rainbow_tiers WHERE tier = coalesce(c.tier, aquaterra_rainbow_tier(t));
    RETURN jsonb_build_object('ok', true, 'status', 200, 'cell', jsonb_build_object(
      'token', t, 'x', aquaterra_rainbow_x(t), 'y', aquaterra_rainbow_y(t),
      'rarity', m.rarity, 'oldDistrict', m.district, 'tier', tr.tier, 'tiles', tr.tiles, 'price', tr.price, 'subsoilPct', tr.subsoil_pct,
      'claimed', c.token_id IS NOT NULL, 'owner', CASE WHEN c.token_id IS NOT NULL THEN aquaterra_rainbow_holder(c.email) END,
      'mine', c.token_id IS NOT NULL AND c.email = me, 'plotId', c.plot_id, 'since', c.claimed_at));

  ELSIF act IN ('trade', 'sell', 'exchange') THEN
    -- server/rainbowland/trade.sql
    RETURN aquaterra_rainbow_trade(me, req);

  ELSIF act = 'me' THEN
    IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'cells',
      coalesce((SELECT jsonb_agg(jsonb_build_object('token', token_id, 'x', x, 'y', y, 'tier', tier, 'plotId', plot_id) ORDER BY token_id)
                FROM aquaterra_rainbow_cells WHERE email = me), '[]'::jsonb));
  END IF;
  RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400);
END $fn$;
