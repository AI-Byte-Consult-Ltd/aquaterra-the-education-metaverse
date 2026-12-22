-- AquaTerra 1.7.0: farms that grow. One-off migration (never per request). Safe to run again.
-- Run after farm.sql (and city, industry when they are installed), then load the neighbours:
--   SELECT aquaterra_farm_near_sync(<public/world/farm-neighbours.json>);
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Plant all: one crop on every free plot it fits, as far as the free Tide goes. One payment, one log row a field.
--  * One farm: fields of one resident on plots that share a border grow together. Every field after the first
--    adds farm_group_pct percent to the harvest of all of them, up to farm_group_max_pct. The bonus is fixed in the
--    units of the field while it grows (rounded up) and never goes down, so the order of harvesting does not matter.
--  * Rare crops: saffron, vanilla, truffles and pearls. Dear seeds, a harvest worth three times the seed (common
--    crops: twice), at most farm_rare_max rare fields a resident at a time.
--  * Harvest orders: every UTC day each resident with farmland gets farm_orders_day orders of their own, sized to
--    their land and open for farm_order_hours. The Reserve pays farm_order_bonus_pct percent of its price, as
--    income (income tax), outside the daily cap of plain Reserve sales. Farmland counts up to farm_order_tiles
--    tiles, so a very large estate gets no larger orders.

ALTER TABLE aquaterra_crops ADD COLUMN IF NOT EXISTS rare boolean NOT NULL DEFAULT false;
INSERT INTO aquaterra_crops (key, grp, hours, seed_per_tile, yield_per_tile, price, sort, water, rare) VALUES
  ('saffron', 'flowers', 24, 1.20, 1, 3.60, 14, false, true),
  ('truffle', 'vegetables', 48, 2.40, 1, 7.20, 34, false, true),
  ('vanilla', 'plantation', 36, 1.80, 1, 5.40, 52, false, true),
  ('pearl', 'sea', 48, 1.00, 1, 3.00, 63, true, true)
ON CONFLICT (key) DO NOTHING;

ALTER TABLE aquaterra_farm_fields ADD COLUMN IF NOT EXISTS bonus_pct int NOT NULL DEFAULT 0;

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('farm_group_pct', 5, 0, 50, 'Farms: extra harvest for every further field that borders the farm, %'),
  ('farm_group_max_pct', 25, 0, 100, 'Farms: largest extra harvest of one farm, %'),
  ('farm_rare_max', 3, 0, 100, 'Farms: rare crops a resident may grow at a time, fields'),
  ('farm_orders_day', 3, 0, 6, 'Harvest orders: orders a farmer gets each day'),
  ('farm_order_bonus_pct', 300, 100, 1000, 'Harvest orders: pay per unit, % of the Reserve price'),
  ('farm_order_hours', 48, 24, 168, 'Harvest orders: hours an order stays open'),
  ('farm_order_tiles', 120, 1, 10000, 'Harvest orders: most tiles of farmland that count for the size of an order')
ON CONFLICT (key) DO NOTHING;

-- Plots that share a border, both ways. The world generator knows them: public/world/farm-neighbours.json,
-- rows [plot, neighbour, neighbour, ...] with every pair once.
CREATE TABLE IF NOT EXISTS aquaterra_farm_near (
  plot_id int NOT NULL,
  near int NOT NULL,
  PRIMARY KEY (plot_id, near)
);
CREATE OR REPLACE FUNCTION aquaterra_farm_near_sync(j jsonb) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE k bigint;
BEGIN
  IF jsonb_typeof(j->'near') IS DISTINCT FROM 'array' OR jsonb_array_length(j->'near') < 1 THEN RAISE EXCEPTION 'near'; END IF;
  DELETE FROM aquaterra_farm_near;
  INSERT INTO aquaterra_farm_near (plot_id, near)
  SELECT p.a, p.b FROM (
    SELECT (r->>0)::int AS x, v::int AS y FROM jsonb_array_elements(j->'near') r, jsonb_array_elements_text(r - 0) v) e
    CROSS JOIN LATERAL (VALUES (e.x, e.y), (e.y, e.x)) AS p(a, b)
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS k = ROW_COUNT;
  RETURN k;
END $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_farm_jobs (
  id bigserial PRIMARY KEY,
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  day date NOT NULL,
  slot int NOT NULL,
  crop text NOT NULL REFERENCES aquaterra_crops (key),
  qty bigint NOT NULL CHECK (qty > 0),
  reward bigint NOT NULL CHECK (reward > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  done_at timestamptz,
  UNIQUE (email, day, slot)
);

-- Fields that touch are one farm: give every growing field of the farm its bonus.
CREATE OR REPLACE FUNCTION aquaterra_farm_group(who text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE s int; farm int[]; seen int[] := '{}'; v_pct int;
BEGIN
  FOR s IN SELECT plot_id FROM aquaterra_farm_fields WHERE owner = who ORDER BY plot_id LOOP
    CONTINUE WHEN s = ANY (seen);
    WITH RECURSIVE c(id) AS (
      SELECT s UNION
      SELECT n.near FROM c JOIN aquaterra_farm_near n ON n.plot_id = c.id
        JOIN aquaterra_farm_fields f ON f.plot_id = n.near AND f.owner = who
        JOIN aquaterra_plot_owners o ON o.plot_id = n.near AND o.owner = who)
    SELECT array_agg(id) INTO farm FROM c;
    seen := seen || farm;
    v_pct := least(aquaterra_farm_law('farm_group_max_pct'), (cardinality(farm) - 1) * aquaterra_farm_law('farm_group_pct'))::int;
    UPDATE aquaterra_farm_fields f SET bonus_pct = v_pct,
      units = greatest(f.units, ceil(aquaterra_farm_yield(f.crop, p.tiles) * (100 + v_pct) / 100.0)::bigint)
    FROM aquaterra_plots p WHERE p.id = f.plot_id AND f.plot_id = ANY (farm) AND f.ready_at > now() AND f.bonus_pct < v_pct;
  END LOOP;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_farm_rare_count(who text) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT count(*)::int FROM aquaterra_farm_fields f JOIN aquaterra_crops c ON c.key = f.crop AND c.rare WHERE f.owner = who $fn$;

-- The harvest orders of today for one farmer, made on the first visit of the day.
CREATE OR REPLACE FUNCTION aquaterra_farm_jobs_make(who text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE d date := (now() AT TIME ZONE 'utc')::date; s int; land int; sea int; t int; c record; used text[] := '{}'; v_qty bigint; v_rare boolean;
BEGIN
  IF EXISTS (SELECT 1 FROM aquaterra_farm_jobs WHERE email = who AND day = d) THEN RETURN; END IF;
  SELECT COALESCE(sum(p.tiles) FILTER (WHERE NOT aquaterra_farm_water(p.id)), 0), COALESCE(sum(p.tiles) FILTER (WHERE aquaterra_farm_water(p.id)), 0)
  INTO land, sea FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id
  WHERE o.owner = who AND aquaterra_farm_block(p.id) IS NULL;
  FOR s IN 1 .. aquaterra_farm_law('farm_orders_day')::int LOOP
    -- every third order is for the sea when there is a sea farm, every second one of the rest may ask for a rare crop
    t := CASE WHEN land = 0 OR (sea > 0 AND s % 3 = 0) THEN sea ELSE land END;
    CONTINUE WHEN t < 1;
    v_rare := s % 3 = 2 AND aquaterra_farm_law('farm_rare_max') > 0 AND abs(hashtext(who || ':rare:' || d)) % 3 = 0;
    SELECT x.key, x.yield_per_tile, aquaterra_farm_price(x.key) AS price INTO c FROM aquaterra_crops x
    WHERE x.source = 'farm' AND x.water = (land = 0 OR (sea > 0 AND s % 3 = 0)) AND x.rare = v_rare AND NOT (x.key = ANY (used))
      AND x.hours <= CASE WHEN v_rare THEN 36 WHEN s % 3 = 1 THEN 12 ELSE 24 END AND aquaterra_farm_price(x.key) > 0
    ORDER BY hashtext(who || ':' || d || ':' || s || ':' || x.key) LIMIT 1;
    CONTINUE WHEN c.key IS NULL;
    used := used || c.key::text;
    v_qty := greatest(1, floor(c.yield_per_tile * least(t, aquaterra_farm_law('farm_order_tiles')) / 4.0))::bigint;
    INSERT INTO aquaterra_farm_jobs (email, day, slot, crop, qty, reward, expires_at)
    VALUES (who, d, s, c.key, v_qty, greatest(1, round(v_qty * c.price * aquaterra_farm_law('farm_order_bonus_pct') / 100.0))::bigint,
      now() + make_interval(hours => aquaterra_farm_law('farm_order_hours')::int))
    ON CONFLICT (email, day, slot) DO NOTHING;
  END LOOP;
END $fn$;

-- What the farm page shows besides the fields: orders, rules, workers, land next door that nobody owns.
CREATE OR REPLACE FUNCTION aquaterra_farm_growth(who text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE staff jsonb;
BEGIN
  PERFORM aquaterra_farm_jobs_make(who);
  IF to_regprocedure('aquaterra_city_people(text)') IS NOT NULL THEN
    staff := jsonb_build_object('people', aquaterra_city_people(who), 'jobs', aquaterra_city_jobs_total(who), 'output', aquaterra_farm_harvest_staff(who));
  END IF;
  RETURN jsonb_build_object(
    'groupPct', aquaterra_farm_law('farm_group_pct'), 'groupMaxPct', aquaterra_farm_law('farm_group_max_pct'),
    'rareMax', aquaterra_farm_law('farm_rare_max'), 'rareNow', aquaterra_farm_rare_count(who), 'staff', staff,
    'orders', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', j.id, 'crop', j.crop, 'qty', j.qty, 'reward', j.reward, 'expiresAt', j.expires_at,
        'have', COALESCE((SELECT b.units FROM aquaterra_farm_barn b WHERE b.email = who AND b.crop = j.crop), 0)) ORDER BY j.expires_at, j.slot)
      FROM aquaterra_farm_jobs j WHERE j.email = who AND j.done_at IS NULL AND j.expires_at > now()), '[]'::jsonb),
    'nextDoor', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', x.id, 'address', x.address, 'tiles', x.tiles, 'touches', x.k) ORDER BY x.k DESC, x.price, x.id)
      FROM (SELECT p.id, p.address, p.tiles, p.price, count(*) AS k FROM aquaterra_plot_owners o JOIN aquaterra_farm_near n ON n.plot_id = o.plot_id
          JOIN aquaterra_plots p ON p.id = n.near
        WHERE o.owner = who AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners q WHERE q.plot_id = n.near)
          AND aquaterra_farm_block(o.plot_id) IS NULL AND aquaterra_farm_block(n.near) IS NULL
        GROUP BY p.id, p.address, p.tiles, p.price ORDER BY k DESC, p.price, p.id LIMIT 4) x), '[]'::jsonb));
END $fn$;

-- plantall {crop} | farmorder {orderId}. Reached through aquaterra_farm; answers with the farm of the resident.
CREATE OR REPLACE FUNCTION aquaterra_farm_plus(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := coalesce(req->>'action', ''); me text; res jsonb; c aquaterra_crops; p record; j aquaterra_farm_jobs;
  v_free bigint; v_seed bigint; v_paid bigint := 0; v_n int := 0; v_skip int := 0; v_room int; oid bigint;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    IF act = 'plantall' THEN
      SELECT * INTO c FROM aquaterra_crops WHERE key = req->>'crop' AND source = 'farm';
      IF c.key IS NULL THEN RAISE EXCEPTION 'crop'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      v_free := aquaterra_arc_free(me);
      v_room := CASE WHEN c.rare THEN aquaterra_farm_law('farm_rare_max')::int - aquaterra_farm_rare_count(me) END;
      IF v_room < 1 THEN RAISE EXCEPTION 'rare_limit'; END IF;
      FOR p IN SELECT pl.id, pl.tiles FROM aquaterra_plot_owners o JOIN aquaterra_plots pl ON pl.id = o.plot_id
          WHERE o.owner = me AND aquaterra_farm_water(pl.id) = c.water AND aquaterra_farm_block(pl.id) IS NULL
            AND NOT EXISTS (SELECT 1 FROM aquaterra_farm_fields f WHERE f.plot_id = pl.id AND f.owner = me)
          ORDER BY pl.tiles DESC, pl.id FOR UPDATE OF o LOOP
        v_seed := aquaterra_farm_seed(c.key, p.tiles);
        IF v_paid + v_seed > v_free OR v_n >= v_room THEN v_skip := v_skip + 1; CONTINUE; END IF;
        DELETE FROM aquaterra_farm_fields WHERE plot_id = p.id;   -- left by an earlier owner
        INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, ready_at)
        VALUES (p.id, me, c.key, aquaterra_farm_yield(c.key, p.tiles), v_seed, now() + make_interval(hours => c.hours));
        INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id, units, tide) VALUES (me, 'plant', c.key, p.id, 0, v_seed);
        v_paid := v_paid + v_seed; v_n := v_n + 1;
      END LOOP;
      IF v_n = 0 THEN
        IF v_skip > 0 THEN RAISE EXCEPTION 'insufficient'; END IF;
        RAISE EXCEPTION 'no_free';
      END IF;
      PERFORM aquaterra_arc_pay(me, 'treasury', v_paid, 'farm_seed', NULL, 'Farm: ' || c.key || ' seeds for ' || v_n || ' fields', me,
        'farm:seed:all:' || me || ':' || extract(epoch FROM clock_timestamp()));
      PERFORM aquaterra_farm_group(me);
      res := jsonb_build_object('plantedAll', v_n, 'skipped', v_skip, 'seed', v_paid);

    ELSIF act = 'farmorder' THEN
      oid := CASE WHEN coalesce(req->>'orderId', '') ~ '^[0-9]' AND length(req->>'orderId') <= 15 AND (req->>'orderId') !~ '[^0-9]' THEN (req->>'orderId')::bigint END;
      SELECT * INTO j FROM aquaterra_farm_jobs WHERE id = oid AND email = me FOR UPDATE;
      IF j.id IS NULL OR j.done_at IS NOT NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF j.expires_at <= now() THEN RAISE EXCEPTION 'expired'; END IF;
      UPDATE aquaterra_farm_barn SET units = units - j.qty WHERE email = me AND crop = j.crop AND units >= j.qty;
      IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
      UPDATE aquaterra_farm_jobs SET done_at = now() WHERE id = j.id;
      PERFORM aquaterra_arc_pay('treasury', me, j.reward, 'income', NULL, 'Harvest order: ' || j.qty || ' ' || j.crop, me, 'farm:job:' || j.id);
      INSERT INTO aquaterra_farm_log (email, kind, crop, units, tide) VALUES (me, 'farmorder', j.crop, j.qty, j.reward);
      res := jsonb_build_object('orderPaid', j.reward, 'good', j.crop, 'units', j.qty);
    ELSE
      RAISE EXCEPTION 'action';
    END IF;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', CASE SQLERRM WHEN 'not_found' THEN 404 ELSE 400 END);
  END;
  RETURN aquaterra_farm(jsonb_build_object('action', 'me', 'session', req->>'session')) || res;
END $fn$;

-- Hook the live aquaterra_farm(): it is newer than farm.sql in places, so only these lines are added. After a new run of farm.sql run this file again.
DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure); i int; a text; b text;
  hooks text[] := ARRAY[
    '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN',
    '  -- Plant all and harvest orders: server/farm/growth.sql, same webhook.' || chr(10)
      || '  IF act IN (''plantall'', ''farmorder'') THEN RETURN aquaterra_farm_plus(req); END IF;' || chr(10)
      || '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN',
    'IS DISTINCT FROM aquaterra_farm_water(pid) THEN RAISE EXCEPTION ''place''; END IF;',
    'IS DISTINCT FROM aquaterra_farm_water(pid) THEN RAISE EXCEPTION ''place''; END IF;' || chr(10)
      || '      IF (SELECT rare FROM aquaterra_crops WHERE key = v_crop) AND aquaterra_farm_rare_count(me) >= aquaterra_farm_law(''farm_rare_max'') THEN RAISE EXCEPTION ''rare_limit''; END IF;',
    '      res := jsonb_build_object(''planted'', pid, ''seed'', v_seed);',
    '      PERFORM aquaterra_farm_group(me);' || chr(10) || '      res := jsonb_build_object(''planted'', pid, ''seed'', v_seed);',
    '''source'', c.source, ''hours'', c.hours,',
    '''source'', c.source, ''rare'', c.rare, ''hours'', c.hours,',
    '''units'', ff.units, ''plantedAt''',
    '''units'', ff.units, ''bonusPct'', ff.bonus_pct, ''plantedAt''',
    '''balance'', aquaterra_balance(me), ''free'', aquaterra_arc_free(me));',
    '''growth'', aquaterra_farm_growth(me), ''balance'', aquaterra_balance(me), ''free'', aquaterra_arc_free(me));'];
BEGIN
  IF position('aquaterra_farm_plus' IN def) > 0 THEN RETURN; END IF;
  FOR i IN 1 .. array_length(hooks, 1) / 2 LOOP
    a := hooks[2 * i - 1]; b := hooks[2 * i];
    IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'aquaterra_farm changed: hook % not found once', i; END IF;
    def := replace(def, a, b);
  END LOOP;
  EXECUTE def;
END $do$;
