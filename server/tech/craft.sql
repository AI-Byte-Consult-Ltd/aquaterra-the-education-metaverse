-- AquaTerra Workshop: crafting by recipes and automatic lines on plots (2026-11-29). One-off migration, safe to run again.
-- Run after tech.sql. Same webhook as farms: aquaterra_farm() hands crafts | craft | autoline to aquaterra_craft().
--
-- Simple goods become complex ones: timber and iron make furniture, steel, copper and oil make an engine, an engine
-- makes a car or a boat. A resident discovers a recipe the first time the storehouse holds every ingredient of it
-- (and its era of the city technology tree is open). Crafted goods sit in the same storehouse and trade on the same
-- market and Reserve as harvest and materials (source craft); their price is about 35% above their inputs.
-- An automatic line on a plot crafts one recipe by itself, craft_line_rate units an hour from the storehouse.

INSERT INTO aquaterra_crops (key, grp, hours, seed_per_tile, yield_per_tile, price, sort, water, source) VALUES
  ('furniture', 'crafted', 1, 0, 0, 3.50, 200, false, 'craft'),
  ('tools', 'crafted', 1, 0, 0, 2.30, 201, false, 'craft'),
  ('engine', 'crafted', 1, 0, 0, 11.90, 202, false, 'craft'),
  ('appliances', 'crafted', 1, 0, 0, 8.90, 203, false, 'craft'),
  ('car', 'crafted', 1, 0, 0, 29.60, 204, false, 'craft'),
  ('boat', 'crafted', 1, 0, 0, 25.50, 205, false, 'craft'),
  ('seapod', 'crafted', 1, 0, 0, 12.80, 206, false, 'craft'),
  ('satellite', 'crafted', 1, 0, 0, 28.80, 207, false, 'craft'),
  ('nicscore', 'crafted', 1, 0, 0, 13.00, 208, false, 'craft')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_craft_recipes (
  key text PRIMARY KEY REFERENCES aquaterra_crops (key),
  era int NOT NULL DEFAULT 1,
  inputs jsonb NOT NULL,          -- {good: units} for one unit
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_craft_recipes (key, era, inputs, sort) VALUES
  ('furniture', 1, '{"wood": 4, "iron": 1}', 1),
  ('tools', 1, '{"iron": 2, "wood": 1}', 2),
  ('engine', 1, '{"steel": 3, "copper": 1, "oil": 2}', 3),
  ('appliances', 2, '{"steel": 2, "copper": 2, "glass": 1}', 4),
  ('car', 2, '{"engine": 1, "steel": 4, "glass": 2}', 5),
  ('boat', 2, '{"engine": 1, "wood": 6, "steel": 2}', 6),
  ('seapod', 3, '{"steel": 2, "glass": 3, "fish": 5}', 7),
  ('satellite', 4, '{"engine": 1, "gold": 1, "copper": 3, "steel": 2}', 8),
  ('nicscore', 5, '{"gold": 2, "glass": 2, "copper": 2}', 9)
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_craft_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_craft_params (key, value, note) VALUES
  ('craft_line_rate', 2, 'Automatic line: units crafted an hour'),
  ('craft_line_cap_hours', 48, 'Automatic line: hours of work that pile up while nobody looks'),
  ('craft_line_fee', 150, 'Automatic line: set-up fee to the State Treasury, TIDE'),
  ('craft_line_max', 5, 'Automatic lines per resident')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_craft_known (
  email text NOT NULL,
  recipe text NOT NULL REFERENCES aquaterra_craft_recipes (key),
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, recipe)
);
CREATE TABLE IF NOT EXISTS aquaterra_craft_lines (
  plot_id int PRIMARY KEY,
  email text NOT NULL,
  recipe text NOT NULL REFERENCES aquaterra_craft_recipes (key),
  since timestamptz NOT NULL DEFAULT now(),
  made bigint NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS aquaterra_craft_log (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  recipe text NOT NULL,
  units bigint NOT NULL,
  plot_id int,                    -- set when an automatic line made it
  at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION aquaterra_craft_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT value FROM aquaterra_craft_params WHERE key = k $fn$;

-- Automatic lines a resident may run: the law plus the bonus of a career rank (server/career/career.sql).
CREATE OR REPLACE FUNCTION aquaterra_craft_line_max(who text) RETURNS numeric LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF to_regprocedure('aquaterra_career_lines_bonus(text)') IS NULL THEN RETURN aquaterra_craft_param('craft_line_max'); END IF;
  RETURN aquaterra_craft_param('craft_line_max') + aquaterra_career_lines_bonus(who);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_craft_era_ok(e int) RETURNS boolean LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  -- crafting is not tied to a plot: a recipe works once its era is open in any realm
  IF to_regprocedure('aquaterra_tech_done_any(integer)') IS NULL THEN RETURN e <= 2; END IF;
  RETURN aquaterra_tech_done_any(e);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_craft_have(who text, g text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = who AND crop = g), 0) $fn$;

-- How many units of a recipe the storehouse can make now.
CREATE OR REPLACE FUNCTION aquaterra_craft_max(who text, r text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(min(aquaterra_craft_have(who, i.key) / i.value::bigint), 0)::bigint
  FROM aquaterra_craft_recipes c, jsonb_each_text(c.inputs) i WHERE c.key = r
$fn$;

-- Take the inputs of n units and put the product in the storehouse. Caller checks there is enough.
CREATE OR REPLACE FUNCTION aquaterra_craft_make(who text, r text, n bigint, pid int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE i record;
BEGIN
  IF n <= 0 THEN RETURN; END IF;
  FOR i IN SELECT j.key, j.value::bigint AS q FROM aquaterra_craft_recipes c, jsonb_each_text(c.inputs) j WHERE c.key = r LOOP
    UPDATE aquaterra_farm_barn SET units = units - n * i.q WHERE email = who AND crop = i.key;
  END LOOP;
  INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES (who, r, n)
  ON CONFLICT (email, crop) DO UPDATE SET units = aquaterra_farm_barn.units + n;
  INSERT INTO aquaterra_craft_log (email, recipe, units, plot_id) VALUES (who, r, n, pid);
END $fn$;

-- Run the residents automatic lines for the hours passed. Returns {recipe: units} made.
CREATE OR REPLACE FUNCTION aquaterra_craft_run(who text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE l record; h bigint; n bigint; v_made jsonb := '{}'::jsonb;
BEGIN
  FOR l IN SELECT * FROM aquaterra_craft_lines WHERE email = who ORDER BY plot_id FOR UPDATE LOOP
    h := floor(extract(epoch FROM now() - l.since) / 3600);
    IF h < 1 THEN CONTINUE; END IF;
    h := least(h, aquaterra_craft_param('craft_line_cap_hours')::bigint);
    n := least(h * aquaterra_craft_param('craft_line_rate')::bigint, aquaterra_craft_max(who, l.recipe));
    IF NOT aquaterra_craft_era_ok((SELECT era FROM aquaterra_craft_recipes WHERE key = l.recipe)) THEN n := 0; END IF;
    PERFORM aquaterra_craft_make(who, l.recipe, n, l.plot_id);
    UPDATE aquaterra_craft_lines SET since = now(), made = aquaterra_craft_lines.made + n WHERE plot_id = l.plot_id;
    IF n > 0 THEN v_made := jsonb_set(v_made, ARRAY[l.recipe], to_jsonb(COALESCE((v_made->>l.recipe)::bigint, 0) + n)); END IF;
  END LOOP;
  RETURN v_made;
END $fn$;

-- Recipes whose ingredients all sit in the storehouse become known. Returns the newly found ones.
CREATE OR REPLACE FUNCTION aquaterra_craft_discover(who text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE r record; found jsonb := '[]'::jsonb;
BEGIN
  FOR r IN SELECT c.key, c.era FROM aquaterra_craft_recipes c
      WHERE NOT EXISTS (SELECT 1 FROM aquaterra_craft_known k WHERE k.email = who AND k.recipe = c.key)
        AND NOT EXISTS (SELECT 1 FROM jsonb_each_text(c.inputs) i WHERE aquaterra_craft_have(who, i.key) < 1)
      ORDER BY c.sort LOOP
    IF NOT aquaterra_craft_era_ok(r.era) THEN CONTINUE; END IF;
    INSERT INTO aquaterra_craft_known (email, recipe) VALUES (who, r.key) ON CONFLICT DO NOTHING;
    found := found || to_jsonb(r.key);
  END LOOP;
  RETURN found;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_craft_view(who text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'recipes', (SELECT jsonb_agg(jsonb_build_object('key', c.key, 'era', c.era, 'eraOpen', aquaterra_craft_era_ok(c.era),
        'known', who IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_craft_known k WHERE k.email = who AND k.recipe = c.key),
        -- a hint for unknown recipes: how many ingredients and the first of them
        'inputs', CASE WHEN who IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_craft_known k WHERE k.email = who AND k.recipe = c.key)
          THEN c.inputs ELSE NULL END,
        'count', (SELECT count(*) FROM jsonb_object_keys(c.inputs)),
        'hint', (SELECT min(k) FROM jsonb_object_keys(c.inputs) k),
        'price', aquaterra_farm_price(c.key),
        'max', CASE WHEN who IS NULL THEN 0 ELSE aquaterra_craft_max(who, c.key) END,
        'makers', (SELECT count(DISTINCT email) FROM aquaterra_craft_known k WHERE k.recipe = c.key)) ORDER BY c.sort)
      FROM aquaterra_craft_recipes c),
    'lines', CASE WHEN who IS NULL THEN NULL ELSE COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', l.plot_id, 'recipe', l.recipe,
        'address', (SELECT address FROM aquaterra_plots WHERE id = l.plot_id), 'since', l.since, 'made', l.made) ORDER BY l.plot_id)
      FROM aquaterra_craft_lines l WHERE l.email = who), '[]'::jsonb) END,
    'plots', CASE WHEN who IS NULL THEN NULL ELSE COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', o.plot_id, 'address', p.address) ORDER BY o.plot_id)
      FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = who
        AND NOT EXISTS (SELECT 1 FROM aquaterra_craft_lines l WHERE l.plot_id = o.plot_id)), '[]'::jsonb) END,
    'store', CASE WHEN who IS NULL THEN NULL ELSE COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b
      WHERE b.email = who AND b.units > 0), '{}'::jsonb) END,
    'rules', jsonb_build_object('rate', aquaterra_craft_param('craft_line_rate'), 'capHours', aquaterra_craft_param('craft_line_cap_hours'),
      'fee', aquaterra_craft_param('craft_line_fee'), 'max', CASE WHEN who IS NULL THEN aquaterra_craft_param('craft_line_max') ELSE aquaterra_craft_line_max(who) END))
$fn$;

-- req: {action: crafts | craft | autoline, session, crop (recipe), qty, plotId}
CREATE OR REPLACE FUNCTION aquaterra_craft(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; r aquaterra_craft_recipes; v_qty bigint; pid int; v_owner text; v_fee bigint; v_free bigint;
  res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'crafts' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    IF me IS NOT NULL THEN res := jsonb_build_object('auto', aquaterra_craft_run(me)); END IF;
    IF act = 'craft' THEN
      SELECT * INTO r FROM aquaterra_craft_recipes WHERE key = left(COALESCE(req->>'crop', ''), 20);
      IF r.key IS NULL THEN RAISE EXCEPTION 'recipe'; END IF;
      IF NOT aquaterra_craft_era_ok(r.era) THEN RAISE EXCEPTION 'era'; END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_craft_known WHERE email = me AND recipe = r.key) THEN RAISE EXCEPTION 'unknown'; END IF;
      v_qty := COALESCE((req->>'qty')::bigint, 1);
      IF v_qty < 1 OR v_qty > 10000 THEN RAISE EXCEPTION 'qty'; END IF;
      PERFORM 1 FROM aquaterra_farm_barn WHERE email = me FOR UPDATE;
      IF aquaterra_craft_max(me, r.key) < v_qty THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_craft_make(me, r.key, v_qty, NULL);
      res := res || jsonb_build_object('made', jsonb_build_object('recipe', r.key, 'qty', v_qty));
    ELSIF act = 'autoline' THEN
      pid := (req->>'plotId')::int;
      SELECT owner INTO v_owner FROM aquaterra_plot_owners WHERE plot_id = pid FOR UPDATE;
      IF v_owner IS DISTINCT FROM me THEN RAISE EXCEPTION 'not_owner'; END IF;
      IF COALESCE(req->>'crop', '') = '' THEN
        DELETE FROM aquaterra_craft_lines WHERE plot_id = pid AND email = me;
        res := res || jsonb_build_object('removed', pid);
      ELSE
        SELECT * INTO r FROM aquaterra_craft_recipes WHERE key = left(req->>'crop', 20);
        IF r.key IS NULL THEN RAISE EXCEPTION 'recipe'; END IF;
        IF NOT EXISTS (SELECT 1 FROM aquaterra_craft_known WHERE email = me AND recipe = r.key) THEN RAISE EXCEPTION 'unknown'; END IF;
        IF EXISTS (SELECT 1 FROM aquaterra_craft_lines WHERE plot_id = pid) THEN
          -- switching the recipe of a line costs nothing
          UPDATE aquaterra_craft_lines SET recipe = r.key, since = now() WHERE plot_id = pid;
        ELSE
          IF (SELECT count(*) FROM aquaterra_craft_lines WHERE email = me) >= aquaterra_craft_line_max(me) THEN RAISE EXCEPTION 'too_many'; END IF;
          v_fee := aquaterra_craft_param('craft_line_fee')::bigint;
          v_free := greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me));
          IF v_free < v_fee THEN RAISE EXCEPTION 'insufficient'; END IF;
          INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
          PERFORM aquaterra_move(me, 'state:treasury', v_fee, 'craft_line', pid,
            'Automatic line, ' || COALESCE((SELECT address FROM aquaterra_plots WHERE id = pid), ''), me);
          INSERT INTO aquaterra_craft_lines (plot_id, email, recipe) VALUES (pid, me, r.key);
        END IF;
        res := res || jsonb_build_object('line', pid, 'fee', COALESCE(v_fee, 0));
      END IF;
    ELSIF act <> 'crafts' THEN
      RAISE EXCEPTION 'action';
    END IF;
    IF me IS NOT NULL THEN res := res || jsonb_build_object('discovered', aquaterra_craft_discover(me)); END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_craft_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN SQLERRM IN ('recipe', 'era', 'unknown', 'qty', 'insufficient', 'not_owner', 'too_many', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;
