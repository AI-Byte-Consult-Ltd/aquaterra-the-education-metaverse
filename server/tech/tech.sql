-- AquaTerra technology tree (2026-11-29). One-off migration, safe to run again.
-- Run after economy, build, farm and industry. Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm):
-- aquaterra_farm() hands the actions tech | techgive to aquaterra_tech().
--
-- Eras in order (pos): Stone Age, Middle Ages, Steam, Electric, Ocean, Space, NICS, and later eras added at the end.
-- Technology is counted per realm (a group of lands). The founding lands stood in the world with factories, ferries,
-- skyscrapers and maglev, so for them everything up to Electric counts as researched: nothing built is ever taken away.
-- A newly opened land (Terra Incognita) is its own realm starting in the Stone Age, and its residents research the
-- eras there again one by one. Residents give TIDE and goods to the era being researched in a realm; when its goal is
-- met NICS AI runs the research for research_hours and the era opens in that realm.
-- Building designs: era designs are era * 100000 + k (era = id below, not pos). The founding catalogue (designs
-- below 100000: modern cottages and skyscrapers) needs the Electric Age in the plots realm. Stone and Middle Ages
-- have homes only, no skyscrapers.

CREATE TABLE IF NOT EXISTS aquaterra_tech_eras (
  era int PRIMARY KEY CHECK (era >= 1),           -- id, also the design prefix; never renumbered
  key text NOT NULL UNIQUE,
  tide_goal bigint NOT NULL DEFAULT 0,
  goods_goal jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {good: units}
  research_hours int NOT NULL DEFAULT 24,
  funded_at timestamptz,                           -- unused since realms (kept from the first rows)
  done_at timestamptz
);
ALTER TABLE aquaterra_tech_eras DROP CONSTRAINT IF EXISTS aquaterra_tech_eras_era_check;
ALTER TABLE aquaterra_tech_eras ADD CONSTRAINT aquaterra_tech_eras_era_check CHECK (era >= 1);
ALTER TABLE aquaterra_tech_eras ADD COLUMN IF NOT EXISTS pos int;
ALTER TABLE aquaterra_tech_eras ADD COLUMN IF NOT EXISTS towers boolean NOT NULL DEFAULT true;
INSERT INTO aquaterra_tech_eras (era, key, tide_goal, goods_goal, research_hours, pos, towers) VALUES
  (6, 'stone', 0, '{}', 0, 1, false),
  (7, 'medieval', 1500, '{"wood": 150, "stone": 150}', 12, 2, false),
  (1, 'steam', 5000, '{"bricks": 200, "iron": 150}', 18, 3, true),
  (2, 'electric', 10000, '{"steel": 200, "copper": 150, "glass": 150}', 24, 4, true),
  (3, 'ocean', 15000, '{"steel": 150, "glass": 200, "concrete": 150, "fish": 100}', 24, 5, true),
  (4, 'space', 40000, '{"steel": 400, "glass": 300, "copper": 200, "gold": 40}', 48, 6, true),
  (5, 'nics', 100000, '{"steel": 800, "glass": 600, "gold": 120, "materials": 500}', 72, 7, true)
ON CONFLICT (era) DO NOTHING;
-- the first rows had no position and no goals for the founding eras
UPDATE aquaterra_tech_eras SET pos = CASE key WHEN 'steam' THEN 3 WHEN 'electric' THEN 4 WHEN 'ocean' THEN 5 WHEN 'space' THEN 6 WHEN 'nics' THEN 7 END WHERE pos IS NULL;
UPDATE aquaterra_tech_eras SET tide_goal = 5000, goods_goal = '{"bricks": 200, "iron": 150}', research_hours = 18 WHERE key = 'steam' AND tide_goal = 0;
UPDATE aquaterra_tech_eras SET tide_goal = 10000, goods_goal = '{"steel": 200, "copper": 150, "glass": 150}', research_hours = 24 WHERE key = 'electric' AND tide_goal = 0;
-- The tree grows into the future: a new era is one more row with the next pos (and an unused era id >= 8). Its designs
-- build once it is open and look like the latest era with art until src/game/world/eras.ts gives it its own.
-- Never change or remove rows of eras that already exist.

CREATE TABLE IF NOT EXISTS aquaterra_tech_realms (
  realm text PRIMARY KEY,
  name text NOT NULL,
  lands text[] NOT NULL DEFAULT '{}',              -- aquaterra_districts.land values
  districts text[] NOT NULL DEFAULT '{}',          -- or district names
  start_pos int NOT NULL DEFAULT 1,                -- eras up to this position are open from the start
  created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO aquaterra_tech_realms (realm, name, start_pos, created_at) VALUES ('founding', 'Founding lands', 4, '2026-11-22') ON CONFLICT DO NOTHING;
-- Terra Incognita (thread of the Bridge): its districts come with land Terra Incognita once expeditions open the fog.
INSERT INTO aquaterra_tech_realms (realm, name, lands, start_pos) VALUES ('incognita', 'Terra Incognita', ARRAY['Terra Incognita'], 1) ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_tech_progress (
  realm text NOT NULL REFERENCES aquaterra_tech_realms (realm),
  era int NOT NULL REFERENCES aquaterra_tech_eras (era),
  funded_at timestamptz NOT NULL,
  done_at timestamptz NOT NULL,
  PRIMARY KEY (realm, era)
);
-- research of the founding lands already funded before realms existed
INSERT INTO aquaterra_tech_progress (realm, era, funded_at, done_at)
SELECT 'founding', era, funded_at, done_at FROM aquaterra_tech_eras WHERE funded_at IS NOT NULL AND pos > 4
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_tech_gifts (
  id bigserial PRIMARY KEY,
  era int NOT NULL REFERENCES aquaterra_tech_eras (era),
  email text NOT NULL,
  tide bigint NOT NULL DEFAULT 0,
  good text,
  units bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE aquaterra_tech_gifts ADD COLUMN IF NOT EXISTS realm text NOT NULL DEFAULT 'founding';
CREATE INDEX IF NOT EXISTS aquaterra_tech_gifts_era ON aquaterra_tech_gifts (era, email);

CREATE OR REPLACE FUNCTION aquaterra_tech_pos(e int) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT pos FROM aquaterra_tech_eras WHERE era = e $fn$;

CREATE OR REPLACE FUNCTION aquaterra_tech_done_in(rl text, e int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(aquaterra_tech_pos(e) <= (SELECT start_pos FROM aquaterra_tech_realms WHERE realm = rl), false)
      OR EXISTS (SELECT 1 FROM aquaterra_tech_progress WHERE realm = rl AND era = e AND done_at <= now())
$fn$;
-- open in the founding lands (kept for callers from before realms)
CREATE OR REPLACE FUNCTION aquaterra_tech_done(e int) RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT aquaterra_tech_done_in('founding', e) $fn$;
-- open anywhere (crafting is not tied to a plot)
CREATE OR REPLACE FUNCTION aquaterra_tech_done_any(e int) RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT EXISTS (SELECT 1 FROM aquaterra_tech_realms r WHERE aquaterra_tech_done_in(r.realm, e)) $fn$;

-- The realm of a plot: the realm that lists its land or district, else the founding lands.
CREATE OR REPLACE FUNCTION aquaterra_tech_realm_of(pid int) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT r.realm FROM aquaterra_plots p
      LEFT JOIN aquaterra_districts d ON d.name = p.district
      JOIN aquaterra_tech_realms r ON r.realm <> 'founding' AND (p.district = ANY (r.districts) OR d.land = ANY (r.lands))
      WHERE p.id = pid LIMIT 1), 'founding')
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_tech_design_ok(d int) RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT d < 100000 OR aquaterra_tech_done(d / 100000) $fn$;

-- Can this design go up on this plot? NULL when it can, else the error.
CREATE OR REPLACE FUNCTION aquaterra_tech_build_check(d int, pid int, kind text) RETURNS text LANGUAGE plpgsql STABLE AS $fn$
DECLARE rl text := aquaterra_tech_realm_of(pid); e int := d / 100000;
BEGIN
  IF e = 0 THEN
    -- the founding catalogue: modern homes and skyscrapers need the Electric Age
    RETURN CASE WHEN aquaterra_tech_done_in(rl, 2) THEN NULL ELSE 'era_locked' END;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM aquaterra_tech_eras WHERE era = e) OR NOT aquaterra_tech_done_in(rl, e) THEN RETURN 'era_locked'; END IF;
  IF kind = 'tower' AND NOT (SELECT towers FROM aquaterra_tech_eras WHERE era = e) THEN RETURN 'kind'; END IF;
  RETURN NULL;
END $fn$;

-- The era taking gifts in a realm: the first one by position that is neither open from the start nor funded.
DROP FUNCTION IF EXISTS aquaterra_tech_current();
CREATE OR REPLACE FUNCTION aquaterra_tech_current(rl text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT t.era FROM aquaterra_tech_eras t
  WHERE t.pos > (SELECT start_pos FROM aquaterra_tech_realms WHERE realm = rl)
    AND NOT EXISTS (SELECT 1 FROM aquaterra_tech_progress p WHERE p.realm = rl AND p.era = t.era)
  ORDER BY t.pos LIMIT 1
$fn$;

DROP FUNCTION IF EXISTS aquaterra_tech_tide_in(int);
DROP FUNCTION IF EXISTS aquaterra_tech_good_in(int, text);
DROP FUNCTION IF EXISTS aquaterra_tech_check(int);
DROP FUNCTION IF EXISTS aquaterra_tech_tree(text);
CREATE OR REPLACE FUNCTION aquaterra_tech_tide_in(rl text, e int) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(tide), 0)::bigint FROM aquaterra_tech_gifts WHERE realm = rl AND era = e
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_tech_good_in(rl text, e int, g text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(units), 0)::bigint FROM aquaterra_tech_gifts WHERE realm = rl AND era = e AND good = g
$fn$;

-- Is the eras goal met in the realm? Then NICS AI starts the research.
CREATE OR REPLACE FUNCTION aquaterra_tech_check(rl text, e int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE t aquaterra_tech_eras; r record;
BEGIN
  SELECT * INTO t FROM aquaterra_tech_eras WHERE era = e;
  IF EXISTS (SELECT 1 FROM aquaterra_tech_progress WHERE realm = rl AND era = e) THEN RETURN; END IF;
  IF aquaterra_tech_tide_in(rl, e) < t.tide_goal THEN RETURN; END IF;
  FOR r IN SELECT key, value::bigint AS goal FROM jsonb_each_text(t.goods_goal) LOOP
    IF aquaterra_tech_good_in(rl, e, r.key) < r.goal THEN RETURN; END IF;
  END LOOP;
  INSERT INTO aquaterra_tech_progress (realm, era, funded_at, done_at) VALUES (rl, e, now(), now() + make_interval(hours => t.research_hours));
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_tech_tree(me text, rl text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'realm', rl,
    'realms', (SELECT jsonb_agg(jsonb_build_object('realm', r.realm, 'name', r.name, 'districts', r.districts, 'lands', r.lands,
        'current', aquaterra_tech_current(r.realm),
        'open', (SELECT jsonb_agg(t.era ORDER BY t.pos) FROM aquaterra_tech_eras t WHERE aquaterra_tech_done_in(r.realm, t.era)))
        ORDER BY r.created_at, r.realm) FROM aquaterra_tech_realms r),
    'eras', (SELECT jsonb_agg(jsonb_build_object(
        'era', t.era, 'pos', t.pos, 'key', t.key, 'towers', t.towers, 'tideGoal', t.tide_goal, 'tideIn', aquaterra_tech_tide_in(rl, t.era),
        'goods', COALESCE((SELECT jsonb_object_agg(g.key, jsonb_build_object('goal', g.value::bigint, 'in', aquaterra_tech_good_in(rl, t.era, g.key)))
          FROM jsonb_each_text(t.goods_goal) g), '{}'::jsonb),
        'hours', t.research_hours, 'fundedAt', p.funded_at, 'doneAt', p.done_at, 'done', aquaterra_tech_done_in(rl, t.era),
        'start', t.pos <= (SELECT start_pos FROM aquaterra_tech_realms WHERE realm = rl),
        'patrons', COALESCE((SELECT jsonb_agg(q.p ORDER BY (q.p->>'value')::numeric DESC) FROM (
            SELECT jsonb_build_object('name', aquaterra_name(x.email), 'tide', sum(x.tide),
              'value', sum(x.tide) + sum(x.units * COALESCE((SELECT c.price FROM aquaterra_crops c WHERE c.key = x.good), 0))) AS p
            FROM aquaterra_tech_gifts x WHERE x.realm = rl AND x.era = t.era GROUP BY x.email LIMIT 10) q), '[]'::jsonb),
        'mine', CASE WHEN me IS NULL THEN NULL ELSE (SELECT jsonb_build_object('tide', COALESCE(sum(tide), 0), 'units', COALESCE(sum(units), 0))
          FROM aquaterra_tech_gifts WHERE realm = rl AND era = t.era AND email = me) END
      ) ORDER BY t.pos) FROM aquaterra_tech_eras t LEFT JOIN aquaterra_tech_progress p ON p.realm = rl AND p.era = t.era),
    'current', aquaterra_tech_current(rl),
    'store', CASE WHEN me IS NULL THEN NULL ELSE COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b
      WHERE b.email = me AND b.units > 0), '{}'::jsonb) END,
    'free', CASE WHEN me IS NULL THEN NULL ELSE greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)) END)
$fn$;

-- req: {action: tech | techgive, session, realm, era, units (TIDE), crop (good), qty}
CREATE OR REPLACE FUNCTION aquaterra_tech(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  rl text := COALESCE(NULLIF(req->>'realm', ''), 'founding');
  me text; e int; t aquaterra_tech_eras; v_tide bigint; v_good text; v_qty bigint; v_need bigint; v_have bigint; v_free bigint;
  res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'tech' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  -- the plot window asks by plot: the realm its land belongs to
  IF COALESCE(req->>'plotId', '') ~ '^[0-9]' AND NOT req->>'plotId' ~ '[^0-9]' AND length(req->>'plotId') <= 9 THEN rl := aquaterra_tech_realm_of((req->>'plotId')::int); END IF;
  IF NOT EXISTS (SELECT 1 FROM aquaterra_tech_realms WHERE realm = rl) THEN rl := 'founding'; END IF;
  BEGIN
    IF act = 'techgive' THEN
      e := COALESCE((req->>'era')::int, 0);
      PERFORM 1 FROM aquaterra_tech_realms WHERE realm = rl FOR UPDATE;
      IF e IS DISTINCT FROM aquaterra_tech_current(rl) THEN RAISE EXCEPTION 'era'; END IF;
      SELECT * INTO t FROM aquaterra_tech_eras WHERE era = e;
      v_tide := COALESCE((req->>'units')::bigint, 0);
      v_good := NULLIF(left(COALESCE(req->>'crop', ''), 20), '');
      v_qty := COALESCE((req->>'qty')::bigint, 0);
      IF v_tide <= 0 AND (v_good IS NULL OR v_qty <= 0) THEN RAISE EXCEPTION 'nothing'; END IF;
      IF v_tide > 0 THEN
        -- never more than the era still needs
        v_tide := least(v_tide, greatest(0, t.tide_goal - aquaterra_tech_tide_in(rl, e)));
        IF v_tide <= 0 THEN RAISE EXCEPTION 'full'; END IF;
        v_free := greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me));
        IF v_free < v_tide THEN RAISE EXCEPTION 'insufficient'; END IF;
        INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:research', now()) ON CONFLICT DO NOTHING;
        PERFORM aquaterra_move(me, 'state:research', v_tide, 'tech_gift', NULL,
          'Research: ' || t.key || ' era, ' || (SELECT name FROM aquaterra_tech_realms WHERE realm = rl), me);
        INSERT INTO aquaterra_tech_gifts (realm, era, email, tide) VALUES (rl, e, me, v_tide);
      END IF;
      IF v_good IS NOT NULL AND v_qty > 0 THEN
        IF NOT t.goods_goal ? v_good THEN RAISE EXCEPTION 'good'; END IF;
        v_need := greatest(0, (t.goods_goal->>v_good)::bigint - aquaterra_tech_good_in(rl, e, v_good));
        v_qty := least(v_qty, v_need);
        IF v_qty <= 0 THEN RAISE EXCEPTION 'full'; END IF;
        SELECT units INTO v_have FROM aquaterra_farm_barn WHERE email = me AND crop = v_good FOR UPDATE;
        IF COALESCE(v_have, 0) < v_qty THEN RAISE EXCEPTION 'insufficient'; END IF;
        UPDATE aquaterra_farm_barn SET units = units - v_qty WHERE email = me AND crop = v_good;
        INSERT INTO aquaterra_tech_gifts (realm, era, email, good, units) VALUES (rl, e, me, v_good, v_qty);
      END IF;
      PERFORM aquaterra_tech_check(rl, e);
      res := jsonb_build_object('gave', jsonb_build_object('tide', GREATEST(v_tide, 0), 'good', v_good, 'qty', GREATEST(v_qty, 0)));
    ELSIF act <> 'tech' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_tech_tree(me, rl);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN SQLERRM IN ('era', 'nothing', 'full', 'insufficient', 'good', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;
