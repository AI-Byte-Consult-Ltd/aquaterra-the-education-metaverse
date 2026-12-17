-- AquaTerra "City Freight: cargo between districts by train, ferry and truck" (2026-12-17). One-off migration, safe to run again.
-- Run after economy, governance, travel, treasury, build, farm, industry and garage.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- freight | freightsend | freightdone to aquaterra_freight().
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters, no dollar sign right before a quote,
-- no apostrophes in comments.
--
-- Deferred item 1 (decision of Alexander, 2026-12-17): logistics of goods between districts.
--  * Freight contracts. Every UTC day the city posts contracts_per_day bulk orders: a district needs so many units
--    of one good and pays the Reserve price plus a bonus (bonus_min..bonus_max percent). Anyone may fill part of
--    a contract until it is full or the day is over.
--  * A resident ships from a district where they run a company or a farm (their goods leave from there). The
--    public lines carry the cargo, no own vehicle is needed (the Garage is for own vehicles and small loads):
--      truck: any two districts on the same land, slow and dear;
--      train: both districts have a railway station, cheapest per tile, big loads;
--      ferry: both districts have a harbour, crosses the sea.
--    So companies in districts with a station or a harbour ship cheaper and further: that is the point.
--  * Freight fee = cargo value x mode rate percent per 100 tiles (at least 1 TIDE), paid when the cargo leaves.
--    hub_share_pct of a train or ferry fee goes to the owner of the station or harbour of the origin district
--    (when it has one), the rest to the State Treasury.
--  * Trip time = distance / mode speed, min_hours..max_hours. On arrival the resident unloads: units x Reserve
--    price at loading x (1 + bonus), paid by the Reserve as income (income tax applies).

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_freight_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_freight_params (key, value, note) VALUES
  ('contracts_per_day', 8, 'Freight contracts the city posts every UTC day'),
  ('units_min', 300, 'Smallest contract, units'),
  ('units_max', 3000, 'Largest contract, units'),
  ('bonus_min', 15, 'Lowest contract bonus over the Reserve price, percent'),
  ('bonus_max', 45, 'Highest contract bonus over the Reserve price, percent'),
  ('min_hours', 0.5, 'Shortest freight trip, hours'),
  ('max_hours', 12, 'Longest freight trip, hours'),
  ('hub_share_pct', 20, 'Share of a train or ferry fee for the owner of the station or harbour of origin, percent'),
  ('shipments_per_day', 10, 'Shipments a resident may send in a UTC day')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_freight_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_freight_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_freight_modes (
  key text PRIMARY KEY,
  hub text,                          -- station | port | null (truck: roads)
  speed int NOT NULL,                -- tiles an hour
  rate_pct numeric NOT NULL,         -- fee, percent of cargo value per 100 tiles
  max_units int NOT NULL,
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_freight_modes (key, hub, speed, rate_pct, max_units, sort) VALUES
  ('truck', NULL, 70, 6, 1500, 1),
  ('train', 'station', 120, 2.5, 6000, 2),
  ('ferry', 'port', 60, 3.5, 4000, 3)
ON CONFLICT (key) DO UPDATE SET hub = EXCLUDED.hub, speed = EXCLUDED.speed, rate_pct = EXCLUDED.rate_pct, max_units = EXCLUDED.max_units, sort = EXCLUDED.sort;

CREATE TABLE IF NOT EXISTS aquaterra_freight_contracts (
  id bigserial PRIMARY KEY,
  day date NOT NULL,
  district_id int NOT NULL,
  good text NOT NULL,
  units bigint NOT NULL CHECK (units > 0),
  filled bigint NOT NULL DEFAULT 0,
  bonus_pct numeric NOT NULL,
  CHECK (filled <= units)
);
CREATE INDEX IF NOT EXISTS aquaterra_freight_contracts_day ON aquaterra_freight_contracts (day);

CREATE TABLE IF NOT EXISTS aquaterra_freight_shipments (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  contract_id bigint NOT NULL REFERENCES aquaterra_freight_contracts (id),
  mode text NOT NULL,
  from_district int NOT NULL,
  to_district int NOT NULL,
  good text NOT NULL,
  units bigint NOT NULL,
  dist int NOT NULL,
  value numeric NOT NULL,            -- units x Reserve price at loading
  bonus_pct numeric NOT NULL,
  fee bigint NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  done_at timestamptz,
  tide bigint
);
CREATE INDEX IF NOT EXISTS aquaterra_freight_shipments_email ON aquaterra_freight_shipments (email, id DESC);

-- ------------------------------------------------------------------ helpers

CREATE OR REPLACE FUNCTION aquaterra_freight_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_freight_dist(a int, b int) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT greatest(1, round(sqrt(power(COALESCE(x.cx, 0) - COALESCE(y.cx, 0), 2) + power(COALESCE(x.cy, 0) - COALESCE(y.cy, 0), 2))))::int
  FROM aquaterra_districts x, aquaterra_districts y WHERE x.id = a AND y.id = b
$fn$;

-- The station or harbour of a district (the first one, owned ones first).
CREATE OR REPLACE FUNCTION aquaterra_freight_hub(did int, k text) RETURNS aquaterra_travel_hubs LANGUAGE sql STABLE AS $fn$
  SELECT * FROM aquaterra_travel_hubs WHERE district_id = did AND kind = k ORDER BY owner IS NULL, id LIMIT 1
$fn$;

-- May this mode carry cargo from a to b?
CREATE OR REPLACE FUNCTION aquaterra_freight_can(m text, a int, b int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT CASE
    WHEN m = 'truck' THEN (SELECT x.land = y.land FROM aquaterra_districts x, aquaterra_districts y WHERE x.id = a AND y.id = b)
    WHEN m IN ('train', 'ferry') THEN EXISTS (SELECT 1 FROM aquaterra_travel_hubs WHERE district_id = a AND kind = (SELECT hub FROM aquaterra_freight_modes WHERE key = m))
      AND EXISTS (SELECT 1 FROM aquaterra_travel_hubs WHERE district_id = b AND kind = (SELECT hub FROM aquaterra_freight_modes WHERE key = m))
    ELSE false END
$fn$;

-- Districts a resident ships from: where they run a company or a farm.
CREATE OR REPLACE FUNCTION aquaterra_freight_origins(who text) RETURNS TABLE (id int, name text) LANGUAGE sql STABLE AS $fn$
  SELECT DISTINCT d.id, d.name FROM aquaterra_districts d JOIN aquaterra_plots p ON p.district = d.name
  WHERE p.id IN (SELECT plot_id FROM aquaterra_works WHERE owner = who UNION SELECT plot_id FROM aquaterra_farm_fields WHERE owner = who)
    AND d.cx IS NOT NULL
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_freight_fee(m text, value numeric, dist int) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(1, ceil(value * (SELECT rate_pct FROM aquaterra_freight_modes WHERE key = m) / 100.0 * dist / 100.0))::bigint
$fn$;

-- Posts the contracts of today once (the first call of the day does it).
CREATE OR REPLACE FUNCTION aquaterra_freight_post() RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE today date := (now() AT TIME ZONE 'UTC')::date; k int; v_d int; v_g text; v_lo numeric; v_hi numeric;
BEGIN
  IF EXISTS (SELECT 1 FROM aquaterra_freight_contracts WHERE day = today) THEN RETURN; END IF;
  IF NOT pg_try_advisory_xact_lock(hashtext('aquaterra_freight:' || today)) THEN RETURN; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_freight_contracts WHERE day = today) THEN RETURN; END IF;
  v_lo := aquaterra_freight_param('units_min'); v_hi := aquaterra_freight_param('units_max');
  FOR k IN 1 .. aquaterra_freight_param('contracts_per_day')::int LOOP
    SELECT id INTO v_d FROM aquaterra_districts WHERE cx IS NOT NULL AND merged_into IS NULL ORDER BY random() LIMIT 1;
    SELECT key INTO v_g FROM aquaterra_crops WHERE price > 0 ORDER BY random() LIMIT 1;
    IF v_d IS NULL OR v_g IS NULL THEN RETURN; END IF;
    INSERT INTO aquaterra_freight_contracts (day, district_id, good, units, bonus_pct)
    VALUES (today, v_d, v_g, (round((v_lo + random() * (v_hi - v_lo)) / 50) * 50)::bigint,
      round(aquaterra_freight_param('bonus_min') + random() * (aquaterra_freight_param('bonus_max') - aquaterra_freight_param('bonus_min'))));
  END LOOP;
END $fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_freight_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb; today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  res := jsonb_build_object(
    'modes', (SELECT jsonb_agg(jsonb_build_object('key', key, 'hub', hub, 'speed', speed, 'ratePct', rate_pct, 'maxUnits', max_units) ORDER BY sort) FROM aquaterra_freight_modes),
    'rules', jsonb_build_object('minHours', aquaterra_freight_param('min_hours'), 'maxHours', aquaterra_freight_param('max_hours'),
      'hubSharePct', aquaterra_freight_param('hub_share_pct'), 'perDay', aquaterra_freight_param('shipments_per_day')),
    'contracts', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', c.id, 'district', d.name, 'districtId', d.id, 'good', c.good, 'units', c.units,
        'filled', c.filled, 'bonus', c.bonus_pct, 'price', aquaterra_farm_price(c.good),
        'station', EXISTS (SELECT 1 FROM aquaterra_travel_hubs h WHERE h.district_id = d.id AND h.kind = 'station'),
        'port', EXISTS (SELECT 1 FROM aquaterra_travel_hubs h WHERE h.district_id = d.id AND h.kind = 'port')) ORDER BY c.filled >= c.units, c.bonus_pct DESC, c.id)
      FROM aquaterra_freight_contracts c JOIN aquaterra_districts d ON d.id = c.district_id WHERE c.day = today), '[]'::jsonb),
    'ends', floor(extract(epoch FROM (today + 1)::timestamp AT TIME ZONE 'UTC')),
    'moved', COALESCE((SELECT sum(units) FROM aquaterra_freight_shipments WHERE started_at > now() - interval '7 days'), 0),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'free', aquaterra_freight_free(me),
    'origins', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', o.id, 'name', o.name,
        'station', EXISTS (SELECT 1 FROM aquaterra_travel_hubs h WHERE h.district_id = o.id AND h.kind = 'station'),
        'port', EXISTS (SELECT 1 FROM aquaterra_travel_hubs h WHERE h.district_id = o.id AND h.kind = 'port'),
        'routes', (SELECT jsonb_object_agg(c.id, jsonb_build_object('dist', aquaterra_freight_dist(o.id, c.district_id),
            'modes', COALESCE((SELECT jsonb_agg(m.key ORDER BY m.sort) FROM aquaterra_freight_modes m
              WHERE c.district_id <> o.id AND aquaterra_freight_can(m.key, o.id, c.district_id)), '[]'::jsonb)))
          FROM aquaterra_freight_contracts c WHERE c.day = today)) ORDER BY o.name)
      FROM aquaterra_freight_origins(me) o), '[]'::jsonb),
    'store', COALESCE((SELECT jsonb_agg(jsonb_build_object('good', b.crop, 'units', b.units) ORDER BY b.crop)
      FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0), '[]'::jsonb),
    'shipments', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', s.id, 'mode', s.mode, 'good', s.good, 'units', s.units,
        'from', (SELECT name FROM aquaterra_districts WHERE id = s.from_district), 'to', (SELECT name FROM aquaterra_districts WHERE id = s.to_district),
        'bonus', s.bonus_pct, 'fee', s.fee, 'value', round(s.value, 2), 'started', floor(extract(epoch FROM s.started_at)), 'ends', floor(extract(epoch FROM s.ends_at)),
        'done', s.done_at IS NOT NULL, 'tide', s.tide) ORDER BY s.id DESC)
      FROM (SELECT * FROM aquaterra_freight_shipments WHERE email = me AND (done_at IS NULL OR done_at > now() - interval '2 days') ORDER BY id DESC LIMIT 20) s), '[]'::jsonb),
    'today', (SELECT count(*) FROM aquaterra_freight_shipments WHERE email = me AND (started_at AT TIME ZONE 'UTC')::date = today),
    'earned', COALESCE((SELECT sum(tide - fee) FROM aquaterra_freight_shipments WHERE email = me AND done_at IS NOT NULL), 0)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, id (contract), item (mode), units, plotId (origin district id)}
CREATE OR REPLACE FUNCTION aquaterra_freight(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; c aquaterra_freight_contracts; m aquaterra_freight_modes; s aquaterra_freight_shipments; h aquaterra_travel_hubs;
  v_txt text; v_id bigint; v_units bigint; v_from bigint; v_dist int; v_value numeric; v_fee bigint; v_share bigint;
  v_hours numeric; v_amt numeric; v_tide bigint; v_n int; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'freight' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'id', '');
  v_id := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 12 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'units', '');
  v_units := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'plotId', '');
  v_from := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::bigint END;
  BEGIN
    PERFORM aquaterra_freight_post();

    IF act = 'freightsend' THEN
      SELECT * INTO c FROM aquaterra_freight_contracts WHERE id = v_id AND day = today FOR UPDATE;
      IF c.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      SELECT * INTO m FROM aquaterra_freight_modes WHERE key = left(COALESCE(req->>'item', ''), 20);
      IF m.key IS NULL THEN RAISE EXCEPTION 'mode'; END IF;
      IF v_from IS NULL OR NOT EXISTS (SELECT 1 FROM aquaterra_freight_origins(me) o WHERE o.id = v_from) THEN RAISE EXCEPTION 'origin'; END IF;
      IF v_from = c.district_id THEN RAISE EXCEPTION 'origin'; END IF;
      IF NOT aquaterra_freight_can(m.key, v_from::int, c.district_id) THEN RAISE EXCEPTION 'mode'; END IF;
      IF (SELECT count(*) FROM aquaterra_freight_shipments WHERE email = me AND (started_at AT TIME ZONE 'UTC')::date = today) >= aquaterra_freight_param('shipments_per_day') THEN RAISE EXCEPTION 'limit'; END IF;
      IF v_units IS NULL OR v_units < 1 THEN RAISE EXCEPTION 'units'; END IF;
      IF v_units > m.max_units THEN RAISE EXCEPTION 'too_big'; END IF;
      IF v_units > c.units - c.filled THEN RAISE EXCEPTION 'full'; END IF;
      v_dist := aquaterra_freight_dist(v_from::int, c.district_id);
      v_value := v_units * COALESCE(aquaterra_farm_price(c.good), 0);
      v_fee := aquaterra_freight_fee(m.key, v_value, v_dist);
      IF aquaterra_freight_free(me) < v_fee THEN RAISE EXCEPTION 'insufficient'; END IF;
      UPDATE aquaterra_farm_barn SET units = units - v_units WHERE email = me AND crop = c.good AND units >= v_units;
      IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
      v_share := 0;
      IF m.hub IS NOT NULL THEN
        h := aquaterra_freight_hub(v_from::int, m.hub);
        IF h.owner IS NOT NULL AND h.owner <> me THEN
          v_share := floor(v_fee * aquaterra_freight_param('hub_share_pct') / 100.0)::bigint;
          IF v_share > 0 THEN
            PERFORM aquaterra_move(me, h.owner, v_share, 'income', NULL, 'Freight through ' || h.name, me);
            UPDATE aquaterra_travel_hubs SET revenue = revenue + v_share WHERE id = h.id;
          END IF;
        END IF;
      END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      IF v_fee - v_share > 0 THEN
        PERFORM aquaterra_move(me, 'state:treasury', v_fee - v_share, 'freight', NULL, 'Freight by ' || m.key || ': ' || v_units || ' ' || c.good, me);
      END IF;
      UPDATE aquaterra_freight_contracts SET filled = filled + v_units WHERE id = c.id;
      v_hours := least(aquaterra_freight_param('max_hours'), greatest(aquaterra_freight_param('min_hours'), v_dist::numeric / m.speed));
      INSERT INTO aquaterra_freight_shipments (email, contract_id, mode, from_district, to_district, good, units, dist, value, bonus_pct, fee, ends_at)
      VALUES (me, c.id, m.key, v_from::int, c.district_id, c.good, v_units, v_dist, v_value, c.bonus_pct, v_fee, now() + make_interval(secs => round(v_hours * 3600)::int))
      RETURNING id INTO v_id;
      res := jsonb_build_object('sent', v_id, 'hours', round(v_hours, 2), 'fee', v_fee);

    ELSIF act = 'freightdone' THEN
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      v_tide := 0; v_n := 0;
      FOR s IN SELECT * FROM aquaterra_freight_shipments WHERE email = me AND done_at IS NULL AND ends_at <= now() ORDER BY id FOR UPDATE LOOP
        v_amt := s.value * (1 + s.bonus_pct / 100.0);
        UPDATE aquaterra_freight_shipments SET done_at = now(), tide = floor(v_amt)::bigint WHERE id = s.id;
        IF floor(v_amt) >= 1 THEN
          PERFORM aquaterra_move('treasury', me, floor(v_amt)::bigint, 'income', NULL,
            format('Freight contract: %s %s to %s', s.units, s.good, (SELECT name FROM aquaterra_districts WHERE id = s.to_district)), me);
        END IF;
        v_tide := v_tide + floor(v_amt)::bigint; v_n := v_n + 1;
      END LOOP;
      IF v_n = 0 THEN RAISE EXCEPTION 'not_ready'; END IF;
      res := jsonb_build_object('delivered', v_n, 'tide', v_tide);

    ELSIF act <> 'freight' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_freight_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23514' THEN 'full'
      WHEN SQLERRM IN ('not_found', 'mode', 'origin', 'limit', 'units', 'too_big', 'full', 'insufficient', 'nothing', 'not_ready',
        'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_freight(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'freight route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- City Freight: server/freight/freight.sql, same webhook.\n  IF act IN (''freight'', ''freightsend'', ''freightdone'') THEN RETURN aquaterra_freight(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
