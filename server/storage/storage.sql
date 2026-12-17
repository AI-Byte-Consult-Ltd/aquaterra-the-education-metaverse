-- AquaTerra "Storehouse rent and warehouses" (2026-12-17). One-off migration, safe to run again.
-- Run after economy, treasury, farm, statestock and freight.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters, no dollar sign right before a quote,
-- no apostrophes in comments.
--
-- Deferred item 2 (decision of Alexander, 2026-12-17): storage is not free without end.
--  * Every resident keeps storage_free units in the storehouse for free (all goods together), plus
--    warehouse_units for every warehouse they own.
--  * Above that, rent: fee_per_1000 TIDE a day for every 1000 units (or part) over the space, to the State Treasury.
--  * Rent is settled lazily, at most once an hour, on any call of the farm webhook by the resident (and on the
--    Freight page): days since the last settlement (at most max_days) x the rent of the stock now.
--    Rent starts when this migration runs: nothing is charged for the time before.
--  * When free TIDE does not cover the rent, the rest is paid in goods: units of the largest stock worth the rest
--    at the Reserve price go to the State storehouse (aquaterra_state_stock). Nothing else is taken.
--  * Warehouses: bought for warehouse_price x (number owned + 1) TIDE to the State Treasury, at most
--    warehouse_max. They only add space.
-- Reached through the farm webhook: actions storage | warehousebuy (aquaterra_storage()).

CREATE TABLE IF NOT EXISTS aquaterra_storage_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_storage_params (key, value, note) VALUES
  ('storage_free', 5000, 'Units every resident keeps in the storehouse for free'),
  ('fee_per_1000', 2, 'Rent: TIDE a day for every 1000 units (or part) over the free space'),
  ('warehouse_units', 5000, 'Extra space of one warehouse, units'),
  ('warehouse_price', 400, 'Price of the first warehouse, TIDE (the n-th costs n times as much)'),
  ('warehouse_max', 10, 'Warehouses one resident may own'),
  ('max_days', 7, 'Most days of rent settled at once')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_storage_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_storage_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_storage (
  email text PRIMARY KEY,
  warehouses int NOT NULL DEFAULT 0,
  settled_at timestamptz NOT NULL DEFAULT now(),
  paid_tide bigint NOT NULL DEFAULT 0,       -- rent paid in TIDE since the start
  paid_goods numeric NOT NULL DEFAULT 0      -- rent paid in goods (TIDE value) since the start
);

CREATE OR REPLACE FUNCTION aquaterra_storage_used(who text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT sum(units) FROM aquaterra_farm_barn WHERE email = who), 0)::bigint $fn$;

CREATE OR REPLACE FUNCTION aquaterra_storage_space(who text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT (aquaterra_storage_param('storage_free') + COALESCE((SELECT warehouses FROM aquaterra_storage WHERE email = who), 0)
  * aquaterra_storage_param('warehouse_units'))::bigint $fn$;

-- Rent a day for this stock.
CREATE OR REPLACE FUNCTION aquaterra_storage_rent(who text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT (ceil(greatest(0, aquaterra_storage_used(who) - aquaterra_storage_space(who)) / 1000.0) * aquaterra_storage_param('fee_per_1000'))::bigint $fn$;

-- Settles the rent of a resident (at most once an hour). Returns TIDE value charged.
CREATE OR REPLACE FUNCTION aquaterra_storage_tick(who text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE st aquaterra_storage; v_days numeric; v_due bigint; v_cash bigint; v_rest numeric; g record; v_take bigint; v_price numeric;
BEGIN
  IF who IS NULL THEN RETURN 0; END IF;
  INSERT INTO aquaterra_storage (email) VALUES (who) ON CONFLICT DO NOTHING;
  SELECT * INTO st FROM aquaterra_storage WHERE email = who FOR UPDATE SKIP LOCKED;
  IF st.email IS NULL OR st.settled_at > now() - interval '1 hour' THEN RETURN 0; END IF;
  v_days := least(aquaterra_storage_param('max_days'), extract(epoch FROM now() - st.settled_at) / 86400.0);
  v_due := floor(aquaterra_storage_rent(who) * v_days)::bigint;
  UPDATE aquaterra_storage SET settled_at = now() WHERE email = who;
  IF v_due < 1 THEN RETURN 0; END IF;
  v_cash := least(v_due, greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who)));
  IF v_cash > 0 THEN
    INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
    PERFORM aquaterra_move(who, 'state:treasury', v_cash, 'storage', NULL, 'Storehouse rent', who);
  END IF;
  v_rest := v_due - v_cash;
  -- the rest in goods, largest stock first
  FOR g IN SELECT crop, units FROM aquaterra_farm_barn WHERE email = who AND units > 0 ORDER BY units DESC LOOP
    EXIT WHEN v_rest <= 0;
    v_price := COALESCE(aquaterra_farm_price(g.crop), 0);
    CONTINUE WHEN v_price <= 0;
    v_take := least(g.units, ceil(v_rest / v_price)::bigint);
    UPDATE aquaterra_farm_barn SET units = units - v_take WHERE email = who AND crop = g.crop;
    IF to_regprocedure('aquaterra_state_stock_put(text,bigint,text,text,text)') IS NOT NULL THEN
      PERFORM aquaterra_state_stock_put(g.crop, v_take, 'storage_rent', who, NULL);
    END IF;
    v_rest := v_rest - v_take * v_price;
    UPDATE aquaterra_storage SET paid_goods = paid_goods + v_take * v_price WHERE email = who;
  END LOOP;
  UPDATE aquaterra_storage SET paid_tide = paid_tide + v_cash WHERE email = who;
  RETURN v_due;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_storage_view(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'rules', jsonb_build_object('free', aquaterra_storage_param('storage_free'), 'feePer1000', aquaterra_storage_param('fee_per_1000'),
      'warehouseUnits', aquaterra_storage_param('warehouse_units'), 'warehousePrice', aquaterra_storage_param('warehouse_price'),
      'warehouseMax', aquaterra_storage_param('warehouse_max')),
    'me', CASE WHEN me IS NULL THEN NULL ELSE jsonb_build_object(
      'used', aquaterra_storage_used(me), 'space', aquaterra_storage_space(me), 'rent', aquaterra_storage_rent(me),
      'warehouses', COALESCE(s.warehouses, 0), 'paidTide', COALESCE(s.paid_tide, 0), 'paidGoods', round(COALESCE(s.paid_goods, 0), 2),
      'nextPrice', ((COALESCE(s.warehouses, 0) + 1) * aquaterra_storage_param('warehouse_price'))::bigint,
      'goods', COALESCE((SELECT jsonb_agg(jsonb_build_object('good', b.crop, 'units', b.units, 'price', aquaterra_farm_price(b.crop)) ORDER BY b.units DESC)
        FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0), '[]'::jsonb)) END)
  FROM (SELECT 1) one LEFT JOIN aquaterra_storage s ON s.email = me
$fn$;

-- req: {action: storage | warehousebuy, session}
CREATE OR REPLACE FUNCTION aquaterra_storage(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := COALESCE(req->>'action', ''); me text; v_n int; v_price bigint; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'storage' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    PERFORM aquaterra_storage_tick(me);
    IF act = 'warehousebuy' THEN
      INSERT INTO aquaterra_storage (email) VALUES (me) ON CONFLICT DO NOTHING;
      SELECT warehouses INTO v_n FROM aquaterra_storage WHERE email = me FOR UPDATE;
      IF v_n >= aquaterra_storage_param('warehouse_max') THEN RAISE EXCEPTION 'limit'; END IF;
      v_price := ((v_n + 1) * aquaterra_storage_param('warehouse_price'))::bigint;
      IF greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)) < v_price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_price, 'warehouse', NULL, 'Warehouse ' || (v_n + 1), me);
      UPDATE aquaterra_storage SET warehouses = warehouses + 1 WHERE email = me;
      res := jsonb_build_object('built', v_n + 1);
    ELSIF act <> 'storage' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_storage_view(me);
  EXCEPTION WHEN raise_exception THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN SQLERRM IN ('limit', 'insufficient', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions and settle rent on every call (patched in place, rerun-safe; farm.sql carries the same lines).
DO $do$
DECLARE src text; anchor text := '-- City Freight: server/freight/freight.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_storage(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'storage route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Storehouse rent and warehouses: server/storage/storage.sql, same webhook.\n  IF me IS NOT NULL AND act NOT IN (''storage'', ''warehousebuy'') AND to_regprocedure(''aquaterra_storage_tick(text)'') IS NOT NULL THEN PERFORM aquaterra_storage_tick(me); END IF;\n  IF act IN (''storage'', ''warehousebuy'') THEN RETURN aquaterra_storage(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
