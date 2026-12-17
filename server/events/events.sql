-- AquaTerra "Market News: world events move the Reserve prices" (2026-12-17). One-off migration, safe to run again.
-- Run after farm, industry and craft (it needs every good in aquaterra_crops).
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters, no dollar sign right before a quote,
-- no apostrophes in comments.
--
-- Deferred item 3 (decision of Alexander, 2026-12-17): events change prices.
--  * Every UTC day one new event starts (when fewer than max_active run): a drought, a bumper harvest, a storm
--    that keeps the boats in port, a construction boom, an ore strike, a gold rush and so on. It lasts 1..3 days.
--  * An event moves the Reserve price (aquaterra_farm_price) of its goods by its percent. Several events multiply,
--    the total stays within mult_min..mult_max. Everything that uses the Reserve price follows: selling to the
--    Reserve, trade routes, freight contracts, storm gifts, the Builder Depot.
--  * Market News (/news) shows the events now, the goods they move with the price before and now, and past events.
--  * Events are posted lazily by the first farm webhook call of the day. Nothing is taken from anyone.
-- Reached through the farm webhook: action news (aquaterra_news()).

CREATE TABLE IF NOT EXISTS aquaterra_event_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_event_params (key, value, note) VALUES
  ('max_active', 3, 'Most events at the same time'),
  ('mult_min', 0.5, 'Lowest total price factor of a good'),
  ('mult_max', 2, 'Highest total price factor of a good')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_event_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_event_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_event_types (
  key text PRIMARY KEY,
  grps text[] NOT NULL DEFAULT ARRAY[]::text[],   -- groups of aquaterra_crops
  goods text[] NOT NULL DEFAULT ARRAY[]::text[],  -- single goods
  pct numeric NOT NULL,                           -- price change, percent
  days_min int NOT NULL DEFAULT 1,
  days_max int NOT NULL DEFAULT 3,
  weight int NOT NULL DEFAULT 1
);
INSERT INTO aquaterra_event_types (key, grps, goods, pct, days_min, days_max, weight) VALUES
  ('drought', ARRAY['fruit', 'vegetables', 'grain'], ARRAY[]::text[], 35, 2, 3, 2),
  ('bumper', ARRAY['fruit', 'vegetables', 'grain'], ARRAY[]::text[], -20, 1, 3, 2),
  ('stormsea', ARRAY['sea'], ARRAY[]::text[], 30, 1, 2, 2),
  ('calmsea', ARRAY['sea'], ARRAY[]::text[], -15, 1, 2, 1),
  ('boom', ARRAY[]::text[], ARRAY['bricks', 'concrete', 'materials', 'steel', 'glass'], 30, 2, 3, 2),
  ('orestrike', ARRAY[]::text[], ARRAY['iron', 'copper', 'stone'], -20, 1, 3, 1),
  ('goldrush', ARRAY[]::text[], ARRAY['gold'], 50, 1, 2, 1),
  ('oilglut', ARRAY[]::text[], ARRAY['oil'], -25, 1, 3, 1),
  ('festival', ARRAY['flowers'], ARRAY[]::text[], 40, 1, 2, 1),
  ('frost', ARRAY['plantation'], ARRAY[]::text[], 35, 2, 3, 1),
  ('techfair', ARRAY['crafted'], ARRAY[]::text[], 25, 1, 2, 1),
  ('timber', ARRAY[]::text[], ARRAY['wood', 'clay', 'sand'], -20, 1, 3, 1)
ON CONFLICT (key) DO UPDATE SET grps = EXCLUDED.grps, goods = EXCLUDED.goods, pct = EXCLUDED.pct,
  days_min = EXCLUDED.days_min, days_max = EXCLUDED.days_max, weight = EXCLUDED.weight;

CREATE TABLE IF NOT EXISTS aquaterra_market_events (
  id bigserial PRIMARY KEY,
  kind text NOT NULL REFERENCES aquaterra_event_types (key),
  pct numeric NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS aquaterra_market_events_ends ON aquaterra_market_events (ends_at);

-- Price factor of a good from the events running now (1 when none).
CREATE OR REPLACE FUNCTION aquaterra_price_event(c text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT greatest(aquaterra_event_param('mult_min'), least(aquaterra_event_param('mult_max'),
    COALESCE(exp(sum(ln(1 + e.pct / 100.0))), 1)))
  FROM aquaterra_market_events e JOIN aquaterra_event_types t ON t.key = e.kind
  WHERE e.starts_at <= now() AND e.ends_at > now()
    AND (c = ANY (t.goods) OR (SELECT grp FROM aquaterra_crops WHERE key = c) = ANY (t.grps))
$fn$;

-- Price of a good without events (for Market News).
CREATE OR REPLACE FUNCTION aquaterra_price_base(c text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT round(price * aquaterra_farm_law('farm_price_pct') / 100.0, 3) FROM aquaterra_crops WHERE key = c $fn$;

-- Posts the event of today once (the first call of the day does it).
CREATE OR REPLACE FUNCTION aquaterra_events_post() RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE today timestamptz := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'; t aquaterra_event_types;
BEGIN
  IF EXISTS (SELECT 1 FROM aquaterra_market_events WHERE starts_at = today) THEN RETURN; END IF;
  IF NOT pg_try_advisory_xact_lock(hashtext('aquaterra_events:' || today)) THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_market_events WHERE starts_at = today) THEN RETURN; END IF;
  IF (SELECT count(*) FROM aquaterra_market_events WHERE ends_at > now()) >= aquaterra_event_param('max_active') THEN RETURN; END IF;
  -- a kind not running now, by weight
  SELECT * INTO t FROM aquaterra_event_types x
  WHERE NOT EXISTS (SELECT 1 FROM aquaterra_market_events e WHERE e.kind = x.key AND e.ends_at > now())
  ORDER BY -ln(greatest(random(), 1e-9)) / x.weight LIMIT 1;
  IF t.key IS NULL THEN RETURN; END IF;
  INSERT INTO aquaterra_market_events (kind, pct, starts_at, ends_at)
  VALUES (t.key, t.pct, today, today + make_interval(days => t.days_min + floor(random() * (t.days_max - t.days_min + 1))::int));
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_news_view() RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'now', floor(extract(epoch FROM now())),
    'active', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', e.id, 'kind', e.kind, 'pct', e.pct,
        'starts', floor(extract(epoch FROM e.starts_at)), 'ends', floor(extract(epoch FROM e.ends_at)),
        'goods', (SELECT jsonb_agg(jsonb_build_object('good', c.key, 'base', aquaterra_price_base(c.key), 'price', aquaterra_farm_price(c.key)) ORDER BY c.sort)
          FROM aquaterra_crops c WHERE c.price > 0 AND (c.key = ANY (t.goods) OR c.grp = ANY (t.grps)))) ORDER BY e.starts_at DESC)
      FROM aquaterra_market_events e JOIN aquaterra_event_types t ON t.key = e.kind WHERE e.starts_at <= now() AND e.ends_at > now()), '[]'::jsonb),
    'past', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', e.id, 'kind', e.kind, 'pct', e.pct,
        'starts', floor(extract(epoch FROM e.starts_at)), 'ends', floor(extract(epoch FROM e.ends_at))) ORDER BY e.ends_at DESC)
      FROM (SELECT * FROM aquaterra_market_events WHERE ends_at <= now() ORDER BY ends_at DESC LIMIT 10) e), '[]'::jsonb),
    'nextDay', floor(extract(epoch FROM date_trunc('day', now() AT TIME ZONE 'UTC') + interval '1 day')))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_news(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
BEGIN
  PERFORM aquaterra_events_post();
  RETURN jsonb_build_object('ok', true) || aquaterra_news_view();
END $fn$;

-- The Reserve price follows the events (farm.sql calls aquaterra_price_event when it exists; rerun-safe).
CREATE OR REPLACE FUNCTION aquaterra_farm_price(c text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT round(price * aquaterra_farm_law('farm_price_pct') / 100.0 * aquaterra_price_event(c), 3) FROM aquaterra_crops WHERE key = c $fn$;

-- Route the action and post the day event on every call (patched in place, rerun-safe; farm.sql carries the same lines).
DO $do$
DECLARE src text; anchor text := '-- City Freight: server/freight/freight.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_news(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'news route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Market News, events move prices: server/events/events.sql, same webhook.\n  IF act = ''news'' THEN RETURN aquaterra_news(req); END IF;\n  IF to_regprocedure(''aquaterra_events_post()'') IS NOT NULL THEN PERFORM aquaterra_events_post(); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
