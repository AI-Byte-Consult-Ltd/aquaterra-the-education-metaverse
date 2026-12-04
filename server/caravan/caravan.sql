-- AquaTerra: the Star Caravan, a merchant from another world.
-- One-off migration (never per request). Safe to run again.
-- Needs: economy, governance, arcade (aquaterra_arc_pay), treasury, farm (storehouse, goods), industry and orbit (more goods).
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Zahir al-Najm, an eastern merchant from a world beyond the stars, comes several times a day
--    (the hours in aquaterra_caravan_slots, UTC) and stays caravan_visit_minutes. Nobody needs to wake him:
--    the visit is worked out from the clock, so there is no scheduler to fail.
--  * He buys every good of the storehouse (harvest, sea farms, resources, materials, Orbit goods). Each visit
--    a few goods are wanted and fetch a premium, the rest a fair price around the Reserve price.
--    He pays from the AquaTerra Reserve; the seller pays caravan_tax_pct of it to the State Treasury.
--  * He sells a handful of goods from his holds, always dearer than he buys the same good in that visit,
--    with a limited stock. The buyer pays free Tide to the Reserve and caravan_tax_pct on top as import duty.
--  * Limits so Tide is not printed without end: the demand of each good per visit (worth about
--    caravan_demand_tide), shared by all residents. caravan_purse can cap the Tide one resident gets per
--    visit; 0 = no limit per resident (since 2026-12-04). The State storehouse is not touched.
--  * Prices and goods of a visit come from a hash of the visit id, so everybody sees the same and they never shift.

CREATE TABLE IF NOT EXISTS aquaterra_caravan_slots (
  hour_utc int PRIMARY KEY CHECK (hour_utc BETWEEN 0 AND 23)
);
-- 08:00, 14:00 and 20:00 in Sofia (winter time).
INSERT INTO aquaterra_caravan_slots (hour_utc) SELECT h FROM unnest(ARRAY[6, 12, 18]) h
WHERE NOT EXISTS (SELECT 1 FROM aquaterra_caravan_slots);

CREATE TABLE IF NOT EXISTS aquaterra_caravan_deals (
  id bigserial PRIMARY KEY,
  visit text NOT NULL,
  email text NOT NULL REFERENCES aquaterra_players (email),
  side text NOT NULL CHECK (side IN ('sell', 'buy')),   -- sell: resident sold to the merchant
  good text NOT NULL REFERENCES aquaterra_crops (key),
  qty bigint NOT NULL CHECK (qty > 0),
  price numeric(12, 2) NOT NULL,
  tide bigint NOT NULL,                                   -- gross
  tax bigint NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_caravan_deals_visit ON aquaterra_caravan_deals (visit, good, side);
CREATE INDEX IF NOT EXISTS aquaterra_caravan_deals_email ON aquaterra_caravan_deals (email, id DESC);

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('caravan_visit_minutes', 120, 15, 360, 'Star Caravan: minutes the merchant stays each visit'),
  ('caravan_tax_pct', 10, 0, 50, 'Star Caravan: tax on sales to the merchant and import duty on purchases, to the State Treasury'),
  ('caravan_purse', 0, 0, 100000, 'Star Caravan: most Tide a resident may get from the merchant per visit, 0 = no limit'),
  ('caravan_demand_tide', 1500, 0, 1000000, 'Star Caravan: Tide worth of each good the merchant buys per visit'),
  ('caravan_stock_tide', 800, 0, 1000000, 'Star Caravan: Tide worth of each good the merchant brings per visit'),
  ('caravan_wanted', 4, 0, 20, 'Star Caravan: goods the merchant wants most each visit'),
  ('caravan_offers', 8, 0, 40, 'Star Caravan: goods the merchant sells each visit')
ON CONFLICT (key) DO NOTHING;

-- A number in [0, 1) from a visit, a good and a salt.
CREATE OR REPLACE FUNCTION aquaterra_caravan_rnd(v text, k text, salt text) RETURNS numeric LANGUAGE sql IMMUTABLE AS
$fn$ SELECT (('x' || substr(md5(v || ':' || k || ':' || salt), 1, 8))::bit(32)::bigint)::numeric / 4294967296 $fn$;

-- The visit going on at time t (null between visits): id and start.
CREATE OR REPLACE FUNCTION aquaterra_caravan_at(t timestamptz) RETURNS TABLE (visit text, starts timestamptz, ends timestamptz)
LANGUAGE sql STABLE AS $fn$
  SELECT to_char(s, 'YYYY-MM-DD-HH24'), s, s + make_interval(mins => aquaterra_farm_law('caravan_visit_minutes')::int)
  FROM (SELECT ((d + make_interval(hours => c.hour_utc)) AT TIME ZONE 'utc') AS s
        FROM aquaterra_caravan_slots c, (VALUES ((t AT TIME ZONE 'utc')::date::timestamp), ((t AT TIME ZONE 'utc')::date::timestamp - interval '1 day')) dd (d)) x
  WHERE s <= t AND t < s + make_interval(mins => aquaterra_farm_law('caravan_visit_minutes')::int)
  ORDER BY s DESC LIMIT 1
$fn$;

-- The next visit that starts after time t.
CREATE OR REPLACE FUNCTION aquaterra_caravan_next(t timestamptz) RETURNS timestamptz LANGUAGE sql STABLE AS $fn$
  SELECT min(s) FROM (SELECT ((d + make_interval(hours => c.hour_utc)) AT TIME ZONE 'utc') AS s
    FROM aquaterra_caravan_slots c, (VALUES ((t AT TIME ZONE 'utc')::date::timestamp), ((t AT TIME ZONE 'utc')::date::timestamp + interval '1 day')) dd (d)) x
  WHERE s > t
$fn$;

-- The goods and prices of a visit. buy: what the merchant pays a resident a unit; sell: what he asks a unit
-- (null when he does not sell it this visit). demand / stock: units for the whole visit.
CREATE OR REPLACE FUNCTION aquaterra_caravan_goods(v text) RETURNS TABLE (good text, grp text, source text, base numeric, wanted boolean,
  buy numeric, sell numeric, demand bigint, stock bigint, sort int)
LANGUAGE sql STABLE AS $fn$
  WITH g AS (
    SELECT c.key, c.grp, c.source, c.sort, aquaterra_farm_price(c.key) AS base,
      row_number() OVER (ORDER BY aquaterra_caravan_rnd(v, c.key, 'want')) AS want_rank,
      row_number() OVER (ORDER BY aquaterra_caravan_rnd(v, c.key, 'offer')) AS offer_rank
    FROM aquaterra_crops c WHERE aquaterra_farm_price(c.key) > 0
  ), p AS (
    SELECT g.*, g.want_rank <= aquaterra_farm_law('caravan_wanted') AS w,
      greatest(0.01, round(g.base * CASE WHEN g.want_rank <= aquaterra_farm_law('caravan_wanted')
        THEN 1.4 + 0.4 * aquaterra_caravan_rnd(v, g.key, 'bp') ELSE 0.8 + 0.35 * aquaterra_caravan_rnd(v, g.key, 'bp') END, 2)) AS bp
    FROM g
  )
  SELECT p.key, p.grp, p.source, p.base, p.w, p.bp,
    CASE WHEN p.offer_rank <= aquaterra_farm_law('caravan_offers')
      THEN greatest(round(p.bp * 1.15, 2) + 0.01, round(p.base * (1.15 + 0.5 * aquaterra_caravan_rnd(v, p.key, 'sp')), 2)) END,
    greatest(1, floor(aquaterra_farm_law('caravan_demand_tide') * CASE WHEN p.w THEN 1.5 ELSE 1 END / p.bp))::bigint,
    CASE WHEN p.offer_rank <= aquaterra_farm_law('caravan_offers')
      THEN greatest(1, floor(aquaterra_farm_law('caravan_stock_tide') / p.base))::bigint ELSE 0 END,
    p.sort
  FROM p
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_caravan(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := coalesce(req->>'action', '');
  me text; res jsonb := '{}'::jsonb; vis record; g record;
  v_good text := left(coalesce(req->>'good', ''), 30);
  v_qty bigint; v_have bigint; v_left bigint; v_gross bigint; v_tax bigint; v_pct numeric; v_got bigint; v_cap bigint;
BEGIN
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act NOT IN ('status', 'sell', 'buy') THEN RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400); END IF;
  IF act <> 'status' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  SELECT * INTO vis FROM aquaterra_caravan_at(now());
  v_pct := greatest(0, least(aquaterra_farm_law('caravan_tax_pct'), 50));

  BEGIN
    IF act IN ('sell', 'buy') THEN
      IF vis.visit IS NULL THEN RAISE EXCEPTION 'away'; END IF;
      -- one deal at a time per visit, so limits hold under parallel requests
      PERFORM pg_advisory_xact_lock(hashtext('caravan:' || vis.visit));
      SELECT * INTO g FROM aquaterra_caravan_goods(vis.visit) x WHERE x.good = v_good;
      IF g.good IS NULL THEN RAISE EXCEPTION 'good'; END IF;
      v_qty := CASE WHEN coalesce(req->>'qty', '') ~ '^[0-9]' AND length(req->>'qty') <= 9 AND (req->>'qty') !~ '[^0-9]' THEN (req->>'qty')::bigint END;
      IF v_qty IS NULL OR v_qty < 1 THEN RAISE EXCEPTION 'units'; END IF;
    END IF;

    IF act = 'sell' THEN
      SELECT units INTO v_have FROM aquaterra_farm_barn WHERE email = me AND crop = v_good FOR UPDATE;
      IF coalesce(v_have, 0) < v_qty THEN RAISE EXCEPTION 'nothing'; END IF;
      v_left := g.demand - COALESCE((SELECT sum(qty) FROM aquaterra_caravan_deals WHERE visit = vis.visit AND good = v_good AND side = 'sell'), 0);
      IF v_left < 1 THEN RAISE EXCEPTION 'demand'; END IF;
      v_got := COALESCE((SELECT sum(tide) FROM aquaterra_caravan_deals WHERE visit = vis.visit AND email = me AND side = 'sell'), 0);
      -- what is left in his purse for this resident must buy at least one unit worth a whole TIDE,
      -- otherwise the purse is spent (299 of 300 paid and a unit at 0.9 is a spent purse, not too little)
      -- caravan_purse 0 means no limit per resident (decision of Alexander 2026-12-04), least() skips the null
      v_cap := CASE WHEN aquaterra_farm_law('caravan_purse') > 0
        THEN floor(greatest(0, aquaterra_farm_law('caravan_purse') - v_got) / g.buy)::bigint END;
      IF v_cap IS NOT NULL AND floor(v_cap * g.buy) < 1 THEN RAISE EXCEPTION 'purse'; END IF;
      -- he takes what his demand and the purse of this resident allow, the rest stays in the storehouse
      v_qty := least(v_qty, v_left, v_cap);
      IF v_qty < 1 THEN RAISE EXCEPTION 'purse'; END IF;
      v_gross := floor(v_qty * g.buy)::bigint;
      IF v_gross < 1 THEN RAISE EXCEPTION 'too_little'; END IF;
      v_tax := round(v_gross * v_pct / 100.0)::bigint;
      UPDATE aquaterra_farm_barn SET units = units - v_qty WHERE email = me AND crop = v_good;
      INSERT INTO aquaterra_caravan_deals (visit, email, side, good, qty, price, tide, tax) VALUES (vis.visit, me, 'sell', v_good, v_qty, g.buy, v_gross, v_tax);
      PERFORM aquaterra_arc_pay('treasury', me, v_gross - v_tax, 'caravan', NULL,
        'Star Caravan: sold ' || v_qty || ' ' || v_good || ' to Zahir', me, 'caravan:' || currval('aquaterra_caravan_deals_id_seq'));
      PERFORM aquaterra_arc_pay('treasury', 'state:treasury', v_tax, 'tax', NULL, 'Star Caravan tax', me, 'caravan:tax:' || currval('aquaterra_caravan_deals_id_seq'));
      res := jsonb_build_object('sold', v_qty, 'good', v_good, 'tide', v_gross - v_tax, 'tax', v_tax);

    ELSIF act = 'buy' THEN
      IF g.sell IS NULL THEN RAISE EXCEPTION 'not_sold'; END IF;
      v_left := g.stock - COALESCE((SELECT sum(qty) FROM aquaterra_caravan_deals WHERE visit = vis.visit AND good = v_good AND side = 'buy'), 0);
      IF v_left < 1 THEN RAISE EXCEPTION 'stock'; END IF;
      v_qty := least(v_qty, v_left);
      v_gross := ceil(v_qty * g.sell)::bigint;
      v_tax := round(v_gross * v_pct / 100.0)::bigint;
      IF aquaterra_arc_free(me) < v_gross + v_tax THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_caravan_deals (visit, email, side, good, qty, price, tide, tax) VALUES (vis.visit, me, 'buy', v_good, v_qty, g.sell, v_gross, v_tax);
      PERFORM aquaterra_arc_pay(me, 'treasury', v_gross, 'caravan', NULL,
        'Star Caravan: bought ' || v_qty || ' ' || v_good || ' from Zahir', me, 'caravan:' || currval('aquaterra_caravan_deals_id_seq'));
      PERFORM aquaterra_arc_pay(me, 'state:treasury', v_tax, 'tax', NULL, 'Star Caravan import duty', me, 'caravan:tax:' || currval('aquaterra_caravan_deals_id_seq'));
      PERFORM aquaterra_farm_put(me, v_good, v_qty);
      res := jsonb_build_object('bought', v_qty, 'good', v_good, 'tide', v_gross, 'tax', v_tax);
    END IF;

    res := res || jsonb_build_object('now', floor(extract(epoch FROM now())),
      'here', vis.visit IS NOT NULL, 'visit', vis.visit,
      'arrived', floor(extract(epoch FROM vis.starts)), 'leaves', floor(extract(epoch FROM vis.ends)),
      'next', floor(extract(epoch FROM aquaterra_caravan_next(now()))),
      'slots', (SELECT jsonb_agg(hour_utc ORDER BY hour_utc) FROM aquaterra_caravan_slots),
      'laws', jsonb_build_object('taxPct', v_pct, 'purse', aquaterra_farm_law('caravan_purse'), 'minutes', aquaterra_farm_law('caravan_visit_minutes')));
    IF vis.visit IS NOT NULL THEN
      res := res || jsonb_build_object('goods', COALESCE((SELECT jsonb_agg(jsonb_build_object('key', x.good, 'group', x.grp, 'source', x.source,
          'base', x.base, 'wanted', x.wanted, 'buy', x.buy, 'sell', x.sell,
          'demandLeft', greatest(0, x.demand - COALESCE((SELECT sum(qty) FROM aquaterra_caravan_deals d WHERE d.visit = vis.visit AND d.good = x.good AND d.side = 'sell'), 0)),
          'stockLeft', greatest(0, x.stock - COALESCE((SELECT sum(qty) FROM aquaterra_caravan_deals d WHERE d.visit = vis.visit AND d.good = x.good AND d.side = 'buy'), 0)))
        ORDER BY x.wanted DESC, x.sort) FROM aquaterra_caravan_goods(vis.visit) x), '[]'::jsonb),
        'traders', (SELECT count(DISTINCT email) FROM aquaterra_caravan_deals WHERE visit = vis.visit));
    END IF;
    IF me IS NOT NULL THEN
      res := res || jsonb_build_object('free', aquaterra_arc_free(me),
        'store', COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0), '{}'::jsonb),
        'gotThisVisit', COALESCE((SELECT sum(tide) FROM aquaterra_caravan_deals WHERE visit = vis.visit AND email = me AND side = 'sell'), 0),
        'deals', COALESCE((SELECT jsonb_agg(jsonb_build_object('side', d.side, 'good', d.good, 'qty', d.qty, 'price', d.price, 'tide', d.tide, 'tax', d.tax, 'at', d.at) ORDER BY d.id DESC)
          FROM (SELECT * FROM aquaterra_caravan_deals WHERE email = me ORDER BY id DESC LIMIT 15) d), '[]'::jsonb));
    END IF;
    RETURN jsonb_build_object('ok', true) || res;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 400);
  END;
END $fn$;
