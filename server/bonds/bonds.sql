-- AquaTerra "Offices and district bonds" (2026-12-16). One-off migration, safe to run again.
-- Run after economy, governance, treasury, residents and farm.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- bonds | bondbuy | bondredeem | officeopen | officecollect to aquaterra_bonds().
--
-- Item 10 of the Upland comparison (decision of Alexander, 2026-12-16):
--  * District bonds. A resident lends TIDE to a district for 7, 14 or 28 days (multiples of bond_unit). The
--    money goes to the Reserve and builds the district. At maturity the Reserve pays the principal back plus a
--    coupon (coupon_7 / coupon_14 / coupon_28 percent a day, simple), the coupon as interest (income tax
--    applies). No early redemption. At most max_outstanding TIDE in bonds per resident.
--  * Offices. A resident opens an office in a district (office_price TIDE to the State Treasury, one per
--    district, at most office_seats offices in a district). An office earns office_base TIDE a day plus its
--    share of office_bond_pct percent a day of the bonds outstanding in that district, at most office_max a day.
--    A network of offices in different districts adds network_pct percent per extra office (at most
--    network_max). Income builds up for at most cap_days days and is collected from the Reserve as income.

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_bond_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_bond_params (key, value, note) VALUES
  ('bond_unit', 100, 'Bonds are bought in multiples of this many TIDE'),
  ('max_outstanding', 20000, 'Most TIDE in bonds a resident may hold at once'),
  ('coupon_7', 0.4, 'Coupon for a 7-day bond, percent a day'),
  ('coupon_14', 0.5, 'Coupon for a 14-day bond, percent a day'),
  ('coupon_28', 0.6, 'Coupon for a 28-day bond, percent a day'),
  ('office_price', 800, 'TIDE to open an office (to the State Treasury)'),
  ('office_seats', 5, 'Most offices in one district'),
  ('office_base', 10, 'TIDE an office earns a day'),
  ('office_bond_pct', 0.05, 'Percent a day of the district bonds shared by its offices'),
  ('office_max', 60, 'Most TIDE an office earns a day before the network bonus'),
  ('network_pct', 5, 'Extra percent for every office beyond the first'),
  ('network_max', 50, 'Most network bonus, percent'),
  ('cap_days', 7, 'Office income builds up for at most this many days')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_bond_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_bond_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_bonds (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  district_id int NOT NULL,
  amount bigint NOT NULL CHECK (amount > 0),
  days int NOT NULL,
  rate numeric NOT NULL,            -- percent a day
  bought_at timestamptz NOT NULL DEFAULT now(),
  matures_at timestamptz NOT NULL,
  redeemed_at timestamptz,
  coupon bigint
);
CREATE INDEX IF NOT EXISTS aquaterra_bonds_email ON aquaterra_bonds (email, id DESC);
CREATE INDEX IF NOT EXISTS aquaterra_bonds_open ON aquaterra_bonds (district_id) WHERE redeemed_at IS NULL;

CREATE TABLE IF NOT EXISTS aquaterra_offices (
  email text NOT NULL,
  district_id int NOT NULL,
  opened_at timestamptz NOT NULL DEFAULT now(),
  settled_at timestamptz NOT NULL DEFAULT now(),
  earned bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (email, district_id)
);
CREATE INDEX IF NOT EXISTS aquaterra_offices_district ON aquaterra_offices (district_id);

-- ------------------------------------------------------------------ helpers

CREATE OR REPLACE FUNCTION aquaterra_bond_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_bond_rate(d int) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT CASE d WHEN 7 THEN aquaterra_bond_param('coupon_7') WHEN 14 THEN aquaterra_bond_param('coupon_14')
    WHEN 28 THEN aquaterra_bond_param('coupon_28') END
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_district_bonds(did int) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(amount), 0)::bigint FROM aquaterra_bonds WHERE district_id = did AND redeemed_at IS NULL
$fn$;

-- TIDE a day one office in a district earns, network bonus included.
CREATE OR REPLACE FUNCTION aquaterra_office_rate(who text, did int) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT least(aquaterra_bond_param('office_max'),
      aquaterra_bond_param('office_base')
      + aquaterra_district_bonds(did) * aquaterra_bond_param('office_bond_pct') / 100.0
        / greatest(1, (SELECT count(*) FROM aquaterra_offices WHERE district_id = did)))
    * (1 + least(aquaterra_bond_param('network_max'),
        aquaterra_bond_param('network_pct') * greatest(0, (SELECT count(*) FROM aquaterra_offices WHERE email = who) - 1)) / 100.0)
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_office_pending(who text, did int) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT aquaterra_office_rate(who, did)
      * least(aquaterra_bond_param('cap_days'), extract(epoch FROM (now() - o.settled_at)) / 86400.0)
    FROM aquaterra_offices o WHERE o.email = who AND o.district_id = did), 0)
$fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_bonds_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb;
BEGIN
  res := jsonb_build_object(
    'rules', jsonb_build_object('unit', aquaterra_bond_param('bond_unit'), 'maxOutstanding', aquaterra_bond_param('max_outstanding'),
      'terms', jsonb_build_array(
        jsonb_build_object('days', 7, 'rate', aquaterra_bond_param('coupon_7')),
        jsonb_build_object('days', 14, 'rate', aquaterra_bond_param('coupon_14')),
        jsonb_build_object('days', 28, 'rate', aquaterra_bond_param('coupon_28'))),
      'officePrice', aquaterra_bond_param('office_price'), 'seats', aquaterra_bond_param('office_seats'),
      'officeBase', aquaterra_bond_param('office_base'), 'officeBondPct', aquaterra_bond_param('office_bond_pct'),
      'officeMax', aquaterra_bond_param('office_max'), 'networkPct', aquaterra_bond_param('network_pct'),
      'networkMax', aquaterra_bond_param('network_max'), 'capDays', aquaterra_bond_param('cap_days')),
    'districts', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name,
        'bonds', aquaterra_district_bonds(d.id),
        'offices', (SELECT count(*) FROM aquaterra_offices o WHERE o.district_id = d.id),
        'owners', COALESCE((SELECT jsonb_agg(aquaterra_name(o.email) ORDER BY o.opened_at) FROM aquaterra_offices o WHERE o.district_id = d.id), '[]'::jsonb))
      ORDER BY aquaterra_district_bonds(d.id) DESC, d.name) FROM aquaterra_districts d WHERE d.cx IS NOT NULL), '[]'::jsonb),
    'totalBonds', (SELECT COALESCE(sum(amount), 0) FROM aquaterra_bonds WHERE redeemed_at IS NULL),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'free', aquaterra_bond_free(me),
    'outstanding', (SELECT COALESCE(sum(amount), 0) FROM aquaterra_bonds WHERE email = me AND redeemed_at IS NULL),
    'bonds', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', b.id, 'district', (SELECT name FROM aquaterra_districts WHERE id = b.district_id),
        'amount', b.amount, 'days', b.days, 'rate', b.rate, 'coupon', COALESCE(b.coupon, floor(b.amount * b.rate * b.days / 100.0)),
        'bought', floor(extract(epoch FROM b.bought_at)), 'matures', floor(extract(epoch FROM b.matures_at)), 'redeemed', b.redeemed_at IS NOT NULL) ORDER BY b.id DESC)
      FROM (SELECT * FROM aquaterra_bonds WHERE email = me AND (redeemed_at IS NULL OR redeemed_at > now() - interval '7 days') ORDER BY id DESC LIMIT 30) b), '[]'::jsonb),
    'offices', COALESCE((SELECT jsonb_agg(jsonb_build_object('districtId', o.district_id, 'district', (SELECT name FROM aquaterra_districts WHERE id = o.district_id),
        'rate', round(aquaterra_office_rate(me, o.district_id), 2), 'pending', floor(aquaterra_office_pending(me, o.district_id)), 'earned', o.earned) ORDER BY o.opened_at)
      FROM aquaterra_offices o WHERE o.email = me), '[]'::jsonb),
    'coupons', (SELECT COALESCE(sum(coupon), 0) FROM aquaterra_bonds WHERE email = me AND redeemed_at IS NOT NULL),
    'officeEarned', (SELECT COALESCE(sum(earned), 0) FROM aquaterra_offices WHERE email = me)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, id (district id or bond id), units (TIDE), qty (days)}
CREATE OR REPLACE FUNCTION aquaterra_bonds(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; b aquaterra_bonds; o record; v_txt text; v_id bigint; v_units bigint; v_days int; v_rate numeric;
  v_amt numeric; v_n int; v_tide bigint; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'bonds' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'id', '');
  v_id := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 12 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'units', '');
  v_units := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'qty', '');
  v_days := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 3 THEN v_txt::int END;
  BEGIN
    IF act = 'bondbuy' THEN
      IF v_id IS NULL OR NOT EXISTS (SELECT 1 FROM aquaterra_districts WHERE id = v_id AND cx IS NOT NULL) THEN RAISE EXCEPTION 'not_found'; END IF;
      v_rate := aquaterra_bond_rate(v_days);
      IF v_rate IS NULL THEN RAISE EXCEPTION 'term'; END IF;
      IF v_units IS NULL OR v_units < aquaterra_bond_param('bond_unit') OR v_units % aquaterra_bond_param('bond_unit')::bigint <> 0 THEN RAISE EXCEPTION 'units'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      IF (SELECT COALESCE(sum(amount), 0) FROM aquaterra_bonds WHERE email = me AND redeemed_at IS NULL) + v_units > aquaterra_bond_param('max_outstanding') THEN RAISE EXCEPTION 'limit'; END IF;
      IF aquaterra_bond_free(me) < v_units THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_move(me, 'treasury', v_units, 'bond', NULL, format('District bond: %s, %s days', (SELECT name FROM aquaterra_districts WHERE id = v_id), v_days), me);
      INSERT INTO aquaterra_bonds (email, district_id, amount, days, rate, matures_at)
      VALUES (me, v_id::int, v_units, v_days, v_rate, now() + make_interval(days => v_days)) RETURNING id INTO v_id;
      res := jsonb_build_object('bought', v_id);

    ELSIF act = 'bondredeem' THEN
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      v_tide := 0; v_n := 0;
      FOR b IN SELECT * FROM aquaterra_bonds WHERE email = me AND redeemed_at IS NULL AND matures_at <= now() ORDER BY id FOR UPDATE LOOP
        v_amt := floor(b.amount * b.rate * b.days / 100.0);
        UPDATE aquaterra_bonds SET redeemed_at = now(), coupon = v_amt::bigint WHERE id = b.id;
        PERFORM aquaterra_move('treasury', me, b.amount, 'bond_redeem', NULL, format('District bond #%s repaid', b.id), me);
        IF v_amt >= 1 THEN PERFORM aquaterra_move('treasury', me, v_amt::bigint, 'interest', NULL, format('District bond #%s coupon', b.id), me); END IF;
        v_tide := v_tide + b.amount + v_amt::bigint; v_n := v_n + 1;
      END LOOP;
      IF v_n = 0 THEN RAISE EXCEPTION 'not_ready'; END IF;
      res := jsonb_build_object('redeemed', v_n, 'tide', v_tide);

    ELSIF act = 'officeopen' THEN
      IF v_id IS NULL OR NOT EXISTS (SELECT 1 FROM aquaterra_districts WHERE id = v_id AND cx IS NOT NULL) THEN RAISE EXCEPTION 'not_found'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_offices WHERE email = me AND district_id = v_id) THEN RAISE EXCEPTION 'owned'; END IF;
      PERFORM pg_advisory_xact_lock(hashtext('aquaterra_office:' || v_id));
      IF (SELECT count(*) FROM aquaterra_offices WHERE district_id = v_id) >= aquaterra_bond_param('office_seats') THEN RAISE EXCEPTION 'full'; END IF;
      IF aquaterra_bond_free(me) < aquaterra_bond_param('office_price') THEN RAISE EXCEPTION 'insufficient'; END IF;
      -- settle the other offices first: their share and the network bonus change
      FOR o IN SELECT * FROM aquaterra_offices WHERE district_id = v_id OR email = me FOR UPDATE LOOP
        v_amt := floor(aquaterra_office_pending(o.email, o.district_id));
        IF v_amt >= 1 THEN
          PERFORM aquaterra_move('treasury', o.email, v_amt::bigint, 'income', NULL, format('Office in %s', (SELECT name FROM aquaterra_districts WHERE id = o.district_id)), o.email);
        END IF;
        UPDATE aquaterra_offices SET settled_at = now(), earned = earned + v_amt::bigint WHERE email = o.email AND district_id = o.district_id;
      END LOOP;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', aquaterra_bond_param('office_price')::bigint, 'office', NULL,
        format('Office in %s', (SELECT name FROM aquaterra_districts WHERE id = v_id)), me);
      INSERT INTO aquaterra_offices (email, district_id) VALUES (me, v_id::int);
      res := jsonb_build_object('opened', v_id);

    ELSIF act = 'officecollect' THEN
      v_tide := 0;
      FOR o IN SELECT * FROM aquaterra_offices WHERE email = me FOR UPDATE LOOP
        v_amt := floor(aquaterra_office_pending(me, o.district_id));
        IF v_amt >= 1 THEN
          PERFORM aquaterra_move('treasury', me, v_amt::bigint, 'income', NULL, format('Office in %s', (SELECT name FROM aquaterra_districts WHERE id = o.district_id)), me);
          UPDATE aquaterra_offices SET settled_at = now(), earned = earned + v_amt::bigint WHERE email = me AND district_id = o.district_id;
          v_tide := v_tide + v_amt::bigint;
        END IF;
      END LOOP;
      IF v_tide = 0 THEN RAISE EXCEPTION 'not_ready'; END IF;
      res := jsonb_build_object('collected', v_tide);

    ELSIF act <> 'bonds' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_bonds_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'owned'
      WHEN SQLERRM IN ('not_found', 'term', 'units', 'limit', 'insufficient', 'not_ready', 'owned', 'full', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_bonds(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'bonds route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Offices and district bonds: server/bonds/bonds.sql, same webhook.\n  IF act IN (''bonds'', ''bondbuy'', ''bondredeem'', ''officeopen'', ''officecollect'') THEN RETURN aquaterra_bonds(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
