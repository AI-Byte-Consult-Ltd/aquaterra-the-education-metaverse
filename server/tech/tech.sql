-- AquaTerra city technology tree (2026-11-29). One-off migration, safe to run again.
-- Run after economy, build, farm and industry. Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm):
-- aquaterra_farm() hands the actions tech | techgive to aquaterra_tech().
--
-- The whole city researches five eras one after another. Residents give TIDE and goods from their storehouse
-- to the era being researched; when its goal is met NICS AI runs the research for research_hours and the era opens.
-- Nothing already in the world is taken away: eras 1 (factories, ferries) and 2 (skyscrapers, maglev) stood in the
-- world from the founding and count as researched. Orbit opened early, so the Space era adds new things only.
-- An open era unlocks its own building designs: design numbers era * 100000 + k (aquaterra_tech_design_ok).

CREATE TABLE IF NOT EXISTS aquaterra_tech_eras (
  era int PRIMARY KEY CHECK (era BETWEEN 1 AND 9),
  key text NOT NULL UNIQUE,
  tide_goal bigint NOT NULL DEFAULT 0,
  goods_goal jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {good: units}
  research_hours int NOT NULL DEFAULT 24,
  funded_at timestamptz,                           -- goal met, NICS AI researching
  done_at timestamptz                              -- open from this moment
);
INSERT INTO aquaterra_tech_eras (era, key, tide_goal, goods_goal, research_hours, funded_at, done_at) VALUES
  (1, 'steam', 0, '{}', 0, '2026-11-22', '2026-11-22'),
  (2, 'electric', 0, '{}', 0, '2026-11-22', '2026-11-22'),
  (3, 'ocean', 15000, '{"steel": 150, "glass": 200, "concrete": 150, "fish": 100}', 24, NULL, NULL),
  (4, 'space', 40000, '{"steel": 400, "glass": 300, "copper": 200, "gold": 40}', 48, NULL, NULL),
  (5, 'nics', 100000, '{"steel": 800, "glass": 600, "gold": 120, "materials": 500}', 72, NULL, NULL)
ON CONFLICT (era) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_tech_gifts (
  id bigserial PRIMARY KEY,
  era int NOT NULL REFERENCES aquaterra_tech_eras (era),
  email text NOT NULL,
  tide bigint NOT NULL DEFAULT 0,
  good text,
  units bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_tech_gifts_era ON aquaterra_tech_gifts (era, email);

CREATE OR REPLACE FUNCTION aquaterra_tech_done(e int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT done_at <= now() FROM aquaterra_tech_eras WHERE era = e), false)
$fn$;

-- May a building of this design number go up? Designs below 100000 are the founding catalogue, always open.
CREATE OR REPLACE FUNCTION aquaterra_tech_design_ok(d int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT d < 100000 OR aquaterra_tech_done(d / 100000)
$fn$;

-- The era taking gifts now: the first one not yet funded.
CREATE OR REPLACE FUNCTION aquaterra_tech_current() RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT min(era) FROM aquaterra_tech_eras WHERE funded_at IS NULL
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_tech_tide_in(e int) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(tide), 0)::bigint FROM aquaterra_tech_gifts WHERE era = e
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_tech_good_in(e int, g text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(units), 0)::bigint FROM aquaterra_tech_gifts WHERE era = e AND good = g
$fn$;

-- Is the era's goal met? Then NICS AI starts the research.
CREATE OR REPLACE FUNCTION aquaterra_tech_check(e int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE t aquaterra_tech_eras; r record;
BEGIN
  SELECT * INTO t FROM aquaterra_tech_eras WHERE era = e FOR UPDATE;
  IF t.era IS NULL OR t.funded_at IS NOT NULL THEN RETURN; END IF;
  IF aquaterra_tech_tide_in(e) < t.tide_goal THEN RETURN; END IF;
  FOR r IN SELECT key, value::bigint AS goal FROM jsonb_each_text(t.goods_goal) LOOP
    IF aquaterra_tech_good_in(e, r.key) < r.goal THEN RETURN; END IF;
  END LOOP;
  UPDATE aquaterra_tech_eras SET funded_at = now(), done_at = now() + make_interval(hours => research_hours) WHERE era = e;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_tech_tree(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'eras', (SELECT jsonb_agg(jsonb_build_object(
        'era', t.era, 'key', t.key, 'tideGoal', t.tide_goal, 'tideIn', aquaterra_tech_tide_in(t.era),
        'goods', COALESCE((SELECT jsonb_object_agg(g.key, jsonb_build_object('goal', g.value::bigint, 'in', aquaterra_tech_good_in(t.era, g.key)))
          FROM jsonb_each_text(t.goods_goal) g), '{}'::jsonb),
        'hours', t.research_hours, 'fundedAt', t.funded_at, 'doneAt', t.done_at, 'done', COALESCE(t.done_at <= now(), false),
        'patrons', COALESCE((SELECT jsonb_agg(p ORDER BY (p->>'value')::numeric DESC) FROM (
            SELECT jsonb_build_object('name', aquaterra_name(x.email), 'tide', sum(x.tide),
              'value', sum(x.tide) + sum(x.units * COALESCE((SELECT c.price FROM aquaterra_crops c WHERE c.key = x.good), 0))) AS p
            FROM aquaterra_tech_gifts x WHERE x.era = t.era GROUP BY x.email ORDER BY 1 LIMIT 10) q), '[]'::jsonb),
        'mine', CASE WHEN me IS NULL THEN NULL ELSE (SELECT jsonb_build_object('tide', COALESCE(sum(tide), 0), 'units', COALESCE(sum(units), 0))
          FROM aquaterra_tech_gifts WHERE era = t.era AND email = me) END
      ) ORDER BY t.era) FROM aquaterra_tech_eras t),
    'current', aquaterra_tech_current(),
    'store', CASE WHEN me IS NULL THEN NULL ELSE COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b
      WHERE b.email = me AND b.units > 0), '{}'::jsonb) END,
    'free', CASE WHEN me IS NULL THEN NULL ELSE greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)) END)
$fn$;

-- req: {action: tech | techgive, session, era, units (TIDE), crop (good), qty}
CREATE OR REPLACE FUNCTION aquaterra_tech(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; e int; t aquaterra_tech_eras; v_tide bigint; v_good text; v_qty bigint; v_need bigint; v_have bigint; v_free bigint;
  res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'tech' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    IF act = 'techgive' THEN
      e := COALESCE((req->>'era')::int, 0);
      IF e IS DISTINCT FROM aquaterra_tech_current() THEN RAISE EXCEPTION 'era'; END IF;
      SELECT * INTO t FROM aquaterra_tech_eras WHERE era = e FOR UPDATE;
      v_tide := COALESCE((req->>'units')::bigint, 0);
      v_good := NULLIF(left(COALESCE(req->>'crop', ''), 20), '');
      v_qty := COALESCE((req->>'qty')::bigint, 0);
      IF v_tide <= 0 AND (v_good IS NULL OR v_qty <= 0) THEN RAISE EXCEPTION 'nothing'; END IF;
      IF v_tide > 0 THEN
        -- never more than the era still needs
        v_tide := least(v_tide, greatest(0, t.tide_goal - aquaterra_tech_tide_in(e)));
        IF v_tide <= 0 THEN RAISE EXCEPTION 'full'; END IF;
        v_free := greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me));
        IF v_free < v_tide THEN RAISE EXCEPTION 'insufficient'; END IF;
        INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:research', now()) ON CONFLICT DO NOTHING;
        PERFORM aquaterra_move(me, 'state:research', v_tide, 'tech_gift', NULL, 'City research: ' || t.key || ' era', me);
        INSERT INTO aquaterra_tech_gifts (era, email, tide) VALUES (e, me, v_tide);
      END IF;
      IF v_good IS NOT NULL AND v_qty > 0 THEN
        IF NOT t.goods_goal ? v_good THEN RAISE EXCEPTION 'good'; END IF;
        v_need := greatest(0, (t.goods_goal->>v_good)::bigint - aquaterra_tech_good_in(e, v_good));
        v_qty := least(v_qty, v_need);
        IF v_qty <= 0 THEN RAISE EXCEPTION 'full'; END IF;
        SELECT units INTO v_have FROM aquaterra_farm_barn WHERE email = me AND crop = v_good FOR UPDATE;
        IF COALESCE(v_have, 0) < v_qty THEN RAISE EXCEPTION 'insufficient'; END IF;
        UPDATE aquaterra_farm_barn SET units = units - v_qty WHERE email = me AND crop = v_good;
        INSERT INTO aquaterra_tech_gifts (era, email, good, units) VALUES (e, me, v_good, v_qty);
      END IF;
      PERFORM aquaterra_tech_check(e);
      res := jsonb_build_object('gave', jsonb_build_object('tide', GREATEST(v_tide, 0), 'good', v_good, 'qty', GREATEST(v_qty, 0)));
    ELSIF act <> 'tech' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_tech_tree(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN SQLERRM IN ('era', 'nothing', 'full', 'insufficient', 'good', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;
