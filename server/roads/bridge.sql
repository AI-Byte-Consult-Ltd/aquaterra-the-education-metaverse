-- The Bridge to Terra Incognita can be bought. One-off migration, safe to run again.
-- Needs: roads.sql, travel.sql (with boats.sql), limits.sql; agency.sql and storm.sql if they are there.
--
--  * The bridge is a road like the others in aquaterra_roads (road:3-51, Skyport to Hidden Bay), kind bridge.
--  * Price: the law road_bridge_price, 156250 TIDE = 500 EUR at the 25 000 TIDE pack (79.99 EUR).
--  * A crossing costs the car fare plus the toll (travel param bridge_base, 10 TIDE). The trigger on trips that
--    pays the owners of roads pays the owner of the bridge too: fare and toll less the travel tax.
--  * No wear and no repairs, a storm does not touch it, it never returns to the state.
--  * Bought from anywhere, and not counted in the roads one resident may own.
-- Deployed functions are patched in place (they carry later patches); a missing anchor stops the migration.

ALTER TABLE aquaterra_roads ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'road';

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('road_bridge_price', 156250, 0, 10000000, 'Bridge to Terra Incognita: price while the state owns it, TIDE')
ON CONFLICT (key) DO NOTHING;
INSERT INTO aquaterra_travel_params (key, value, note) VALUES
  ('bridge_base', 10, 'Bridge to Terra Incognita: toll per crossing by car, on top of the fare')
ON CONFLICT (key) DO NOTHING;

-- toll of one leg of a trip
CREATE OR REPLACE FUNCTION aquaterra_bridge_toll(m text, d1 int, d2 int) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT CASE WHEN m = 'car' AND least(d1, d2) = 3 AND greatest(d1, d2) = 51
  THEN COALESCE((SELECT value FROM aquaterra_travel_params WHERE key = 'bridge_base'), 0) ELSE 0 END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_road_cond(r aquaterra_roads) RETURNS numeric LANGUAGE sql STABLE AS
$fn$
  SELECT CASE WHEN r.kind = 'bridge' THEN 100
    ELSE greatest(0, round(r.cond - extract(epoch FROM now() - r.cond_at) / 86400 * aquaterra_road_law('road_decay_day_pct'), 3)) END
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_road_json(r aquaterra_roads, me text) RETURNS jsonb LANGUAGE sql STABLE AS
$fn$
  SELECT jsonb_build_object('id', r.id, 'a', r.a, 'b', r.b, 'dist', r.dist, 'name', r.name, 'price', r.price,
    'owner', CASE WHEN r.owner IS NULL THEN NULL ELSE aquaterra_name(r.owner) END, 'mine', r.owner IS NOT NULL AND r.owner = me,
    'cond', round(aquaterra_road_cond(r), 1), 'repairCost', aquaterra_road_repair_cost(r),
    'trips', r.trips, 'revenue', r.revenue, 'repairs', r.repairs, 'boughtAt', r.bought_at,
    'kind', r.kind, 'fare', f.v, 'income', f.v - aquaterra_travel_tax(f.v))
  FROM (SELECT aquaterra_travel_fare('car', r.dist) + aquaterra_bridge_toll('car', r.a, r.b) AS v) f
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_roads_sync() RETURNS int LANGUAGE plpgsql AS
$fn$
DECLARE k int;
BEGIN
  INSERT INTO aquaterra_roads (id, a, b, dist, name, price, kind)
  SELECT 'road:' || r.a || '-' || r.b, r.a, r.b, r.dist,
    CASE WHEN x.bridge THEN 'Bridge to Terra Incognita' ELSE left(COALESCE(da.name, '?') || ' – ' || COALESCE(db.name, '?') || ' Road', 120) END,
    CASE WHEN x.bridge THEN aquaterra_road_law('road_bridge_price')
      ELSE aquaterra_road_law('road_price_base') + aquaterra_road_law('road_price_per_tile') * r.dist END::bigint,
    CASE WHEN x.bridge THEN 'bridge' ELSE 'road' END
  FROM aquaterra_travel_routes r
  CROSS JOIN LATERAL (SELECT r.a = 3 AND r.b = 51 AS bridge) x
  LEFT JOIN aquaterra_districts da ON da.id = r.a
  LEFT JOIN aquaterra_districts db ON db.id = r.b
  WHERE r.mode = 'car'
  ON CONFLICT (id) DO UPDATE SET dist = EXCLUDED.dist, name = EXCLUDED.name, kind = EXCLUDED.kind, synced_at = now(),
    price = CASE WHEN aquaterra_roads.owner IS NULL THEN EXCLUDED.price ELSE aquaterra_roads.price END;
  GET DIAGNOSTICS k = ROW_COUNT;
  RETURN k;
END $fn$;

DO $do$
DECLARE
  p record; src text;
BEGIN
  FOR p IN SELECT * FROM (VALUES
    -- the toll goes into the fare of the leg, so the tax and the pay of the owner follow by themselves
    ('aquaterra_travel', true, 'f := aquaterra_travel_fare(m, d);', 'f := aquaterra_travel_fare(m, d) + aquaterra_bridge_toll(m, cur, nxt);'),
    ('aquaterra_roads', true, 'IF here IS DISTINCT FROM r.a AND here IS DISTINCT FROM r.b THEN', 'IF r.kind <> ''bridge'' AND here IS DISTINCT FROM r.a AND here IS DISTINCT FROM r.b THEN'),
    ('aquaterra_roads', true, 'IF (SELECT count(*) FROM aquaterra_roads WHERE owner = me) >=', 'IF r.kind <> ''bridge'' AND (SELECT count(*) FROM aquaterra_roads WHERE owner = me AND kind <> ''bridge'') >='),
    ('aquaterra_agency', false, 'IF l.kind = ''road'' AND (SELECT count(*) FROM aquaterra_roads WHERE owner = me) >=', 'IF l.kind = ''road'' AND l.ref <> ''road:3-51'' AND (SELECT count(*) FROM aquaterra_roads WHERE owner = me AND kind <> ''bridge'') >='),
    ('aquaterra_storm_roads', false, 'WHERE r.owner IS NOT NULL AND %s IN (r.a, r.b)', 'WHERE r.owner IS NOT NULL AND r.kind <> ''''bridge'''' AND %s IN (r.a, r.b)')
  ) AS t(fn, must, a, b) LOOP
    src := (SELECT pg_get_functiondef(oid) FROM pg_proc WHERE proname = p.fn AND pronamespace = 'public'::regnamespace);
    IF src IS NULL AND NOT p.must THEN CONTINUE; END IF;
    IF src IS NOT NULL AND position(p.b IN src) > 0 THEN CONTINUE; END IF; -- patched before
    IF src IS NULL OR position(p.a IN src) = 0 THEN RAISE EXCEPTION 'bridge.sql: % has no anchor: %', p.fn, p.a; END IF;
    EXECUTE replace(src, p.a, p.b);
  END LOOP;
END $do$;

-- the road over the bridge (the hourly travel sync keeps it from travel.json) and its row in the roads
INSERT INTO aquaterra_travel_routes (mode, a, b, dist)
SELECT 'car', 3, 51, 103 WHERE (SELECT count(*) FROM aquaterra_districts WHERE id IN (3, 51)) = 2
ON CONFLICT (mode, a, b) DO UPDATE SET dist = EXCLUDED.dist;
SELECT aquaterra_roads_sync();
