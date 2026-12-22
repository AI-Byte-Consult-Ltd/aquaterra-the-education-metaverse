-- AquaTerra 1.7.2: New Year Land, rewards for new plots until the end of 5 January 2027 (UTC).
-- Rules and rewards decided by Alexander, 2026-12-22. One-off migration, safe to run again.
-- Run after farm.sql, growth.sql, winter.sql, decor.sql, garage.sql, sea.sql, agency.sql and rewards.sql.
-- After a new run of farm.sql, decor.sql or garage.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Everyone gets the same fixed rewards for the number of plots bought from the city (the Reserve) at min_price or
--    more between starts_at and ends_at. No places, no chance. Each plot counts once, exchanges and resales do not.
--  * A step is paid at once, by a trigger on the plot purchase; the page pays whatever is still missing.
--  * Prize decor and the sleigh are never sold: prize = true keeps them out of the shops and the Atelier.
--  * Accounts of the team are listed in aquaterra_landdrive_out (filled by hand, never in this file).
--  * Switch: UPDATE aquaterra_landdrive SET enabled = false;

CREATE TABLE IF NOT EXISTS aquaterra_landdrive (
  one boolean PRIMARY KEY DEFAULT true CHECK (one),
  enabled boolean NOT NULL DEFAULT false,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  min_price bigint NOT NULL,
  prize_plot_max bigint NOT NULL
);
-- starts switched off: enabled and starts_at are set on the day of the launch
INSERT INTO aquaterra_landdrive (starts_at, ends_at, min_price, prize_plot_max)
VALUES ('2027-01-05 00:00+00', '2027-01-06 00:00+00', 500, 1000) ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_landdrive_out (email text PRIMARY KEY);

CREATE TABLE IF NOT EXISTS aquaterra_landdrive_steps (
  need int PRIMARY KEY,
  tide bigint NOT NULL,
  decor text,
  vehicle text,
  find text,
  plot boolean NOT NULL DEFAULT false
);
INSERT INTO aquaterra_landdrive_steps (need, tide, decor, vehicle, find, plot) VALUES
  (2, 100, 'snowman', NULL, NULL, false),
  (5, 250, NULL, 'sleigh', NULL, false),
  (10, 550, 'icerink', NULL, 'starmap', false),
  (20, 600, 'newyeartree', NULL, NULL, true)
ON CONFLICT (need) DO UPDATE SET tide = EXCLUDED.tide, decor = EXCLUDED.decor, vehicle = EXCLUDED.vehicle, find = EXCLUDED.find, plot = EXCLUDED.plot;

CREATE TABLE IF NOT EXISTS aquaterra_landdrive_paid (
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  need int NOT NULL REFERENCES aquaterra_landdrive_steps (need),
  at timestamptz NOT NULL DEFAULT now(),
  plot_id int,
  PRIMARY KEY (email, need)
);

-- ------------------------------------------------------------------ prize items

ALTER TABLE aquaterra_decor_items ADD COLUMN IF NOT EXISTS prize boolean NOT NULL DEFAULT false;
ALTER TABLE aquaterra_vehicle_types ADD COLUMN IF NOT EXISTS prize boolean NOT NULL DEFAULT false;
INSERT INTO aquaterra_decor_items (key, price, bonus_pct, tier, sort, prize) VALUES
  ('snowman', 150, 8, 2, 21, true),
  ('icerink', 600, 16, 3, 22, true),
  ('newyeartree', 1500, 25, 4, 23, true)
ON CONFLICT (key) DO UPDATE SET price = EXCLUDED.price, bonus_pct = EXCLUDED.bonus_pct, tier = EXCLUDED.tier, sort = EXCLUDED.sort, prize = true;
INSERT INTO aquaterra_vehicle_types (key, price, speed, hold, races, sort, prize) VALUES
  ('sleigh', 600, 100, 600, true, 6, true)
ON CONFLICT (key) DO UPDATE SET price = EXCLUDED.price, speed = EXCLUDED.speed, hold = EXCLUDED.hold, races = EXCLUDED.races, sort = EXCLUDED.sort, prize = true;

-- ------------------------------------------------------------------ counting and paying

CREATE OR REPLACE FUNCTION aquaterra_landdrive_on() RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT enabled AND now() >= starts_at AND now() < ends_at FROM aquaterra_landdrive), false) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_landdrive_count(who text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT count(DISTINCT l.plot_id)::int FROM aquaterra_ledger l, aquaterra_landdrive d
  WHERE l.kind = 'plot_purchase' AND l.from_account = who AND l.to_account = 'treasury'
    AND l.at >= d.starts_at AND l.at < d.ends_at AND l.amount >= d.min_price
    AND COALESCE(l.memo, '') NOT LIKE 'Rainbowland exchange:%'
$fn$;

-- Pays every step that is reached and not paid yet. Returns the steps paid now.
CREATE OR REPLACE FUNCTION aquaterra_landdrive_settle(who text) RETURNS int[] LANGUAGE plpgsql AS $fn$
DECLARE s aquaterra_landdrive_steps; n int; done int[] := ARRAY[]::int[];
BEGIN
  IF NOT COALESCE((SELECT enabled FROM aquaterra_landdrive), false)
    OR EXISTS (SELECT 1 FROM aquaterra_landdrive_out WHERE email = who) THEN RETURN done; END IF;
  n := aquaterra_landdrive_count(who);
  FOR s IN SELECT * FROM aquaterra_landdrive_steps WHERE need <= n ORDER BY need LOOP
    -- the primary key lets only one of two calls through
    INSERT INTO aquaterra_landdrive_paid (email, need) VALUES (who, s.need) ON CONFLICT DO NOTHING;
    CONTINUE WHEN NOT FOUND;
    IF aquaterra_reward_pay(who, s.tide, 'landdrive', 'New Year Land: ' || s.need || ' new plots', 'landdrive:' || s.need || ':' || who) < s.tide THEN
      RAISE EXCEPTION 'treasury_empty';
    END IF;
    IF s.decor IS NOT NULL THEN
      INSERT INTO aquaterra_decor_owned (email, item) VALUES (who, s.decor);
      INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (who, 'buy', s.decor);
    END IF;
    IF s.vehicle IS NOT NULL THEN
      INSERT INTO aquaterra_vehicles (email, kind) VALUES (who, s.vehicle) ON CONFLICT DO NOTHING;
    END IF;
    IF s.find IS NOT NULL THEN
      INSERT INTO aquaterra_sea_items (email, find, qty) VALUES (who, s.find, 1)
      ON CONFLICT (email, find) DO UPDATE SET qty = aquaterra_sea_items.qty + 1;
    END IF;
    done := done || s.need;
  END LOOP;
  RETURN done;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_landdrive_bought() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    PERFORM aquaterra_landdrive_settle(NEW.from_account);
  EXCEPTION WHEN others THEN
    -- a reward never stops a purchase; the page of the campaign pays it later
    RAISE WARNING 'landdrive: %', SQLERRM;
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_landdrive_buy ON aquaterra_ledger;
CREATE TRIGGER aquaterra_landdrive_buy AFTER INSERT ON aquaterra_ledger FOR EACH ROW
  WHEN (NEW.kind = 'plot_purchase' AND NEW.to_account = 'treasury' AND NEW.from_account LIKE '%@%')
  EXECUTE FUNCTION aquaterra_landdrive_bought();

-- landdrive: the steps and my progress | landdriveplot (plotId): choose the prize plot. Reached through aquaterra_farm.
CREATE OR REPLACE FUNCTION aquaterra_landdrive_api(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; d aquaterra_landdrive; v_out boolean := false; v_paid int[]; v_wait boolean := false; pid int; v_price bigint; v_txt text; res jsonb := '{}'::jsonb;
BEGIN
  SELECT * INTO d FROM aquaterra_landdrive;
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF req->>'action' = 'landdriveplot' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF me IS NOT NULL THEN
    v_out := EXISTS (SELECT 1 FROM aquaterra_landdrive_out WHERE email = me);
    BEGIN
      v_paid := aquaterra_landdrive_settle(me);
    EXCEPTION WHEN raise_exception THEN
      v_paid := ARRAY[]::int[];
    END;
  END IF;
  IF req->>'action' = 'landdriveplot' THEN
    BEGIN
      IF NOT d.enabled THEN RAISE EXCEPTION 'over'; END IF;
      v_txt := COALESCE(req->>'plotId', '');
      pid := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::int END;
      SELECT price INTO v_price FROM aquaterra_plots WHERE id = pid;
      IF v_price IS NULL OR v_price > d.prize_plot_max THEN RAISE EXCEPTION 'plot'; END IF;
      UPDATE aquaterra_landdrive_paid x SET plot_id = pid FROM aquaterra_landdrive_steps s
      WHERE s.need = x.need AND s.plot AND x.email = me AND x.plot_id IS NULL;
      IF NOT FOUND THEN RAISE EXCEPTION 'no_prize'; END IF;
      IF (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = me) >= aquaterra_limit_for(me, 'max_plots_per_citizen', aquaterra_param('max_plots_per_citizen')) THEN RAISE EXCEPTION 'plot_limit'; END IF;
      INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (pid, me, v_price) ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN RAISE EXCEPTION 'taken'; END IF;
      res := jsonb_build_object('gotPlot', pid);
    EXCEPTION WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 400);
    END;
  END IF;
  IF me IS NOT NULL THEN
    v_wait := EXISTS (SELECT 1 FROM aquaterra_landdrive_paid x JOIN aquaterra_landdrive_steps s ON s.need = x.need
      WHERE x.email = me AND s.plot AND x.plot_id IS NULL);
    res := res || jsonb_build_object('me', jsonb_build_object('out', v_out, 'count', aquaterra_landdrive_count(me), 'paidNow', to_jsonb(v_paid),
      'paid', COALESCE((SELECT jsonb_agg(need ORDER BY need) FROM aquaterra_landdrive_paid WHERE email = me), '[]'::jsonb),
      'choosePlot', v_wait,
      -- land next to my own first, then the dearest
      'prizePlots', CASE WHEN v_wait THEN COALESCE((SELECT jsonb_agg(jsonb_build_object('id', z.id, 'address', z.address, 'district', z.district,
          'price', z.price, 'near', z.near) ORDER BY z.near DESC, z.price DESC, z.id)
        FROM (SELECT p.id, p.address, p.district, p.price, EXISTS (SELECT 1 FROM aquaterra_farm_near n JOIN aquaterra_plot_owners o ON o.plot_id = n.near
              WHERE n.plot_id = p.id AND o.owner = me) AS near
          FROM aquaterra_plots p WHERE p.price <= d.prize_plot_max AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = p.id)
          ORDER BY 5 DESC, 4 DESC, 1 LIMIT 300) z), '[]'::jsonb) END));
  ELSE
    res := res || jsonb_build_object('me', NULL);
  END IF;
  RETURN jsonb_build_object('ok', true, 'on', aquaterra_landdrive_on(), 'endsAt', d.ends_at, 'minPrice', d.min_price, 'prizePlotMax', d.prize_plot_max,
    'steps', (SELECT jsonb_agg(jsonb_build_object('need', need, 'tide', tide, 'decor', decor, 'vehicle', vehicle, 'find', find, 'plot', plot) ORDER BY need)
      FROM aquaterra_landdrive_steps)) || res;
END $fn$;

-- Hook the live functions: only these lines change, each must be found exactly the given number of times.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_farm(jsonb)', 1, '-- Careers and ventures: server/career/career.sql, same webhook.',
      '-- New Year Land: server/landdrive/landdrive.sql, same webhook.' || chr(10)
      || '  IF act IN (''landdrive'', ''landdriveplot'') THEN RETURN aquaterra_landdrive_api(req); END IF;' || chr(10)
      || '  -- Careers and ventures: server/career/career.sql, same webhook.', 'aquaterra_landdrive_api'),
    -- decorbuy and designadd
    (2, 'aquaterra_decor(jsonb)', 2, 'FROM aquaterra_decor_items WHERE key = left(COALESCE(req->>''item'', ''''), 20);',
      'FROM aquaterra_decor_items WHERE key = left(COALESCE(req->>''item'', ''''), 20) AND NOT prize;', 'AND NOT prize'),
    (3, 'aquaterra_decor_view(text)', 1, 'ORDER BY sort) FROM aquaterra_decor_items)', 'ORDER BY sort) FROM aquaterra_decor_items WHERE NOT prize)', 'WHERE NOT prize'),
    (4, 'aquaterra_garage(jsonb)', 1, 'FROM aquaterra_vehicle_types WHERE key = left(COALESCE(req->>''item'', ''''), 20);',
      'FROM aquaterra_vehicle_types WHERE key = left(COALESCE(req->>''item'', ''''), 20) AND NOT prize;', 'AND NOT prize'),
    -- the garage page needs the speed and hold of what I own
    (5, 'aquaterra_garage_view(text)', 1, 'ORDER BY sort) FROM aquaterra_vehicle_types)',
      'ORDER BY sort) FROM aquaterra_vehicle_types vt WHERE NOT vt.prize OR EXISTS (SELECT 1 FROM aquaterra_vehicles o WHERE o.email = me AND o.kind = vt.key))', 'NOT vt.prize')
  ) AS x(i, fn, times, a, b, done) ORDER BY i LOOP
    IF to_regprocedure(r.fn) IS NULL THEN RAISE EXCEPTION 'landdrive: % is missing', r.fn; END IF;
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> r.times THEN RAISE EXCEPTION 'landdrive: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
