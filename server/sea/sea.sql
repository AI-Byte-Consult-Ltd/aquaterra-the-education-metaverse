-- AquaTerra "Sea & Finds" (2026-12-16). One-off migration, safe to run again.
-- Run after economy, limits, governance, treasury, travel, boats, build, piers and farm.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- sea | boatbuy | fish | haul | comb | bankset | findsell | collect to aquaterra_sea().
--
-- Three things, first steps of the Upland comparison (decision of Alexander, 2026-12-16):
--  * Fishing. A resident buys a boat (once, TIDE to the State Treasury) and sends it to a fishing ground.
--    After the ground's hours the haul is brought in: fish, shrimp or mussels go to the storehouse (the same
--    goods as sea farms, sold at the Reserve or on the Harvest Market), and the boat may bring a Find.
--    A pier of one's own adds pier_catch_pct to the catch. Fuel for the far grounds goes to the State Treasury.
--  * Finds. 30 collectibles in 6 sets, four rarities. They come from hauls and from one free walk along the shore
--    a day. A full set (one of each of its 5 finds) is handed to the Museum of the Sea for a reward in TIDE from
--    the Reserve (income: income tax applies); spare finds can be sold to the Museum.
--  * Plot collections. Owning plots that belong together (in one district, water plots, coastal plots, on
--    several isles, in many districts) completes a collection; each plot in it earns an extra share of its own
--    plot income (bonus_pct of the 1% a day), paid from the Reserve when the resident collects. A plot counts
--    once, with the best bonus of the collections it is in. It waits at most income_cap_days, like plot income.

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_sea_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_sea_params (key, value, note) VALUES
  ('pier_catch_pct', 20, 'Extra catch, percent, for a resident who owns a finished pier'),
  ('comb_find_pct', 60, 'Chance of a Find on the daily walk along the shore, percent'),
  ('collect_cap_days', 7, 'Collection bonus stops growing after this many days'),
  ('trips_per_day', 12, 'Most hauls a resident can bring in a UTC day (all boats)')
ON CONFLICT (key) DO NOTHING;
DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM aquaterra_sea_params WHERE key = 'sea_start') THEN
    INSERT INTO aquaterra_sea_params (key, value, note) VALUES ('sea_start', extract(epoch FROM now()), 'Collections count from this moment (unix seconds)');
  END IF;
END $do$;
CREATE OR REPLACE FUNCTION aquaterra_sea_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_sea_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_sea_boat_types (
  key text PRIMARY KEY,
  price bigint NOT NULL,            -- TIDE, once, to the State Treasury
  catch_mult numeric NOT NULL,      -- times the ground's catch
  find_bonus int NOT NULL,          -- extra percent chance of a Find
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_sea_boat_types (key, price, catch_mult, find_bonus, sort) VALUES
  ('dinghy', 120, 1, 0, 1),
  ('trawler', 900, 2.5, 10, 2),
  ('explorer', 3000, 4, 20, 3)
ON CONFLICT (key) DO UPDATE SET price = EXCLUDED.price, catch_mult = EXCLUDED.catch_mult, find_bonus = EXCLUDED.find_bonus, sort = EXCLUDED.sort;

CREATE TABLE IF NOT EXISTS aquaterra_sea_grounds (
  key text PRIMARY KEY,
  hours int NOT NULL,
  fuel bigint NOT NULL,             -- TIDE a trip, to the State Treasury
  min_boat int NOT NULL,            -- sort of the smallest boat that may go
  catch jsonb NOT NULL,             -- {good: units a trip for a dinghy}
  find_pct int NOT NULL,            -- chance of a Find, percent
  sets text[] NOT NULL,             -- the sets its Finds come from
  rare_weight int NOT NULL,         -- shifts Finds to the rarer ones (0..100)
  sort int NOT NULL DEFAULT 0
);
-- A dinghy earns about 1 TIDE an hour of goods at Reserve prices (mussel 0.25, shrimp 0.17, fish 0.50).
INSERT INTO aquaterra_sea_grounds (key, hours, fuel, min_boat, catch, find_pct, sets, rare_weight, sort) VALUES
  ('shallows', 1, 0, 1, '{"mussel": 2, "shrimp": 3}', 20, ARRAY['shells', 'wreck', 'caravan'], 0, 1),
  ('reef', 3, 1, 1, '{"shrimp": 6, "fish": 4}', 35, ARRAY['shells', 'wreck', 'deep'], 15, 2),
  ('open', 8, 3, 2, '{"fish": 16, "shrimp": 8}', 55, ARRAY['wreck', 'deep', 'caravan', 'firstones'], 35, 3),
  ('abyss', 12, 6, 3, '{"fish": 26}', 75, ARRAY['deep', 'firstones', 'nics'], 60, 4)
ON CONFLICT (key) DO UPDATE SET hours = EXCLUDED.hours, fuel = EXCLUDED.fuel, min_boat = EXCLUDED.min_boat, catch = EXCLUDED.catch,
  find_pct = EXCLUDED.find_pct, sets = EXCLUDED.sets, rare_weight = EXCLUDED.rare_weight, sort = EXCLUDED.sort;

CREATE TABLE IF NOT EXISTS aquaterra_sea_sets (
  key text PRIMARY KEY,
  reward bigint NOT NULL,           -- TIDE from the Reserve for a full set
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_sea_sets (key, reward, sort) VALUES
  ('shells', 120, 1), ('wreck', 200, 2), ('caravan', 260, 3), ('deep', 340, 4), ('firstones', 450, 5), ('nics', 700, 6)
ON CONFLICT (key) DO UPDATE SET reward = EXCLUDED.reward, sort = EXCLUDED.sort;

CREATE TABLE IF NOT EXISTS aquaterra_sea_finds (
  key text PRIMARY KEY,
  set_key text NOT NULL REFERENCES aquaterra_sea_sets (key),
  rarity int NOT NULL CHECK (rarity BETWEEN 1 AND 4),   -- 1 common, 2 uncommon, 3 rare, 4 legendary
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_sea_finds (key, set_key, rarity, sort) VALUES
  ('cowrie', 'shells', 1, 1), ('scallop', 'shells', 1, 2), ('conch', 'shells', 2, 3), ('nautilus', 'shells', 3, 4), ('pearl', 'shells', 4, 5),
  ('anchor', 'wreck', 1, 1), ('bell', 'wreck', 1, 2), ('compass', 'wreck', 2, 3), ('logbook', 'wreck', 3, 4), ('doubloon', 'wreck', 4, 5),
  ('spicejar', 'caravan', 1, 1), ('silk', 'caravan', 1, 2), ('lamp', 'caravan', 2, 3), ('astrolabe', 'caravan', 3, 4), ('sapphire', 'caravan', 4, 5),
  ('jelly', 'deep', 1, 1), ('lure', 'deep', 1, 2), ('tooth', 'deep', 2, 3), ('crystal', 'deep', 3, 4), ('krakeneye', 'deep', 4, 5),
  ('tablet', 'firstones', 1, 1), ('bronzekey', 'firstones', 1, 2), ('idol', 'firstones', 2, 3), ('starmap', 'firstones', 3, 4), ('crown', 'firstones', 4, 5),
  ('shard', 'nics', 1, 1), ('buoy', 'nics', 1, 2), ('core', 'nics', 2, 3), ('prism', 'nics', 3, 4), ('seed', 'nics', 4, 5)
ON CONFLICT (key) DO UPDATE SET set_key = EXCLUDED.set_key, rarity = EXCLUDED.rarity, sort = EXCLUDED.sort;

-- What the Museum pays for one spare Find, by rarity.
CREATE TABLE IF NOT EXISTS aquaterra_sea_rarity (rarity int PRIMARY KEY, weight int NOT NULL, museum bigint NOT NULL);
INSERT INTO aquaterra_sea_rarity (rarity, weight, museum) VALUES (1, 60, 2), (2, 25, 6), (3, 11, 20), (4, 4, 70)
ON CONFLICT (rarity) DO UPDATE SET weight = EXCLUDED.weight, museum = EXCLUDED.museum;

CREATE TABLE IF NOT EXISTS aquaterra_sea_collections (
  key text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('district', 'water', 'coastal', 'isles', 'districts')),
  need int NOT NULL,
  bonus_pct int NOT NULL,           -- extra plot income, percent of the plot's own income
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_sea_collections (key, kind, need, bonus_pct, sort) VALUES
  ('neighbours', 'district', 4, 5, 1),
  ('quarter', 'district', 10, 10, 2),
  ('patron', 'district', 25, 15, 3),
  ('harbour', 'water', 3, 10, 4),
  ('fleet', 'water', 10, 15, 5),
  ('coast', 'coastal', 5, 10, 6),
  ('islands', 'isles', 3, 10, 7),
  ('explorer', 'districts', 5, 5, 8)
ON CONFLICT (key) DO UPDATE SET kind = EXCLUDED.kind, need = EXCLUDED.need, bonus_pct = EXCLUDED.bonus_pct, sort = EXCLUDED.sort;

-- ------------------------------------------------------------------ state

CREATE TABLE IF NOT EXISTS aquaterra_sea_boats (
  email text NOT NULL,
  boat text NOT NULL REFERENCES aquaterra_sea_boat_types (key),
  bought_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, boat)
);
CREATE TABLE IF NOT EXISTS aquaterra_sea_trips (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  boat text NOT NULL,
  ground text NOT NULL REFERENCES aquaterra_sea_grounds (key),
  fuel bigint NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  hauled_at timestamptz,
  catch jsonb,
  find text
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_sea_trips_out ON aquaterra_sea_trips (email, boat) WHERE hauled_at IS NULL;
CREATE INDEX IF NOT EXISTS aquaterra_sea_trips_email ON aquaterra_sea_trips (email, started_at DESC);
CREATE TABLE IF NOT EXISTS aquaterra_sea_items (
  email text NOT NULL,
  find text NOT NULL REFERENCES aquaterra_sea_finds (key),
  qty int NOT NULL DEFAULT 0 CHECK (qty >= 0),
  first_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, find)
);
CREATE TABLE IF NOT EXISTS aquaterra_sea_banked (
  email text NOT NULL,
  set_key text NOT NULL REFERENCES aquaterra_sea_sets (key),
  times int NOT NULL DEFAULT 0,
  first_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, set_key)
);
CREATE TABLE IF NOT EXISTS aquaterra_sea_combs (email text NOT NULL, day date NOT NULL, find text, PRIMARY KEY (email, day));
CREATE TABLE IF NOT EXISTS aquaterra_sea_collected (email text PRIMARY KEY, at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS aquaterra_sea_log (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  kind text NOT NULL,               -- boat | trip | haul | comb | set | sell | collect
  what text,
  units bigint NOT NULL DEFAULT 0,
  tide bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_sea_log_email ON aquaterra_sea_log (email, at DESC);

-- ------------------------------------------------------------------ helpers

-- A random Find from some sets; rare_weight moves chances from common to rare ones.
CREATE OR REPLACE FUNCTION aquaterra_sea_roll(sets text[], rare_weight int) RETURNS text LANGUAGE plpgsql VOLATILE AS $fn$
DECLARE v_set text; v_r int; v_total numeric; v_pick numeric; r record;
BEGIN
  v_set := sets[1 + floor(random() * array_length(sets, 1))::int];
  SELECT sum(weight * (1 + rare_weight * (rarity - 1) / 100.0)) INTO v_total FROM aquaterra_sea_rarity;
  v_pick := random() * v_total;
  v_r := 4;
  FOR r IN SELECT rarity, weight * (1 + rare_weight * (rarity - 1) / 100.0) AS w FROM aquaterra_sea_rarity ORDER BY rarity LOOP
    IF v_pick < r.w THEN v_r := r.rarity; EXIT; END IF;
    v_pick := v_pick - r.w;
  END LOOP;
  RETURN (SELECT key FROM aquaterra_sea_finds WHERE set_key = v_set AND rarity = v_r ORDER BY random() LIMIT 1);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_sea_give(who text, f text) RETURNS void LANGUAGE sql AS $fn$
  INSERT INTO aquaterra_sea_items (email, find, qty) VALUES (who, f, 1)
  ON CONFLICT (email, find) DO UPDATE SET qty = aquaterra_sea_items.qty + 1
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_sea_has_pier(who text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_piers p JOIN aquaterra_plot_owners o ON o.plot_id = p.plot_id
    WHERE o.owner = who AND p.ready_at <= now())
$fn$;

-- Owned plots and the collections each one is in (coll, bonus).
CREATE OR REPLACE FUNCTION aquaterra_sea_cover(who text) RETURNS TABLE (plot_id int, coll text, bonus int) LANGUAGE sql STABLE AS $fn$
  WITH mine AS (
    SELECT o.plot_id, o.price_paid, p.district, p.isle, p.address LIKE 'Water Plot %' AS water,
      COALESCE((SELECT s.coastal FROM aquaterra_build_sites s WHERE s.plot_id = o.plot_id), false) AS coastal
    FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = who
  ), by_district AS (SELECT district, count(*) n FROM mine WHERE NOT water GROUP BY district)
  SELECT m.plot_id, c.key, c.bonus_pct FROM mine m JOIN by_district d ON d.district = m.district AND NOT m.water
    JOIN aquaterra_sea_collections c ON c.kind = 'district' AND d.n >= c.need
  UNION ALL
  SELECT m.plot_id, c.key, c.bonus_pct FROM mine m JOIN aquaterra_sea_collections c ON c.kind = 'water'
    WHERE m.water AND (SELECT count(*) FROM mine WHERE water) >= c.need
  UNION ALL
  SELECT m.plot_id, c.key, c.bonus_pct FROM mine m JOIN aquaterra_sea_collections c ON c.kind = 'coastal'
    WHERE m.coastal AND (SELECT count(*) FROM mine WHERE coastal) >= c.need
  UNION ALL
  -- the dearest plot on each isle
  SELECT x.plot_id, c.key, c.bonus_pct FROM (
      SELECT DISTINCT ON (isle) plot_id FROM mine WHERE isle IS NOT NULL AND isle >= 0 AND NOT water ORDER BY isle, price_paid DESC, plot_id) x
    JOIN aquaterra_sea_collections c ON c.kind = 'isles'
    WHERE (SELECT count(DISTINCT isle) FROM mine WHERE isle IS NOT NULL AND isle >= 0 AND NOT water) >= c.need
  UNION ALL
  -- the dearest plot in each district
  SELECT x.plot_id, c.key, c.bonus_pct FROM (
      SELECT DISTINCT ON (district) plot_id FROM mine ORDER BY district, price_paid DESC, plot_id) x
    JOIN aquaterra_sea_collections c ON c.kind = 'districts'
    WHERE (SELECT count(DISTINCT district) FROM mine) >= c.need
$fn$;

-- Collection bonus waiting for a resident, in TIDE (with cents).
CREATE OR REPLACE FUNCTION aquaterra_sea_pending(who text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(o.price_paid
      * COALESCE((SELECT value FROM aquaterra_economy_params WHERE key = 'income_bp_per_day'), 100) / 10000.0
      * b.bonus / 100.0
      * least(aquaterra_sea_param('collect_cap_days'),
          extract(epoch FROM now() - greatest(o.bought_at, to_timestamp(aquaterra_sea_param('sea_start')),
            COALESCE((SELECT at FROM aquaterra_sea_collected WHERE email = who), '-infinity'::timestamptz))) / 86400.0)), 0)
  FROM (SELECT plot_id, max(bonus) bonus FROM aquaterra_sea_cover(who) GROUP BY plot_id) b
  JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id AND o.owner = who
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_sea_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_sea_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb; today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  res := jsonb_build_object(
    'boats', (SELECT jsonb_agg(jsonb_build_object('key', key, 'price', price, 'catchMult', catch_mult, 'findBonus', find_bonus, 'tier', sort) ORDER BY sort) FROM aquaterra_sea_boat_types),
    'grounds', (SELECT jsonb_agg(jsonb_build_object('key', key, 'hours', hours, 'fuel', fuel, 'minTier', min_boat, 'catch', catch,
        'findPct', find_pct, 'sets', to_jsonb(sets)) ORDER BY sort) FROM aquaterra_sea_grounds),
    'sets', (SELECT jsonb_agg(jsonb_build_object('key', s.key, 'reward', s.reward,
        'finds', (SELECT jsonb_agg(jsonb_build_object('key', f.key, 'rarity', f.rarity) ORDER BY f.sort) FROM aquaterra_sea_finds f WHERE f.set_key = s.key)) ORDER BY s.sort)
      FROM aquaterra_sea_sets s),
    'museum', (SELECT jsonb_object_agg(rarity, museum) FROM aquaterra_sea_rarity),
    'collections', (SELECT jsonb_agg(jsonb_build_object('key', key, 'kind', kind, 'need', need, 'bonusPct', bonus_pct) ORDER BY sort) FROM aquaterra_sea_collections),
    'rules', jsonb_build_object('pierPct', aquaterra_sea_param('pier_catch_pct'), 'combPct', aquaterra_sea_param('comb_find_pct'),
      'capDays', aquaterra_sea_param('collect_cap_days'), 'tripsPerDay', aquaterra_sea_param('trips_per_day')),
    'leaders', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(x.email), 'sets', x.sets, 'finds', x.finds) ORDER BY x.sets DESC, x.finds DESC)
      FROM (SELECT i.email, COALESCE((SELECT sum(times) FROM aquaterra_sea_banked b WHERE b.email = i.email), 0) sets, count(*) finds
            FROM aquaterra_sea_items i WHERE i.qty > 0 OR EXISTS (SELECT 1 FROM aquaterra_sea_banked b WHERE b.email = i.email)
            GROUP BY i.email ORDER BY 2 DESC, 3 DESC LIMIT 10) x), '[]'::jsonb),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'free', aquaterra_sea_free(me),
    'pier', aquaterra_sea_has_pier(me),
    'boats', COALESCE((SELECT jsonb_agg(b.boat ORDER BY t.sort) FROM aquaterra_sea_boats b JOIN aquaterra_sea_boat_types t ON t.key = b.boat WHERE b.email = me), '[]'::jsonb),
    'trips', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'boat', boat, 'ground', ground, 'started', floor(extract(epoch FROM started_at)),
        'ends', floor(extract(epoch FROM ends_at))) ORDER BY id) FROM aquaterra_sea_trips WHERE email = me AND hauled_at IS NULL), '[]'::jsonb),
    'haulsToday', (SELECT count(*) FROM aquaterra_sea_trips WHERE email = me AND (hauled_at AT TIME ZONE 'UTC')::date = today),
    'combed', EXISTS (SELECT 1 FROM aquaterra_sea_combs WHERE email = me AND day = today),
    'items', COALESCE((SELECT jsonb_object_agg(find, qty) FROM aquaterra_sea_items WHERE email = me AND qty > 0), '{}'::jsonb),
    'seen', COALESCE((SELECT jsonb_agg(find) FROM aquaterra_sea_items WHERE email = me), '[]'::jsonb),
    'banked', COALESCE((SELECT jsonb_object_agg(set_key, times) FROM aquaterra_sea_banked WHERE email = me), '{}'::jsonb),
    'store', COALESCE((SELECT jsonb_object_agg(crop, units) FROM aquaterra_farm_barn WHERE email = me AND crop IN ('fish', 'shrimp', 'mussel') AND units > 0), '{}'::jsonb),
    'collections', COALESCE((SELECT jsonb_object_agg(coll, n) FROM (SELECT coll, count(*) n FROM aquaterra_sea_cover(me) GROUP BY coll) c), '{}'::jsonb),
    'progress', (WITH mine AS (
        SELECT p.district, p.isle, p.address LIKE 'Water Plot %' AS water,
          COALESCE((SELECT s.coastal FROM aquaterra_build_sites s WHERE s.plot_id = o.plot_id), false) AS coastal
        FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = me)
      SELECT jsonb_build_object(
        'district', COALESCE((SELECT max(n) FROM (SELECT count(*) n FROM mine WHERE NOT water GROUP BY district) d), 0),
        'bestDistrict', (SELECT district FROM mine WHERE NOT water GROUP BY district ORDER BY count(*) DESC, district LIMIT 1),
        'water', (SELECT count(*) FROM mine WHERE water),
        'coastal', (SELECT count(*) FROM mine WHERE coastal),
        'isles', (SELECT count(DISTINCT isle) FROM mine WHERE isle IS NOT NULL AND isle >= 0 AND NOT water),
        'districts', (SELECT count(DISTINCT district) FROM mine))),
    'bonusPlots', (SELECT count(DISTINCT plot_id) FROM aquaterra_sea_cover(me)),
    'pending', floor(aquaterra_sea_pending(me) * 100) / 100,
    'log', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', kind, 'what', what, 'units', units, 'tide', tide, 'at', floor(extract(epoch FROM at))) ORDER BY id DESC)
      FROM (SELECT * FROM aquaterra_sea_log WHERE email = me ORDER BY id DESC LIMIT 15) l), '[]'::jsonb)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action: sea | boatbuy | fish | haul | comb | bankset | findsell | collect, session, boat, ground, set, find, qty}
CREATE OR REPLACE FUNCTION aquaterra_sea(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; bt aquaterra_sea_boat_types; g aquaterra_sea_grounds; tr aquaterra_sea_trips; st aquaterra_sea_sets;
  v_find text; v_qty int; v_have int; v_tide bigint; v_amt numeric; v_catch jsonb := '{}'::jsonb; c record; v_units bigint;
  v_mult numeric; v_lid bigint; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'sea' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    IF act = 'boatbuy' THEN
      SELECT * INTO bt FROM aquaterra_sea_boat_types WHERE key = left(COALESCE(req->>'boat', ''), 20);
      IF bt.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_sea_boats WHERE email = me AND boat = bt.key) THEN RAISE EXCEPTION 'owned'; END IF;
      IF aquaterra_sea_free(me) < bt.price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', bt.price, 'sea_boat', NULL, 'Boat: ' || bt.key, me);
      INSERT INTO aquaterra_sea_boats (email, boat) VALUES (me, bt.key);
      INSERT INTO aquaterra_sea_log (email, kind, what, tide) VALUES (me, 'boat', bt.key, bt.price);
      res := jsonb_build_object('bought', bt.key);

    ELSIF act = 'fish' THEN
      SELECT * INTO bt FROM aquaterra_sea_boat_types WHERE key = left(COALESCE(req->>'boat', ''), 20);
      IF bt.key IS NULL OR NOT EXISTS (SELECT 1 FROM aquaterra_sea_boats WHERE email = me AND boat = bt.key) THEN RAISE EXCEPTION 'no_boat'; END IF;
      SELECT * INTO g FROM aquaterra_sea_grounds WHERE key = left(COALESCE(req->>'ground', ''), 20);
      IF g.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF bt.sort < g.min_boat THEN RAISE EXCEPTION 'boat_small'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_sea_trips WHERE email = me AND boat = bt.key AND hauled_at IS NULL) THEN RAISE EXCEPTION 'at_sea'; END IF;
      IF g.fuel > 0 THEN
        IF aquaterra_sea_free(me) < g.fuel THEN RAISE EXCEPTION 'insufficient'; END IF;
        INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
        PERFORM aquaterra_move(me, 'state:treasury', g.fuel, 'sea_fuel', NULL, 'Fuel: ' || g.key, me);
      END IF;
      INSERT INTO aquaterra_sea_trips (email, boat, ground, fuel, ends_at) VALUES (me, bt.key, g.key, g.fuel, now() + make_interval(hours => g.hours))
      RETURNING * INTO tr;
      INSERT INTO aquaterra_sea_log (email, kind, what, tide) VALUES (me, 'trip', g.key, g.fuel);
      res := jsonb_build_object('sailed', jsonb_build_object('boat', bt.key, 'ground', g.key, 'ends', floor(extract(epoch FROM tr.ends_at))));

    ELSIF act = 'haul' THEN
      SELECT * INTO tr FROM aquaterra_sea_trips WHERE email = me AND boat = left(COALESCE(req->>'boat', ''), 20) AND hauled_at IS NULL FOR UPDATE;
      IF tr.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF tr.ends_at > now() THEN RAISE EXCEPTION 'not_ready'; END IF;
      IF (SELECT count(*) FROM aquaterra_sea_trips WHERE email = me AND (hauled_at AT TIME ZONE 'UTC')::date = today) >= aquaterra_sea_param('trips_per_day') THEN
        RAISE EXCEPTION 'limit';
      END IF;
      SELECT * INTO g FROM aquaterra_sea_grounds WHERE key = tr.ground;
      SELECT * INTO bt FROM aquaterra_sea_boat_types WHERE key = tr.boat;
      v_mult := bt.catch_mult * (1 + CASE WHEN aquaterra_sea_has_pier(me) THEN aquaterra_sea_param('pier_catch_pct') ELSE 0 END / 100.0);
      FOR c IN SELECT key, value::numeric AS n FROM jsonb_each_text(g.catch) LOOP
        v_units := greatest(1, round(c.n * v_mult * (0.7 + random() * 0.6)))::bigint;
        PERFORM aquaterra_farm_put(me, c.key, v_units);
        v_catch := v_catch || jsonb_build_object(c.key, v_units);
      END LOOP;
      IF random() * 100 < g.find_pct + bt.find_bonus THEN
        v_find := aquaterra_sea_roll(g.sets, g.rare_weight);
        PERFORM aquaterra_sea_give(me, v_find);
      END IF;
      UPDATE aquaterra_sea_trips SET hauled_at = now(), catch = v_catch, find = v_find WHERE id = tr.id;
      INSERT INTO aquaterra_sea_log (email, kind, what, units) VALUES (me, 'haul', g.key,
        (SELECT COALESCE(sum(value::bigint), 0) FROM jsonb_each_text(v_catch)));
      res := jsonb_build_object('hauled', jsonb_build_object('catch', v_catch, 'find', v_find));

    ELSIF act = 'comb' THEN
      IF EXISTS (SELECT 1 FROM aquaterra_sea_combs WHERE email = me AND day = today) THEN RAISE EXCEPTION 'done'; END IF;
      IF random() * 100 < aquaterra_sea_param('comb_find_pct') THEN
        v_find := aquaterra_sea_roll(ARRAY['shells', 'wreck', 'caravan', 'nics'], 0);
        PERFORM aquaterra_sea_give(me, v_find);
      END IF;
      INSERT INTO aquaterra_sea_combs (email, day, find) VALUES (me, today, v_find);
      INSERT INTO aquaterra_sea_log (email, kind, what) VALUES (me, 'comb', v_find);
      res := jsonb_build_object('combed', jsonb_build_object('find', v_find));

    ELSIF act = 'bankset' THEN
      SELECT * INTO st FROM aquaterra_sea_sets WHERE key = left(COALESCE(req->>'set', ''), 20);
      IF st.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      PERFORM 1 FROM aquaterra_sea_items WHERE email = me FOR UPDATE;
      IF EXISTS (SELECT 1 FROM aquaterra_sea_finds f WHERE f.set_key = st.key
          AND COALESCE((SELECT qty FROM aquaterra_sea_items i WHERE i.email = me AND i.find = f.key), 0) < 1) THEN
        RAISE EXCEPTION 'incomplete';
      END IF;
      UPDATE aquaterra_sea_items SET qty = qty - 1 WHERE email = me AND find IN (SELECT key FROM aquaterra_sea_finds WHERE set_key = st.key);
      PERFORM aquaterra_move('treasury', me, st.reward, 'income', NULL, 'Museum of the Sea: set ' || st.key, me);
      INSERT INTO aquaterra_sea_banked (email, set_key, times) VALUES (me, st.key, 1)
      ON CONFLICT (email, set_key) DO UPDATE SET times = aquaterra_sea_banked.times + 1;
      INSERT INTO aquaterra_sea_log (email, kind, what, tide) VALUES (me, 'set', st.key, st.reward);
      res := jsonb_build_object('banked', jsonb_build_object('set', st.key, 'tide', st.reward,
        'times', (SELECT times FROM aquaterra_sea_banked WHERE email = me AND set_key = st.key)));

    ELSIF act = 'findsell' THEN
      v_find := left(COALESCE(req->>'find', ''), 20);
      IF COALESCE(req->>'qty', '1') ~ '[^0-9]' OR length(COALESCE(req->>'qty', '1')) NOT BETWEEN 1 AND 4 THEN RAISE EXCEPTION 'qty'; END IF;
      v_qty := COALESCE(req->>'qty', '1')::int;
      IF v_qty < 1 THEN RAISE EXCEPTION 'qty'; END IF;
      SELECT qty INTO v_have FROM aquaterra_sea_items WHERE email = me AND find = v_find FOR UPDATE;
      IF v_have IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF v_have < v_qty THEN RAISE EXCEPTION 'qty'; END IF;
      v_tide := v_qty * (SELECT r.museum FROM aquaterra_sea_finds f JOIN aquaterra_sea_rarity r ON r.rarity = f.rarity WHERE f.key = v_find);
      UPDATE aquaterra_sea_items SET qty = qty - v_qty WHERE email = me AND find = v_find;
      PERFORM aquaterra_move('treasury', me, v_tide, 'income', NULL, 'Museum of the Sea: ' || v_qty || ' x ' || v_find, me);
      INSERT INTO aquaterra_sea_log (email, kind, what, units, tide) VALUES (me, 'sell', v_find, v_qty, v_tide);
      res := jsonb_build_object('sold', jsonb_build_object('find', v_find, 'qty', v_qty, 'tide', v_tide));

    ELSIF act = 'collect' THEN
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      v_amt := aquaterra_sea_pending(me);
      v_tide := floor(v_amt)::bigint;
      IF v_tide < 1 THEN RAISE EXCEPTION 'nothing'; END IF;
      PERFORM aquaterra_move('treasury', me, v_tide, 'income', NULL, 'Plot collections bonus', me);
      INSERT INTO aquaterra_sea_collected (email, at) VALUES (me, now()) ON CONFLICT (email) DO UPDATE SET at = now();
      INSERT INTO aquaterra_sea_log (email, kind, tide) VALUES (me, 'collect', v_tide);
      res := jsonb_build_object('collected', v_tide);

    ELSIF act <> 'sea' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_sea_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'at_sea'
      WHEN SQLERRM IN ('not_found', 'owned', 'insufficient', 'no_boat', 'boat_small', 'at_sea', 'not_ready', 'limit', 'done',
        'incomplete', 'qty', 'nothing', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_sea(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'sea route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Sea & Finds: server/sea/sea.sql, same webhook.\n  IF act IN (''sea'', ''boatbuy'', ''fish'', ''haul'', ''comb'', ''bankset'', ''findsell'', ''collect'') THEN RETURN aquaterra_sea(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
