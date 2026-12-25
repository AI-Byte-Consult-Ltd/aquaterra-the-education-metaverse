-- AquaTerra: homes, tools and workers grow with the eras (2026-12-25). One-off migration, safe to run again.
-- Run after tech.sql, levels.sql, career.sql and city/crews.sql. After a new run of build.sql, levels.sql, industry.sql,
-- farm.sql, city.sql or crews.sql run it again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters, no dollar sign right before a quote,
-- no apostrophes in comments.
--
--  * Homes. A finished home or skyscraper moves on to a later era that is open in its land, without demolition: the
--    plot, its level and what was invested stay. Only forward, never back. Price: era_cost_days days of its base
--    income for each era climbed, plus era_materials building materials (x the tower level). Every era past the one its
--    land began with adds era_income_pct to its income, so a new land that starts in the Stone Age has the longest way up.
--  * Tools. One set for each land (realm of tech.sql): stone tools first, then the tools of the next era, never ahead of
--    the era open there. Every step adds tool_pct to all my fields and companies in that land.
--  * Workers. Four trades: field, sea, mine, plant. A course lasts some hours, people work on meanwhile; every grade adds
--    train_pct to all my workplaces of that trade.
--  * Goods come from the storehouse first, what is missing is bought at the Builder Depot price inside the total.
-- Nothing is taken from anyone: without tools, courses and era steps everything earns what it did before.
-- Reached through the farm webhook: progress | toolup {realm, price} | train {item, price} | homeera {plotId, era, qty, price}.

CREATE TABLE IF NOT EXISTS aquaterra_progress_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_progress_params (key, value, note) VALUES
  ('era_income_pct', 10, 'Homes: extra income for every era past the one the land began with, percent'),
  ('era_cost_days', 5, 'Homes: price of one era step, days of base income'),
  ('era_materials', 10, 'Homes: building materials for one era step (x the tower level for skyscrapers)'),
  ('tool_pct', 4, 'Tools: extra output for every step, percent'),
  ('train_pct', 4, 'Workers: extra output for every grade, percent')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_progress_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_progress_params WHERE key = k), 0) $fn$;

-- Step = the place of its era in the tree. A later era gets its tools with one more row.
CREATE TABLE IF NOT EXISTS aquaterra_tool_steps (step int PRIMARY KEY, tide bigint NOT NULL, goods jsonb NOT NULL);
INSERT INTO aquaterra_tool_steps (step, tide, goods) VALUES
  (1, 10, '{"wood": 5, "stone": 5}'),
  (2, 40, '{"wood": 15, "iron": 10}'),
  (3, 120, '{"iron": 30, "tools": 5}'),
  (4, 300, '{"copper": 30, "tools": 15}'),
  (5, 700, '{"glass": 40, "tools": 30}'),
  (6, 1600, '{"steel": 80, "engine": 10}'),
  (7, 4000, '{"steel": 150, "nicscore": 20}')
ON CONFLICT (step) DO NOTHING;
CREATE TABLE IF NOT EXISTS aquaterra_train_grades (grade int PRIMARY KEY, tide bigint NOT NULL, hours numeric NOT NULL);
INSERT INTO aquaterra_train_grades (grade, tide, hours) VALUES (1, 15, 1), (2, 50, 4), (3, 150, 12), (4, 400, 24), (5, 1000, 48)
ON CONFLICT (grade) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_tools (
  email text NOT NULL,
  realm text NOT NULL REFERENCES aquaterra_tech_realms (realm),
  step int NOT NULL CHECK (step > 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, realm)
);
CREATE TABLE IF NOT EXISTS aquaterra_training (
  email text NOT NULL,
  trade text NOT NULL CHECK (trade IN ('field', 'sea', 'mine', 'plant')),
  grade int NOT NULL CHECK (grade > 0),      -- the grade learned, or being learned until ready_at
  ready_at timestamptz NOT NULL,
  PRIMARY KEY (email, trade)
);

CREATE OR REPLACE FUNCTION aquaterra_trade_of(k text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN k = 'farm' THEN 'field' WHEN k IN ('seafarm', 'oilrig') THEN 'sea'
    WHEN EXISTS (SELECT 1 FROM aquaterra_works_types WHERE key = k AND in1 IS NOT NULL) THEN 'plant' ELSE 'mine' END
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_train_grade(who text, t text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT CASE WHEN ready_at <= now() THEN grade ELSE grade - 1 END FROM aquaterra_training WHERE email = who AND trade = t), 0)
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_tool_step(who text, rl text) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT step FROM aquaterra_tools WHERE email = who AND realm = rl), 0) $fn$;

-- Output factor of a workplace: tools of its land and the grade of its trade.
CREATE OR REPLACE FUNCTION aquaterra_skill_boost(pid int, who text, k text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT 1 + (aquaterra_tool_step(who, aquaterra_tech_realm_of(pid)) * aquaterra_progress_param('tool_pct')
    + aquaterra_train_grade(who, aquaterra_trade_of(k)) * aquaterra_progress_param('train_pct')) / 100.0
$fn$;
-- What the map draws on the workers of a plot: grade x 10 + tool step.
CREATE OR REPLACE FUNCTION aquaterra_skill_look(pid int, who text, k text) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT aquaterra_train_grade(who, aquaterra_trade_of(k)) * 10 + least(9, aquaterra_tool_step(who, aquaterra_tech_realm_of(pid))) $fn$;

-- Companies: career ventures (as before) x tools and training.
CREATE OR REPLACE FUNCTION aquaterra_ind_boost(pid int, who text) RETURNS numeric LANGUAGE plpgsql STABLE AS $fn$
DECLARE f numeric := aquaterra_skill_boost(pid, who, (SELECT kind FROM aquaterra_works WHERE plot_id = pid));
BEGIN
  IF to_regprocedure('aquaterra_career_boost(integer,text)') IS NULL THEN RETURN f; END IF;
  RETURN f * aquaterra_career_boost(pid, who);
END $fn$;

-- Place in the tree of the era a building is dressed in. The founding catalogue is Electric.
CREATE OR REPLACE FUNCTION aquaterra_design_pos(d int) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE(aquaterra_tech_pos(CASE WHEN d < 100000 THEN 2 ELSE d / 100000 END), 1) $fn$;
CREATE OR REPLACE FUNCTION aquaterra_era_bonus(pid int, p int) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, p - (SELECT start_pos FROM aquaterra_tech_realms WHERE realm = aquaterra_tech_realm_of(pid))) * aquaterra_progress_param('era_income_pct')
$fn$;

-- The income factor of levels.sql with the era of the building.
CREATE OR REPLACE FUNCTION aquaterra_build_boost(b aquaterra_buildings) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT (1 + aquaterra_building_level(b) * aquaterra_level_param('level_pct') / 100.0)
  * (1 + aquaterra_district_bonus(aquaterra_plot_district_level(b.plot_id)) / 100.0)
  * (1 + aquaterra_era_bonus(b.plot_id, aquaterra_design_pos(b.design)) / 100.0) $fn$;

-- The public map also learns the level of a building, to draw it: older apps read only the first five.
CREATE OR REPLACE FUNCTION aquaterra_build_public(b aquaterra_buildings) RETURNS jsonb LANGUAGE sql STABLE AS
$fn$ SELECT jsonb_build_array(b.plot_id, b.kind, b.level, b.design, floor(extract(epoch FROM b.ready_at))::bigint, aquaterra_building_level(b)) $fn$;

-- TIDE and goods of a step for a resident: {tide, total, goods: [{good, need, have}]}. total = tide + missing goods from the depot.
CREATE OR REPLACE FUNCTION aquaterra_progress_quote(who text, v_tide bigint, goods jsonb) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  WITH g AS (SELECT x.key AS good, x.value::bigint AS need, COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = who AND crop = x.key), 0) AS have
    FROM jsonb_each_text(goods) x)
  SELECT jsonb_build_object('tide', v_tide, 'total', v_tide + COALESCE((SELECT ceil(sum(greatest(0, need - have) * aquaterra_ind_depot(good))) FROM g), 0)::bigint,
    'goods', COALESCE((SELECT jsonb_agg(jsonb_build_object('good', good, 'need', need, 'have', have) ORDER BY good) FROM g), '[]'::jsonb))
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_progress_pay(who text, q jsonb, v_max bigint, pid int, note text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE i record; v bigint := (q->>'total')::bigint;
BEGIN
  IF v > v_max THEN RAISE EXCEPTION 'price_changed'; END IF;
  IF aquaterra_arc_free(who) < v THEN RAISE EXCEPTION 'insufficient'; END IF;
  FOR i IN SELECT x->>'good' AS good, least((x->>'need')::bigint, (x->>'have')::bigint) AS n FROM jsonb_array_elements(q->'goods') x LOOP
    IF i.n > 0 THEN UPDATE aquaterra_farm_barn SET units = units - i.n WHERE email = who AND crop = i.good; END IF;
  END LOOP;
  INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
  PERFORM aquaterra_move(who, 'state:treasury', v, 'tech_upgrade', pid, left(note, 120), who);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_tool_quote(who text, rl text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_progress_quote(who, s.tide, s.goods) || jsonb_build_object('step', s.step, 'era', e.era, 'open', aquaterra_tech_done_in(rl, e.era))
  FROM aquaterra_tool_steps s JOIN aquaterra_tech_eras e ON e.pos = s.step WHERE s.step = aquaterra_tool_step(who, rl) + 1
$fn$;
-- Moving a building to era e. Null when that is not a later era open in its land.
CREATE OR REPLACE FUNCTION aquaterra_home_quote(who text, b aquaterra_buildings, e int) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_progress_quote(who, greatest(1, aquaterra_build_rate(b.kind, b.level) * aquaterra_progress_param('era_cost_days') * n)::bigint,
      jsonb_build_object('materials', (aquaterra_progress_param('era_materials') * n * CASE WHEN b.kind = 'tower' THEN greatest(1, b.level) ELSE 1 END)::bigint))
    || jsonb_build_object('era', e, 'pos', t.pos, 'bonus', aquaterra_era_bonus(b.plot_id, t.pos))
  FROM aquaterra_tech_eras t, LATERAL (SELECT t.pos - aquaterra_design_pos(b.design) AS n) x
  WHERE t.era = e AND n > 0 AND b.kind <> 'empty' AND aquaterra_tech_build_check(e * 100000, b.plot_id, b.kind) IS NULL
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_progress_view(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  WITH mine AS MATERIALIZED (SELECT o.plot_id, aquaterra_tech_realm_of(o.plot_id) AS realm FROM aquaterra_plot_owners o WHERE o.owner = me)
  SELECT jsonb_build_object(
    'rules', (SELECT jsonb_object_agg(key, value) FROM aquaterra_progress_params),
    'free', aquaterra_arc_free(me),
    'tools', (SELECT jsonb_agg(jsonb_build_object('realm', r.realm, 'name', r.name, 'mine', r.n, 'step', aquaterra_tool_step(me, r.realm),
        'next', aquaterra_tool_quote(me, r.realm)) ORDER BY r.created_at, r.realm)
      FROM (SELECT x.*, (SELECT count(*) FROM mine m WHERE m.realm = x.realm) AS n FROM aquaterra_tech_realms x) r),
    'trades', (SELECT jsonb_agg(jsonb_build_object('trade', t.k, 'grade', aquaterra_train_grade(me, t.k),
        'readyAt', (SELECT ready_at FROM aquaterra_training c WHERE c.email = me AND c.trade = t.k AND c.ready_at > now()),
        'next', (SELECT jsonb_build_object('grade', g.grade, 'total', g.tide, 'hours', g.hours) FROM aquaterra_train_grades g WHERE g.grade = aquaterra_train_grade(me, t.k) + 1)) ORDER BY t.i)
      FROM (VALUES (1, 'field'), (2, 'sea'), (3, 'mine'), (4, 'plant')) t(i, k)),
    'homes', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', b.plot_id, 'design', b.design, 'realm', m.realm, 'pos', aquaterra_design_pos(b.design),
        'bonus', aquaterra_era_bonus(b.plot_id, aquaterra_design_pos(b.design)),
        'eras', CASE WHEN b.design = 90001 THEN '[]'::jsonb ELSE COALESCE((SELECT jsonb_agg(q.q ORDER BY (q.q->>'pos')::int)
          FROM (SELECT aquaterra_home_quote(me, b, t.era) AS q FROM aquaterra_tech_eras t) q WHERE q.q IS NOT NULL), '[]'::jsonb) END) ORDER BY b.plot_id)
      FROM aquaterra_buildings b JOIN mine m ON m.plot_id = b.plot_id WHERE b.kind <> 'empty'), '[]'::jsonb))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_progress(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := COALESCE(req->>'action', ''); me text; rl text; tr text; pid int; e int; k int; v_max bigint; q jsonb; old jsonb; g aquaterra_train_grades;
  b aquaterra_buildings; res jsonb := '{}'::jsonb; num CONSTANT text := '^[0-9]{1,9}([.]|\Z)';
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    IF act <> 'progress' THEN
      IF COALESCE(req->>'price', '') !~ num THEN RAISE EXCEPTION 'price_changed'; END IF;
      v_max := split_part(req->>'price', '.', 1)::bigint;
      -- one request of a resident at a time
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      PERFORM 1 FROM aquaterra_farm_barn WHERE email = me FOR UPDATE;
    END IF;
    IF act = 'toolup' THEN
      rl := COALESCE(req->>'realm', '');
      q := aquaterra_tool_quote(me, rl);
      IF q IS NULL THEN RAISE EXCEPTION 'max'; END IF;
      IF NOT (q->>'open')::boolean THEN RAISE EXCEPTION 'era'; END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.owner = me AND aquaterra_tech_realm_of(o.plot_id) = rl) THEN RAISE EXCEPTION 'no_land'; END IF;
      PERFORM aquaterra_progress_pay(me, q, v_max, NULL, 'Tools, step ' || (q->>'step') || ', ' || (SELECT name FROM aquaterra_tech_realms WHERE realm = rl));
      -- the work companies have already done stays as it was, only the future is faster
      old := aquaterra_crew_keep(me, NULL);
      INSERT INTO aquaterra_tools (email, realm, step) VALUES (me, rl, (q->>'step')::int)
      ON CONFLICT (email, realm) DO UPDATE SET step = EXCLUDED.step, updated_at = now();
      PERFORM aquaterra_crew_keep(me, old);
      res := jsonb_build_object('done', 'tools');
    ELSIF act = 'train' THEN
      tr := COALESCE(req->>'item', '');
      IF tr NOT IN ('field', 'sea', 'mine', 'plant') THEN RAISE EXCEPTION 'action'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_training WHERE email = me AND trade = tr AND ready_at > now()) THEN RAISE EXCEPTION 'busy'; END IF;
      SELECT * INTO g FROM aquaterra_train_grades WHERE grade = aquaterra_train_grade(me, tr) + 1;
      IF g.grade IS NULL THEN RAISE EXCEPTION 'max'; END IF;
      PERFORM aquaterra_progress_pay(me, jsonb_build_object('total', g.tide, 'goods', '[]'::jsonb), v_max, NULL, 'Training, ' || tr || ', grade ' || g.grade);
      INSERT INTO aquaterra_training (email, trade, grade, ready_at) VALUES (me, tr, g.grade, now() + make_interval(secs => (g.hours * 3600)::int))
      ON CONFLICT (email, trade) DO UPDATE SET grade = EXCLUDED.grade, ready_at = EXCLUDED.ready_at;
      res := jsonb_build_object('done', 'training');
    ELSIF act = 'homeera' THEN
      IF COALESCE(req->>'plotId', '') !~ num OR COALESCE(req->>'era', '') !~ num THEN RAISE EXCEPTION 'action'; END IF;
      pid := split_part(req->>'plotId', '.', 1)::int; e := split_part(req->>'era', '.', 1)::int;
      k := CASE WHEN COALESCE(req->>'qty', '') ~ '^[0-2]\Z' THEN (req->>'qty')::int ELSE 0 END;
      PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'not_owner'; END IF;
      SELECT * INTO b FROM aquaterra_buildings WHERE plot_id = pid FOR UPDATE;
      IF b.plot_id IS NULL OR b.kind = 'empty' THEN RAISE EXCEPTION 'no_building'; END IF;
      IF b.ready_at > now() THEN RAISE EXCEPTION 'building'; END IF;
      IF b.design = 90001 THEN RAISE EXCEPTION 'special'; END IF;
      -- an era the tree does not have would overflow the design number
      q := CASE WHEN EXISTS (SELECT 1 FROM aquaterra_tech_eras WHERE era = e) THEN aquaterra_home_quote(me, b, e) END;
      IF q IS NULL THEN RAISE EXCEPTION 'era'; END IF;
      PERFORM aquaterra_progress_pay(me, q, v_max, pid, 'New era for ' || COALESCE((SELECT address FROM aquaterra_plots WHERE id = pid), ''));
      PERFORM aquaterra_build_collect(pid, me);   -- income so far at the old rate
      UPDATE aquaterra_buildings SET design = e * 100000 + k, updated_at = now() WHERE plot_id = pid;
      IF to_regclass('aquaterra_building_materials') IS NOT NULL THEN
        INSERT INTO aquaterra_building_materials (plot_id, resource, qty) VALUES (pid, 'materials', (q->'goods'->0->>'need')::bigint)
        ON CONFLICT (plot_id, resource) DO UPDATE SET qty = aquaterra_building_materials.qty + EXCLUDED.qty;
      END IF;
      INSERT INTO aquaterra_build_log (plot_id, actor, action, kind, level, cost, fee) VALUES (pid, me, 'era', b.kind, b.level, (q->>'total')::bigint, 0);
      res := jsonb_build_object('done', 'home', 'plotId', pid);
    ELSIF act <> 'progress' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || aquaterra_progress_view(me) || res;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 400);
  END;
END $fn$;

-- Hooks into the live functions: each line must be found exactly once.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_farm(jsonb)', '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN',
      '  -- Homes, tools and workers through the eras: server/tech/progress.sql, same webhook.' || chr(10)
      || '  IF act IN (''progress'', ''toolup'', ''train'', ''homeera'') THEN RETURN aquaterra_progress(req); END IF;' || chr(10)
      || '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN', 'aquaterra_progress(req)'),
    (2, 'aquaterra_farm(jsonb)', 'v_qty := greatest(1, floor(v_qty * COALESCE((v_rates->>(f.plot_id::text))::numeric, v_price)))::bigint;',
      'v_qty := greatest(1, floor(v_qty * COALESCE((v_rates->>(f.plot_id::text))::numeric, v_price) * aquaterra_skill_boost(f.plot_id, me, CASE WHEN aquaterra_farm_water(f.plot_id) THEN ''seafarm'' ELSE ''farm'' END)))::bigint;', 'aquaterra_skill_boost('),
    (3, 'aquaterra_city(jsonb)', 'jsonb_build_array(x.plot_id, x.jobs, x.kind, x.workers, x.rate)',
      'jsonb_build_array(x.plot_id, x.jobs, x.kind, x.workers, x.rate, aquaterra_skill_look(x.plot_id, e.owner, x.kind))', 'aquaterra_skill_look(')
  ) AS x(i, fn, a, b, done) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'progress: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
