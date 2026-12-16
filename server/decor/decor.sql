-- AquaTerra "Decor, Atelier and plot bundles" (2026-12-16). One-off migration, safe to run again.
-- Run after economy, limits, governance, treasury, build, roads, heritage, orbit, farm and agency.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- decor | decorbuy | decorplace | decorremove | decorcollect | designadd | designbuy | designretire |
-- bundleadd | bundlecancel | bundlebuy to aquaterra_decor().
--
-- Item 7 of the Upland comparison (decision of Alexander, 2026-12-16):
--  * Decor. A resident buys decor (fountains, palms, statues, a NICS beacon ...) for TIDE (to the State
--    Treasury) and places it on a plot of their own, up to slots_per_plot pieces. Placed decor makes the plot
--    more attractive: it earns an extra share of its own plot income (bonus_pct of the 1% a day, at most
--    max_bonus_pct for one plot), paid from the Reserve as income when the resident collects; waits at most
--    cap_days. Decor stays with its owner: if the plot changes hands it goes back to the owner's storeroom.
--  * Atelier: assets made by residents. A resident designs their own decor on a catalog base (a name and a
--    colour) for design_fee TIDE and sets its price, at least the base price. Anyone can buy a copy: the base
--    price goes to the State Treasury, the rest is the designer's royalty (income, income tax applies), on
--    every copy sold. The copy gives the bonus of its base.
--  * Bundles. Several plots of one owner (bundle_min..bundle_max) are sold as one lot through First Light Realty,
--    on the same terms as a single plot: the seller pays the agency commission and sales tax, the buyer pays the
--    price and the deal duty. The price is split over the plots by their registry prices.

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_decor_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_decor_params (key, value, note) VALUES
  ('slots_per_plot', 3, 'Decor pieces on one plot'),
  ('max_bonus_pct', 50, 'Most decor bonus one plot earns, percent of its plot income'),
  ('cap_days', 7, 'Decor bonus stops growing after this many days'),
  ('design_fee', 150, 'TIDE to the State Treasury for a new Atelier design'),
  ('design_max', 10, 'Open Atelier designs a resident may have'),
  ('design_price_mult', 20, 'A design costs at most this many times its base price'),
  ('bundle_min', 2, 'Fewest plots in a bundle'),
  ('bundle_max', 10, 'Most plots in a bundle'),
  ('bundle_max_open', 5, 'Open bundles a resident may have')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_decor_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_decor_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_decor_items (
  key text PRIMARY KEY,
  price bigint NOT NULL,            -- TIDE, to the State Treasury
  bonus_pct int NOT NULL,           -- share of the plot income, percent
  tier int NOT NULL,                -- 1 common .. 4 legendary
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_decor_items (key, price, bonus_pct, tier, sort) VALUES
  ('flag', 30, 3, 1, 1),
  ('flowerbed', 40, 4, 1, 2),
  ('bench', 50, 4, 1, 3),
  ('lanterns', 60, 5, 1, 4),
  ('palms', 80, 6, 2, 5),
  ('fountain', 250, 10, 2, 6),
  ('gazebo', 300, 10, 2, 7),
  ('statue', 400, 12, 3, 8),
  ('koipond', 500, 14, 3, 9),
  ('carousel', 600, 16, 3, 10),
  ('sculpture', 900, 20, 4, 11),
  ('beacon', 1500, 25, 4, 12)
ON CONFLICT (key) DO UPDATE SET price = EXCLUDED.price, bonus_pct = EXCLUDED.bonus_pct, tier = EXCLUDED.tier, sort = EXCLUDED.sort;

CREATE TABLE IF NOT EXISTS aquaterra_decor_designs (
  id bigserial PRIMARY KEY,
  creator text NOT NULL,
  name text NOT NULL,
  base text NOT NULL REFERENCES aquaterra_decor_items (key),
  color text NOT NULL,
  price bigint NOT NULL CHECK (price > 0),
  sold int NOT NULL DEFAULT 0,
  earned bigint NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'retired')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_decor_designs_open ON aquaterra_decor_designs (status, sold DESC, id DESC);

CREATE TABLE IF NOT EXISTS aquaterra_decor_owned (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  item text NOT NULL REFERENCES aquaterra_decor_items (key),
  design_id bigint REFERENCES aquaterra_decor_designs (id),
  plot_id int,
  placed_at timestamptz,
  bought_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_decor_owned_email ON aquaterra_decor_owned (email, id);
CREATE INDEX IF NOT EXISTS aquaterra_decor_owned_plot ON aquaterra_decor_owned (plot_id) WHERE plot_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS aquaterra_decor_collected (email text PRIMARY KEY, at timestamptz NOT NULL);

CREATE TABLE IF NOT EXISTS aquaterra_plot_bundles (
  id bigserial PRIMARY KEY,
  seller text NOT NULL,
  plots int[] NOT NULL,
  title text NOT NULL,
  price bigint NOT NULL CHECK (price > 0),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'sold', 'cancelled', 'gone')),
  buyer text,
  fee bigint NOT NULL DEFAULT 0,
  tax bigint NOT NULL DEFAULT 0,
  duty bigint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);
CREATE INDEX IF NOT EXISTS aquaterra_plot_bundles_status ON aquaterra_plot_bundles (status, id DESC);

CREATE TABLE IF NOT EXISTS aquaterra_decor_log (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  kind text NOT NULL,               -- buy | place | remove | collect | design | copy | royalty | bundle | sold | bought
  what text,
  tide bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_decor_log_email ON aquaterra_decor_log (email, at DESC);

-- ------------------------------------------------------------------ helpers

CREATE OR REPLACE FUNCTION aquaterra_decor_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

-- Decor bonus waiting for a resident, in TIDE (with cents).
CREATE OR REPLACE FUNCTION aquaterra_decor_pending(who text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(o.price_paid
      * COALESCE((SELECT value FROM aquaterra_economy_params WHERE key = 'income_bp_per_day'), 100) / 10000.0
      * least(aquaterra_decor_param('max_bonus_pct'), b.bonus) / 100.0
      * least(aquaterra_decor_param('cap_days'),
          greatest(0, extract(epoch FROM now() - greatest(o.bought_at, b.placed,
            COALESCE((SELECT at FROM aquaterra_decor_collected WHERE email = who), '-infinity'::timestamptz))) / 86400.0))), 0)
  FROM (SELECT d.plot_id, sum(i.bonus_pct) bonus, max(d.placed_at) placed
        FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item
        WHERE d.email = who AND d.plot_id IS NOT NULL GROUP BY d.plot_id) b
  JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id AND o.owner = who
$fn$;

-- Pays the waiting decor bonus (if a whole TIDE) and restarts the count. Returns the TIDE paid.
CREATE OR REPLACE FUNCTION aquaterra_decor_settle(who text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE v bigint;
BEGIN
  v := floor(aquaterra_decor_pending(who))::bigint;
  IF v >= 1 THEN
    PERFORM aquaterra_move('treasury', who, v, 'income', NULL, 'Decor bonus', who);
    INSERT INTO aquaterra_decor_log (email, kind, tide) VALUES (who, 'collect', v);
  END IF;
  INSERT INTO aquaterra_decor_collected (email, at) VALUES (who, now()) ON CONFLICT (email) DO UPDATE SET at = now();
  RETURN greatest(v, 0);
END $fn$;

-- Decor on a plot that its owner no longer holds goes back to the storeroom.
CREATE OR REPLACE FUNCTION aquaterra_decor_tidy() RETURNS void LANGUAGE sql AS $fn$
  UPDATE aquaterra_decor_owned d SET plot_id = NULL, placed_at = NULL
  WHERE d.plot_id IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = d.plot_id AND o.owner = d.email)
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_decor_design_card(x aquaterra_decor_designs, me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', x.id, 'name', x.name, 'base', x.base, 'color', x.color, 'price', x.price,
    'basePrice', i.price, 'royalty', x.price - i.price, 'bonusPct', i.bonus_pct, 'tier', i.tier, 'sold', x.sold,
    'creator', aquaterra_name(x.creator), 'mine', me IS NOT NULL AND x.creator = me, 'status', x.status)
  FROM aquaterra_decor_items i WHERE i.key = x.base
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_decor_bundle_card(b aquaterra_plot_bundles, me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', b.id, 'title', b.title, 'price', b.price, 'seller', aquaterra_name(b.seller),
    'mine', me IS NOT NULL AND b.seller = me, 'status', b.status, 'at', floor(extract(epoch FROM b.created_at)),
    'registry', (SELECT COALESCE(sum(price), 0) FROM aquaterra_plots WHERE id = ANY (b.plots)),
    'tiles', (SELECT COALESCE(sum(tiles), 0) FROM aquaterra_plots WHERE id = ANY (b.plots)),
    'duty', CASE WHEN aquaterra_fisc('deal_duty_pct') > 0 THEN greatest(1, round(b.price * aquaterra_fisc('deal_duty_pct') / 100.0))::bigint ELSE 0 END,
    'plots', (SELECT jsonb_agg(jsonb_build_object('id', p.id, 'address', p.address, 'district', p.district, 'tiles', p.tiles, 'price', p.price,
        'ax', p.ax, 'ay', p.ay) ORDER BY p.id) FROM aquaterra_plots p WHERE p.id = ANY (b.plots)))
$fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_decor_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb;
BEGIN
  res := jsonb_build_object(
    'items', (SELECT jsonb_agg(jsonb_build_object('key', key, 'price', price, 'bonusPct', bonus_pct, 'tier', tier) ORDER BY sort) FROM aquaterra_decor_items),
    'rules', jsonb_build_object('slots', aquaterra_decor_param('slots_per_plot'), 'maxBonus', aquaterra_decor_param('max_bonus_pct'),
      'capDays', aquaterra_decor_param('cap_days'), 'designFee', aquaterra_decor_param('design_fee'), 'designMax', aquaterra_decor_param('design_max'),
      'priceMult', aquaterra_decor_param('design_price_mult'), 'bundleMin', aquaterra_decor_param('bundle_min'),
      'bundleMax', aquaterra_decor_param('bundle_max'), 'bundleOpen', aquaterra_decor_param('bundle_max_open'),
      'feePct', aquaterra_agency_law('agency_fee_pct'), 'salesTaxPct', aquaterra_sales_tax_pct(), 'dutyPct', aquaterra_fisc('deal_duty_pct')),
    'designs', COALESCE((SELECT jsonb_agg(aquaterra_decor_design_card(x, me) ORDER BY x.sold DESC, x.id DESC)
      FROM (SELECT * FROM aquaterra_decor_designs WHERE status = 'open' ORDER BY sold DESC, id DESC LIMIT 60) x), '[]'::jsonb),
    'bundles', COALESCE((SELECT jsonb_agg(aquaterra_decor_bundle_card(x, me) ORDER BY x.id DESC)
      FROM (SELECT * FROM aquaterra_plot_bundles WHERE status = 'open' ORDER BY id DESC LIMIT 60) x), '[]'::jsonb),
    'gallery', COALESCE((SELECT jsonb_agg(g ORDER BY (g->>'bonus')::int DESC) FROM (
        SELECT jsonb_build_object('plotId', p.id, 'address', p.address, 'district', p.district, 'owner', aquaterra_name(d.email),
          'bonus', sum(i.bonus_pct), 'pieces', jsonb_agg(jsonb_build_object('item', d.item, 'color', ds.color, 'name', ds.name) ORDER BY d.id)) g
        FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item JOIN aquaterra_plots p ON p.id = d.plot_id
          LEFT JOIN aquaterra_decor_designs ds ON ds.id = d.design_id
        WHERE d.plot_id IS NOT NULL GROUP BY p.id, p.address, p.district, d.email ORDER BY sum(i.bonus_pct) DESC LIMIT 12) z), '[]'::jsonb),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'free', aquaterra_decor_free(me),
    'owned', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', d.id, 'item', d.item, 'design', d.design_id, 'name', ds.name, 'color', ds.color,
        'plotId', d.plot_id, 'bonusPct', i.bonus_pct, 'tier', i.tier) ORDER BY d.id)
      FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item LEFT JOIN aquaterra_decor_designs ds ON ds.id = d.design_id
      WHERE d.email = me), '[]'::jsonb),
    'plots', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'address', p.address, 'district', p.district, 'tiles', p.tiles,
        'price', p.price, 'pricePaid', o.price_paid, 'block', aquaterra_agency_plot_block(p.id),
        'listed', EXISTS (SELECT 1 FROM aquaterra_agency_listings l WHERE l.kind = 'plot' AND l.ref = p.id::text AND l.status = 'open'),
        'bundled', EXISTS (SELECT 1 FROM aquaterra_plot_bundles b WHERE b.status = 'open' AND p.id = ANY (b.plots)),
        'decor', (SELECT count(*) FROM aquaterra_decor_owned d WHERE d.plot_id = p.id AND d.email = me),
        'bonus', least(aquaterra_decor_param('max_bonus_pct'), COALESCE((SELECT sum(i.bonus_pct) FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item
          WHERE d.plot_id = p.id AND d.email = me), 0))) ORDER BY p.district, p.address)
      FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = me), '[]'::jsonb),
    'designs', COALESCE((SELECT jsonb_agg(aquaterra_decor_design_card(x, me) || jsonb_build_object('earned', x.earned) ORDER BY x.id DESC)
      FROM aquaterra_decor_designs x WHERE x.creator = me), '[]'::jsonb),
    'royalties', COALESCE((SELECT sum(earned) FROM aquaterra_decor_designs WHERE creator = me), 0),
    'bundles', COALESCE((SELECT jsonb_agg(aquaterra_decor_bundle_card(x, me) ORDER BY x.id DESC)
      FROM (SELECT * FROM aquaterra_plot_bundles WHERE (seller = me OR buyer = me) ORDER BY id DESC LIMIT 20) x), '[]'::jsonb),
    'pending', floor(aquaterra_decor_pending(me) * 100) / 100,
    'log', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', kind, 'what', what, 'tide', tide, 'at', floor(extract(epoch FROM at))) ORDER BY id DESC)
      FROM (SELECT * FROM aquaterra_decor_log WHERE email = me ORDER BY id DESC LIMIT 15) l), '[]'::jsonb)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, item, id, plotId, name, color, price, plots}
CREATE OR REPLACE FUNCTION aquaterra_decor(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  colors text[] := ARRAY['coral', 'amber', 'lime', 'teal', 'sky', 'violet', 'rose', 'pearl'];
  me text; it aquaterra_decor_items; ds aquaterra_decor_designs; od aquaterra_decor_owned; b aquaterra_plot_bundles;
  v_id bigint; v_txt text; v_price bigint; v_name text; v_plots int[]; v_reg bigint; v_fee bigint; v_tax bigint; v_duty bigint;
  v_share bigint; v_left bigint; v_n int; pid int; p record; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'decor' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'id', '');
  v_id := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 12 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'price', '');
  v_price := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 10 THEN v_txt::bigint END;
  BEGIN
    IF act <> 'decor' THEN PERFORM aquaterra_decor_tidy(); END IF;

    IF act = 'decorbuy' THEN
      SELECT * INTO it FROM aquaterra_decor_items WHERE key = left(COALESCE(req->>'item', ''), 20);
      IF it.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF aquaterra_decor_free(me) < it.price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', it.price, 'decor', NULL, 'Decor: ' || it.key, me);
      INSERT INTO aquaterra_decor_owned (email, item) VALUES (me, it.key) RETURNING id INTO v_id;
      INSERT INTO aquaterra_decor_log (email, kind, what, tide) VALUES (me, 'buy', it.key, it.price);
      res := jsonb_build_object('bought', v_id);

    ELSIF act = 'decorplace' THEN
      SELECT * INTO od FROM aquaterra_decor_owned WHERE id = v_id AND email = me FOR UPDATE;
      IF od.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      v_txt := COALESCE(req->>'plotId', '');
      pid := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::int END;
      IF pid IS NULL OR NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me) THEN RAISE EXCEPTION 'not_owner'; END IF;
      IF od.plot_id = pid THEN RAISE EXCEPTION 'placed'; END IF;
      IF (SELECT count(*) FROM aquaterra_decor_owned WHERE plot_id = pid AND email = me) >= aquaterra_decor_param('slots_per_plot') THEN RAISE EXCEPTION 'full'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      res := jsonb_build_object('collected', aquaterra_decor_settle(me));
      UPDATE aquaterra_decor_owned SET plot_id = pid, placed_at = now() WHERE id = od.id;
      INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (me, 'place', od.item || ' @ ' || (SELECT address FROM aquaterra_plots WHERE id = pid));
      res := res || jsonb_build_object('placed', od.id);

    ELSIF act = 'decorremove' THEN
      SELECT * INTO od FROM aquaterra_decor_owned WHERE id = v_id AND email = me FOR UPDATE;
      IF od.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF od.plot_id IS NULL THEN RAISE EXCEPTION 'nothing'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      res := jsonb_build_object('collected', aquaterra_decor_settle(me));
      UPDATE aquaterra_decor_owned SET plot_id = NULL, placed_at = NULL WHERE id = od.id;
      INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (me, 'remove', od.item);
      res := res || jsonb_build_object('removed', od.id);

    ELSIF act = 'decorcollect' THEN
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      IF aquaterra_decor_pending(me) < 1 THEN RAISE EXCEPTION 'nothing'; END IF;
      res := jsonb_build_object('collected', aquaterra_decor_settle(me));

    ELSIF act = 'designadd' THEN
      SELECT * INTO it FROM aquaterra_decor_items WHERE key = left(COALESCE(req->>'item', ''), 20);
      IF it.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      v_name := regexp_replace(btrim(COALESCE(req->>'name', '')), '\s+', ' ', 'g');
      IF v_name !~ '^[A-Za-z0-9]' OR v_name ~ '[^A-Za-z0-9 ''-]' OR length(v_name) NOT BETWEEN 3 AND 28 THEN RAISE EXCEPTION 'name'; END IF;
      IF NOT (COALESCE(req->>'color', '') = ANY (colors)) THEN RAISE EXCEPTION 'color'; END IF;
      IF v_price IS NULL OR v_price < it.price OR v_price > it.price * aquaterra_decor_param('design_price_mult') THEN RAISE EXCEPTION 'price'; END IF;
      IF (SELECT count(*) FROM aquaterra_decor_designs WHERE creator = me AND status = 'open') >= aquaterra_decor_param('design_max') THEN RAISE EXCEPTION 'too_many'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_decor_designs WHERE status = 'open' AND lower(name) = lower(v_name)) THEN RAISE EXCEPTION 'taken'; END IF;
      IF aquaterra_decor_free(me) < aquaterra_decor_param('design_fee') THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', aquaterra_decor_param('design_fee')::bigint, 'decor', NULL, 'Atelier design: ' || v_name, me);
      INSERT INTO aquaterra_decor_designs (creator, name, base, color, price) VALUES (me, v_name, it.key, req->>'color', v_price) RETURNING id INTO v_id;
      INSERT INTO aquaterra_decor_log (email, kind, what, tide) VALUES (me, 'design', v_name, aquaterra_decor_param('design_fee')::bigint);
      res := jsonb_build_object('design', v_id);

    ELSIF act = 'designbuy' THEN
      SELECT * INTO ds FROM aquaterra_decor_designs WHERE id = v_id AND status = 'open' FOR UPDATE;
      IF ds.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      SELECT * INTO it FROM aquaterra_decor_items WHERE key = ds.base;
      PERFORM 1 FROM aquaterra_wallets WHERE account IN (me, ds.creator) ORDER BY account FOR UPDATE;
      IF aquaterra_decor_free(me) < ds.price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', it.price, 'decor', NULL, 'Atelier: ' || ds.name, me);
      v_share := ds.price - it.price;
      IF v_share > 0 AND ds.creator <> me THEN
        PERFORM aquaterra_move(me, ds.creator, v_share, 'income', NULL, 'Atelier royalty: ' || ds.name, me);
        INSERT INTO aquaterra_decor_log (email, kind, what, tide) VALUES (ds.creator, 'royalty', ds.name, v_share);
        PERFORM aquaterra_notice(ds.creator, 'decor', format('%s bought a copy of your design %s: %s TIDE royalty.', aquaterra_name(me), ds.name, v_share));
      ELSIF v_share > 0 THEN
        PERFORM aquaterra_move(me, 'state:treasury', v_share, 'decor', NULL, 'Atelier: ' || ds.name, me);
        v_share := 0;
      END IF;
      UPDATE aquaterra_decor_designs SET sold = sold + 1, earned = earned + v_share WHERE id = ds.id;
      INSERT INTO aquaterra_decor_owned (email, item, design_id) VALUES (me, ds.base, ds.id) RETURNING id INTO v_id;
      INSERT INTO aquaterra_decor_log (email, kind, what, tide) VALUES (me, 'copy', ds.name, ds.price);
      res := jsonb_build_object('bought', v_id);

    ELSIF act = 'designretire' THEN
      UPDATE aquaterra_decor_designs SET status = 'retired' WHERE id = v_id AND creator = me AND status = 'open';
      IF NOT FOUND THEN RAISE EXCEPTION 'not_found'; END IF;
      res := jsonb_build_object('retired', v_id);

    ELSIF act = 'bundleadd' THEN
      SELECT array_agg(DISTINCT x::int ORDER BY x::int) INTO v_plots
      FROM unnest(string_to_array(left(COALESCE(req->>'plots', ''), 120), ',')) x WHERE x ~ '^[0-9]' AND x !~ '[^0-9]' AND length(x) <= 9;
      v_n := COALESCE(array_length(v_plots, 1), 0);
      IF v_n < aquaterra_decor_param('bundle_min') OR v_n > aquaterra_decor_param('bundle_max') THEN RAISE EXCEPTION 'count'; END IF;
      IF v_price IS NULL OR v_price < 1 OR v_price > 1000000000 THEN RAISE EXCEPTION 'price'; END IF;
      IF (SELECT count(*) FROM aquaterra_plot_owners WHERE plot_id = ANY (v_plots) AND owner = me) <> v_n THEN RAISE EXCEPTION 'not_owner'; END IF;
      FOREACH pid IN ARRAY v_plots LOOP
        IF aquaterra_agency_plot_block(pid) IS NOT NULL THEN RAISE EXCEPTION '%', aquaterra_agency_plot_block(pid); END IF;
      END LOOP;
      IF EXISTS (SELECT 1 FROM aquaterra_agency_listings WHERE kind = 'plot' AND status = 'open' AND ref = ANY (SELECT unnest(v_plots)::text)) THEN RAISE EXCEPTION 'listed'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_plot_bundles WHERE status = 'open' AND plots && v_plots) THEN RAISE EXCEPTION 'listed'; END IF;
      IF (SELECT count(*) FROM aquaterra_plot_bundles WHERE seller = me AND status = 'open') >= aquaterra_decor_param('bundle_max_open') THEN RAISE EXCEPTION 'too_many'; END IF;
      SELECT v_n || ' plots in ' || string_agg(district, ', ' ORDER BY n DESC, district) INTO v_name
      FROM (SELECT district, count(*) n FROM aquaterra_plots WHERE id = ANY (v_plots) GROUP BY district) z;
      INSERT INTO aquaterra_plot_bundles (seller, plots, title, price) VALUES (me, v_plots, left(v_name, 120), v_price) RETURNING id INTO v_id;
      INSERT INTO aquaterra_decor_log (email, kind, what, tide) VALUES (me, 'bundle', left(v_name, 120), v_price);
      res := jsonb_build_object('bundle', v_id);

    ELSIF act = 'bundlecancel' THEN
      UPDATE aquaterra_plot_bundles SET status = 'cancelled', closed_at = now() WHERE id = v_id AND seller = me AND status = 'open';
      IF NOT FOUND THEN RAISE EXCEPTION 'not_found'; END IF;
      res := jsonb_build_object('cancelled', v_id);

    ELSIF act = 'bundlebuy' THEN
      SELECT * INTO b FROM aquaterra_plot_bundles WHERE id = v_id AND status = 'open' FOR UPDATE;
      IF b.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF b.seller = me THEN RAISE EXCEPTION 'self'; END IF;
      v_n := array_length(b.plots, 1);
      PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = ANY (b.plots) ORDER BY plot_id FOR UPDATE;
      IF (SELECT count(*) FROM aquaterra_plot_owners WHERE plot_id = ANY (b.plots) AND owner = b.seller) <> v_n
         OR EXISTS (SELECT 1 FROM unnest(b.plots) x WHERE aquaterra_agency_plot_block(x) IS NOT NULL) THEN
        UPDATE aquaterra_plot_bundles SET status = 'gone', closed_at = now() WHERE id = b.id;
        RETURN jsonb_build_object('ok', false, 'error', 'gone', 'status', 409);
      END IF;
      IF (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = me) + v_n
         > aquaterra_limit_for(me, 'max_plots_per_citizen', aquaterra_param('max_plots_per_citizen')) THEN
        RAISE EXCEPTION 'plot_limit';
      END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account IN (me, b.seller) ORDER BY account FOR UPDATE;
      v_duty := CASE WHEN aquaterra_fisc('deal_duty_pct') > 0 THEN greatest(1, round(b.price * aquaterra_fisc('deal_duty_pct') / 100.0))::bigint ELSE 0 END;
      IF aquaterra_arc_free(me) < b.price + v_duty THEN RAISE EXCEPTION 'insufficient'; END IF;
      v_fee := round(b.price * aquaterra_agency_law('agency_fee_pct') / 100.0)::bigint;
      v_tax := round(b.price * aquaterra_sales_tax_pct() / 100.0)::bigint;
      FOREACH pid IN ARRAY b.plots LOOP PERFORM aquaterra_agency_settle_plot(pid, b.seller); END LOOP;
      PERFORM aquaterra_arc_pay(me, b.seller, b.price, 'agency_sale', NULL, 'First Light Realty bundle: ' || b.title, me, 'bundle:' || b.id || ':price');
      PERFORM aquaterra_arc_pay(b.seller, 'state:agency', v_fee, 'agency_fee', NULL, 'Agency commission: bundle ' || b.id, me, 'bundle:' || b.id || ':fee');
      PERFORM aquaterra_arc_pay(b.seller, 'state:treasury', v_tax, 'tax', NULL, 'Sales tax: bundle ' || b.id, me, 'bundle:' || b.id || ':tax');
      PERFORM aquaterra_arc_pay(me, 'state:treasury', v_duty, 'duty', NULL, 'Deal duty: bundle ' || b.id, me, 'bundle:' || b.id || ':duty');
      -- the price, split over the plots by registry price (the last plot takes the rounding)
      SELECT sum(price) INTO v_reg FROM aquaterra_plots WHERE id = ANY (b.plots);
      v_left := b.price;
      FOR p IN SELECT id, price, row_number() OVER (ORDER BY id) rn FROM aquaterra_plots WHERE id = ANY (b.plots) ORDER BY id LOOP
        v_share := CASE WHEN p.rn = v_n THEN v_left ELSE greatest(1, floor(b.price::numeric * p.price / greatest(v_reg, 1)))::bigint END;
        v_left := v_left - v_share;
        PERFORM aquaterra_agency_give('plot', p.id::text, me, greatest(v_share, 1));
      END LOOP;
      UPDATE aquaterra_plot_bundles SET status = 'sold', buyer = me, fee = v_fee, tax = v_tax, duty = v_duty, closed_at = now() WHERE id = b.id;
      UPDATE aquaterra_plot_bundles SET status = 'gone', closed_at = now() WHERE status = 'open' AND id <> b.id AND plots && b.plots;
      UPDATE aquaterra_agency_listings SET status = 'gone', closed_at = now() WHERE kind = 'plot' AND status = 'open' AND ref = ANY (SELECT unnest(b.plots)::text);
      PERFORM aquaterra_decor_tidy();
      INSERT INTO aquaterra_decor_log (email, kind, what, tide) VALUES (b.seller, 'sold', b.title, b.price), (me, 'bought', b.title, b.price + v_duty);
      PERFORM aquaterra_notice(b.seller, 'agency', format('First Light Realty sold your bundle %s to %s for %s TIDE. Commission %s, sales tax %s: %s TIDE came to your wallet.',
        b.title, aquaterra_name(me), b.price, v_fee, v_tax, b.price - v_fee - v_tax));
      res := jsonb_build_object('boughtBundle', b.id, 'price', b.price, 'duty', v_duty);

    ELSIF act <> 'decor' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_decor_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLERRM IN ('not_found', 'insufficient', 'not_owner', 'placed', 'full', 'nothing', 'name', 'color', 'price', 'too_many',
        'taken', 'count', 'listed', 'self', 'gone', 'plot_limit', 'pledged', 'auction', 'field', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_decor(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'decor route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Decor, Atelier and bundles: server/decor/decor.sql, same webhook.\n  IF act IN (''decor'', ''decorbuy'', ''decorplace'', ''decorremove'', ''decorcollect'', ''designadd'', ''designbuy'', ''designretire'', ''bundleadd'', ''bundlecancel'', ''bundlebuy'') THEN RETURN aquaterra_decor(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
