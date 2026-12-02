-- AquaTerra: city projects, district levels, the morning briefing of NICS AI and day streaks.
-- One-off migration (never per request). Safe to run again.
-- Needs: economy, governance (laws), arcade (pay helpers), treasury, build, farm, industry, city; quests optional.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
-- City projects
--  * The whole city builds a project together: residents give building materials from their storehouse
--    and Tide. Materials are used by the works (they leave the game); Tide goes to the account
--    state:projects. Each part of the goal can be given only up to what is still missing.
--  * Food for the workers (asked by Alexander 2026-11-29): the parts food (land crops: fruit, vegetables, grain,
--    tea and coffee; not flowers) and seafood (sea farm crops) are counted in TIDE value at the Reserve price.
--    A gift of food takes crops from the storehouse, the most valuable stock first, up to the value asked.
--  * Progress = the mean of the parts (every material and the Tide count the same).
--  * When every part is complete the project is done. The first project is the Bridge to Terra Incognita,
--    across the strait to the uncharted land in the far west of the map (src/game/world/expansions.ts).
--    When it is done the land is charted by itself: the site lifts the mist, and the hourly syncs ([65] land
--    registry, [63] districts, [66] travel) take the plots, districts and transport marked with veil bridge.
--  * Builders: every resident who gave, with the value of the gift (units times the Reserve price, Tide 1:1).
--    The rank Builder needs at least project_builder_min TIDE of gifts.
--
-- District levels
--  * Score of a district = NPC residents of the homes on owned plots there + jobs of its companies and farms.
--  * Levels: 0 Frontier (nothing yet), 1 Settlement, 2 Town (district_town), 3 City (district_city),
--    4 Metropolis (district_metropolis). Shown on the map and on /projects; no money effect yet.
--
-- Briefing (morning of NICS AI, one call when the world opens)
--  * Day streak: days in a row (UTC) a resident opened the world; best streak kept.
--  * Rank from real facts: newcomer, settler (owns land), homesteader (built a home, field or company),
--    builder (gave to a city project).
--  * First steps for newcomers, and three tasks of the day: a city order, the quests, the city project.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('district_town', 40, 1, 100000, 'Districts: score (NPC residents + jobs) for the level Town'),
  ('district_city', 300, 1, 1000000, 'Districts: score for the level City'),
  ('district_metropolis', 1500, 1, 10000000, 'Districts: score for the level Metropolis'),
  ('project_builder_min', 50, 0, 1000000, 'City projects: TIDE value of gifts for the rank Builder')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_city_projects (
  key text PRIMARY KEY,
  sort int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
  goods jsonb NOT NULL,
  tide bigint NOT NULL CHECK (tide >= 0),
  opened_at timestamptz NOT NULL DEFAULT now(),
  done_at timestamptz
);
INSERT INTO aquaterra_city_projects (key, sort, goods, tide) VALUES
  ('bridge', 1, '{"bricks": 300, "steel": 150, "glass": 120, "concrete": 300, "materials": 200}'::jsonb, 5000)
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_city_project_gifts (
  id bigserial PRIMARY KEY,
  project text NOT NULL REFERENCES aquaterra_city_projects (key),
  email text NOT NULL,
  good text,
  units bigint NOT NULL CHECK (units > 0),
  value numeric NOT NULL CHECK (value >= 0),
  at timestamptz NOT NULL DEFAULT now()
);
-- part of the goal a gift counts for: the good itself, food or seafood, NULL for Tide
ALTER TABLE aquaterra_city_project_gifts ADD COLUMN IF NOT EXISTS part text;
UPDATE aquaterra_city_project_gifts SET part = good WHERE part IS NULL AND good IS NOT NULL;
UPDATE aquaterra_city_projects SET goods = goods || '{"food": 250, "seafood": 150}'::jsonb WHERE key = 'bridge' AND NOT goods ? 'food';
CREATE INDEX IF NOT EXISTS aquaterra_city_project_gifts_p ON aquaterra_city_project_gifts (project, part);
CREATE INDEX IF NOT EXISTS aquaterra_city_project_gifts_e ON aquaterra_city_project_gifts (email);

CREATE TABLE IF NOT EXISTS aquaterra_streaks (
  email text PRIMARY KEY,
  last_day date NOT NULL,
  days int NOT NULL DEFAULT 1,
  best int NOT NULL DEFAULT 1
);

-- Given so far to one part of a project (NULL = Tide; food and seafood in TIDE value).
CREATE OR REPLACE FUNCTION aquaterra_proj_given(p text, g text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN g IN ('food', 'seafood') THEN COALESCE(floor(sum(value)), 0)::bigint ELSE COALESCE(sum(units), 0)::bigint END
  FROM aquaterra_city_project_gifts WHERE project = p AND part IS NOT DISTINCT FROM g
$fn$;

-- Crops that feed the workers: food (land) or seafood (sea); flowers are not food.
CREATE OR REPLACE FUNCTION aquaterra_proj_is_food(part text, crop text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_crops c WHERE c.key = crop AND c.source = 'farm' AND c.grp <> 'flowers'
    AND c.water = (part = 'seafood'))
$fn$;

-- TIDE value of the food of one kind in a storehouse.
CREATE OR REPLACE FUNCTION aquaterra_proj_food_have(who text, part text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(floor(sum(b.units * aquaterra_farm_price(b.crop))), 0)::bigint FROM aquaterra_farm_barn b
  WHERE b.email = who AND b.units > 0 AND aquaterra_proj_is_food(part, b.crop)
$fn$;

-- Progress of a project, 0..1: the mean of its parts.
CREATE OR REPLACE FUNCTION aquaterra_proj_pct(p text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT round(COALESCE(avg(x.f), 1), 4) FROM (
    SELECT least(1, aquaterra_proj_given(c.key, e.key)::numeric / greatest(1, (e.value)::text::numeric)) AS f
      FROM aquaterra_city_projects c, jsonb_each(c.goods) e WHERE c.key = p
    UNION ALL SELECT least(1, aquaterra_proj_given(c.key, NULL)::numeric / c.tide) FROM aquaterra_city_projects c WHERE c.key = p AND c.tide > 0) x
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_proj_view(p text, me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('key', c.key, 'status', c.status, 'openedAt', c.opened_at, 'doneAt', c.done_at,
    'pct', aquaterra_proj_pct(c.key),
    'parts', (SELECT jsonb_agg(x ORDER BY x->>'good' NULLS LAST) FROM (
        SELECT jsonb_build_object('good', e.key, 'goal', (e.value)::text::bigint, 'given', aquaterra_proj_given(c.key, e.key),
          'price', CASE WHEN e.key IN ('food', 'seafood') THEN 1 ELSE aquaterra_farm_price(e.key) END,
          'have', CASE WHEN me IS NULL THEN NULL WHEN e.key IN ('food', 'seafood') THEN aquaterra_proj_food_have(me, e.key)
            ELSE COALESCE((SELECT b.units FROM aquaterra_farm_barn b WHERE b.email = me AND b.crop = e.key), 0) END) AS x
        FROM jsonb_each(c.goods) e
        UNION ALL SELECT jsonb_build_object('good', NULL, 'goal', c.tide, 'given', aquaterra_proj_given(c.key, NULL), 'price', 1) WHERE c.tide > 0) y),
    'builders', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', COALESCE(pl.display_name, 'Resident'), 'handle', pl.handle,
          'value', round(z.v), 'me', z.email = me) ORDER BY z.v DESC)
        FROM (SELECT g.email, sum(g.value) AS v FROM aquaterra_city_project_gifts g WHERE g.project = c.key GROUP BY g.email ORDER BY 2 DESC LIMIT 20) z
        LEFT JOIN aquaterra_players pl ON pl.email = z.email), '[]'::jsonb),
    'builderCount', (SELECT count(DISTINCT email) FROM aquaterra_city_project_gifts WHERE project = c.key),
    'mine', CASE WHEN me IS NOT NULL THEN COALESCE((SELECT round(sum(value)) FROM aquaterra_city_project_gifts WHERE project = c.key AND email = me), 0) END)
  FROM aquaterra_city_projects c WHERE c.key = p
$fn$;

-- Score of every district with anything in it: NPC residents of homes on owned plots + jobs.
CREATE OR REPLACE FUNCTION aquaterra_district_scores() RETURNS TABLE (district text, people bigint, jobs bigint)
LANGUAGE sql STABLE AS $fn$
  SELECT d, sum(pe)::bigint, sum(jo)::bigint FROM (
    SELECT p.district AS d, aquaterra_city_home(x.k, x.lvl, x.ready)::bigint AS pe, 0::bigint AS jo FROM (
      SELECT o.plot_id,
        CASE WHEN b.plot_id IS NOT NULL THEN b.kind WHEN s.starter = 'cottage' THEN 'starter' ELSE 'none' END AS k,
        COALESCE(b.level, 0) AS lvl, COALESCE(b.ready_at <= now(), true) AS ready
      FROM aquaterra_plot_owners o
      LEFT JOIN aquaterra_buildings b ON b.plot_id = o.plot_id
      LEFT JOIN aquaterra_build_sites s ON s.plot_id = o.plot_id) x
    JOIN aquaterra_plots p ON p.id = x.plot_id
    UNION ALL SELECT p.district, 0, aquaterra_city_jobs_of(w.kind) FROM aquaterra_works w JOIN aquaterra_plots p ON p.id = w.plot_id
    UNION ALL SELECT p.district, 0, aquaterra_city_jobs_of(CASE WHEN aquaterra_farm_water(f.plot_id) THEN 'seafarm' ELSE 'farm' END)
      FROM aquaterra_farm_fields f JOIN aquaterra_plots p ON p.id = f.plot_id) t
  GROUP BY d HAVING sum(pe) + sum(jo) > 0
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_district_level(score bigint) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN score <= 0 THEN 0
    WHEN score >= aquaterra_city_law('district_metropolis') THEN 4
    WHEN score >= aquaterra_city_law('district_city') THEN 3
    WHEN score >= aquaterra_city_law('district_town') THEN 2 ELSE 1 END
$fn$;

-- Rank of a resident from what really happened.
CREATE OR REPLACE FUNCTION aquaterra_rank(who text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE
    WHEN COALESCE((SELECT sum(value) FROM aquaterra_city_project_gifts WHERE email = who), 0) >= greatest(1, aquaterra_city_law('project_builder_min')) THEN 'builder'
    WHEN EXISTS (SELECT 1 FROM aquaterra_buildings b JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id WHERE o.owner = who AND b.kind <> 'empty')
      OR EXISTS (SELECT 1 FROM aquaterra_farm_fields WHERE owner = who) OR EXISTS (SELECT 1 FROM aquaterra_works WHERE owner = who) THEN 'homesteader'
    WHEN EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE owner = who) THEN 'settler'
    ELSE 'newcomer' END
$fn$;

-- Quests of today not yet claimed by a resident (4 when NICS AI has not written them yet; 0 without quests).
CREATE OR REPLACE FUNCTION aquaterra_brief_quests_left(who text) RETURNS int LANGUAGE plpgsql STABLE AS $fn$
DECLARE today date := (now() AT TIME ZONE 'utc')::date; q jsonb;
BEGIN
  IF to_regclass('aquaterra_quest_days') IS NULL THEN RETURN 0; END IF;
  RETURN aquaterra_brief_quests_left2(who, today);
END $fn$;
CREATE OR REPLACE FUNCTION aquaterra_brief_quests_left2(who text, today date) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN d.day IS NULL THEN 4
    ELSE greatest(0, jsonb_array_length(d.quests) - (SELECT count(*) FROM aquaterra_quest_claims c WHERE c.player = who AND c.day = today))::int END
  FROM (SELECT 1) one LEFT JOIN aquaterra_quest_days d ON d.day = today
$fn$;

-- The API (reached through aquaterra_farm). req: {action, session, project, crop, units}.
--  projects: city projects and district levels (public) | give | briefing (session)
CREATE OR REPLACE FUNCTION aquaterra_projects(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := coalesce(req->>'action', '');
  me text; res jsonb := '{}'::jsonb;
  today date := (now() AT TIME ZONE 'utc')::date;
  pr aquaterra_city_projects; v_good text; v_goal bigint; v_left bigint; v_have bigint; v_req bigint; v_units bigint;
  v_price numeric; st aquaterra_streaks; v_order jsonb; v_open text; fc record; v_val numeric; v_take bigint; v_total numeric := 0;
BEGIN
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'projects' AND me IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401);
  END IF;

  BEGIN
    IF act = 'give' THEN
      SELECT * INTO pr FROM aquaterra_city_projects WHERE key = left(coalesce(req->>'project', ''), 20) FOR UPDATE;
      IF pr.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF pr.status <> 'open' THEN RAISE EXCEPTION 'done'; END IF;
      v_good := NULLIF(left(coalesce(req->>'crop', ''), 20), '');
      IF v_good = 'tide' THEN v_good := NULL; END IF;
      IF v_good IS NULL THEN v_goal := pr.tide;
      ELSIF pr.goods ? v_good THEN v_goal := (pr.goods->>v_good)::bigint;
      ELSE RAISE EXCEPTION 'not_needed'; END IF;
      v_left := v_goal - aquaterra_proj_given(pr.key, v_good);
      IF v_goal < 1 OR v_left < 1 THEN RAISE EXCEPTION 'complete'; END IF;
      v_req := CASE WHEN coalesce(req->>'units', '') ~ '^[0-9]' AND length(req->>'units') <= 12 AND (req->>'units') !~ '[^0-9]'
        THEN (req->>'units')::bigint END;
      IF v_req IS NULL OR v_req < 1 THEN RAISE EXCEPTION 'units'; END IF;
      IF v_good IS NULL THEN
        v_have := COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0);
        v_units := least(v_req, v_left, v_have);
        IF v_units < 1 THEN RAISE EXCEPTION 'insufficient'; END IF;
        PERFORM aquaterra_arc_pay(me, 'state:projects', v_units, 'project', NULL, 'City project: ' || pr.key, me,
          'project:' || pr.key || ':' || me || ':' || extract(epoch FROM clock_timestamp()));
        v_price := 1;
      ELSIF v_good IN ('food', 'seafood') THEN
        -- value asked in TIDE; take crops, the most valuable stock first
        v_val := least(v_req, v_left);
        FOR fc IN SELECT b.crop, b.units, aquaterra_farm_price(b.crop) AS price FROM aquaterra_farm_barn b
            WHERE b.email = me AND b.units > 0 AND aquaterra_proj_is_food(v_good, b.crop) AND aquaterra_farm_price(b.crop) > 0
            ORDER BY b.units * aquaterra_farm_price(b.crop) DESC, b.crop FOR UPDATE LOOP
          EXIT WHEN v_val - v_total <= 0;
          v_take := least(fc.units, ceil((v_val - v_total) / fc.price)::bigint);
          CONTINUE WHEN v_take < 1;
          UPDATE aquaterra_farm_barn SET units = units - v_take WHERE email = me AND crop = fc.crop;
          INSERT INTO aquaterra_farm_log (email, kind, crop, units, tide) VALUES (me, 'project', fc.crop, v_take, 0);
          INSERT INTO aquaterra_city_project_gifts (project, email, good, part, units, value) VALUES (pr.key, me, fc.crop, v_good, v_take, v_take * fc.price);
          v_total := v_total + v_take * fc.price;
        END LOOP;
        IF v_total <= 0 THEN RAISE EXCEPTION 'nothing'; END IF;
        v_units := floor(v_total)::bigint;
      ELSE
        SELECT units INTO v_have FROM aquaterra_farm_barn WHERE email = me AND crop = v_good FOR UPDATE;
        v_units := least(v_req, v_left, coalesce(v_have, 0));
        IF v_units < 1 THEN RAISE EXCEPTION 'nothing'; END IF;
        UPDATE aquaterra_farm_barn SET units = units - v_units WHERE email = me AND crop = v_good;
        v_price := aquaterra_farm_price(v_good);
        INSERT INTO aquaterra_farm_log (email, kind, crop, units, tide) VALUES (me, 'project', v_good, v_units, 0);
      END IF;
      IF v_good IS NULL OR v_good NOT IN ('food', 'seafood') THEN
        INSERT INTO aquaterra_city_project_gifts (project, email, good, part, units, value) VALUES (pr.key, me, v_good, v_good, v_units, v_units * v_price);
      END IF;
      IF aquaterra_proj_pct(pr.key) >= 1 THEN
        UPDATE aquaterra_city_projects SET status = 'done', done_at = now() WHERE key = pr.key;
      END IF;
      res := jsonb_build_object('given', v_units, 'good', v_good, 'project', pr.key);
    ELSIF act = 'briefing' THEN
      SELECT * INTO st FROM aquaterra_streaks WHERE email = me FOR UPDATE;
      IF st.email IS NULL THEN
        INSERT INTO aquaterra_streaks (email, last_day, days, best) VALUES (me, today, 1, 1) ON CONFLICT (email) DO NOTHING;
        SELECT * INTO st FROM aquaterra_streaks WHERE email = me;
      ELSIF st.last_day < today THEN
        UPDATE aquaterra_streaks SET days = CASE WHEN st.last_day = today - 1 THEN st.days + 1 ELSE 1 END, last_day = today,
          best = greatest(best, CASE WHEN st.last_day = today - 1 THEN st.days + 1 ELSE 1 END)
        WHERE email = me RETURNING * INTO st;
      END IF;
      IF to_regprocedure('aquaterra_city_make_orders(date)') IS NOT NULL THEN
        PERFORM aquaterra_city_make_orders(today);
        -- the order I can help with most: one I hold goods for, else the one with most left
        SELECT jsonb_build_object('id', c.id, 'good', c.good, 'left', c.qty - c.delivered,
            'have', COALESCE((SELECT b.units FROM aquaterra_farm_barn b WHERE b.email = me AND b.crop = c.good), 0))
          INTO v_order
          FROM aquaterra_city_orders c WHERE c.day = today AND c.delivered < c.qty
          ORDER BY (COALESCE((SELECT b.units FROM aquaterra_farm_barn b WHERE b.email = me AND b.crop = c.good), 0) > 0) DESC, c.qty - c.delivered DESC, c.slot
          LIMIT 1;
      END IF;
      SELECT key INTO v_open FROM aquaterra_city_projects WHERE status = 'open' ORDER BY sort LIMIT 1;
      res := jsonb_build_object(
        'day', today,
        'streak', jsonb_build_object('days', st.days, 'best', st.best),
        'rank', aquaterra_rank(me),
        'steps', jsonb_build_object(
          'plot', EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE owner = me),
          'grow', aquaterra_rank(me) IN ('homesteader', 'builder'),
          'city', EXISTS (SELECT 1 FROM aquaterra_city_project_gifts WHERE email = me)
            OR (to_regclass('aquaterra_city_deliveries') IS NOT NULL AND aquaterra_brief_delivered(me))),
        'order', v_order,
        'questsLeft', aquaterra_brief_quests_left(me),
        'project', CASE WHEN v_open IS NOT NULL THEN jsonb_build_object('key', v_open, 'pct', aquaterra_proj_pct(v_open),
          'canGive', EXISTS (SELECT 1 FROM aquaterra_city_projects c, jsonb_each(c.goods) e, aquaterra_farm_barn b
            WHERE c.key = v_open AND b.email = me AND b.crop = e.key AND b.units > 0 AND aquaterra_proj_given(c.key, e.key) < (e.value)::text::bigint)) END,
        'ready', (SELECT count(*) FROM aquaterra_farm_fields WHERE owner = me AND ready_at <= now()));
      RETURN jsonb_build_object('ok', true) || res;
    ELSIF act <> 'projects' THEN
      RAISE EXCEPTION 'action';
    END IF;

    res := res || jsonb_build_object(
      'projects', COALESCE((SELECT jsonb_agg(aquaterra_proj_view(c.key, me) ORDER BY c.sort) FROM aquaterra_city_projects c), '[]'::jsonb),
      'districts', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', s.district, 'people', s.people, 'jobs', s.jobs,
          'score', s.people + s.jobs, 'level', aquaterra_district_level(s.people + s.jobs)) ORDER BY s.people + s.jobs DESC)
        FROM aquaterra_district_scores() s), '[]'::jsonb),
      'laws', jsonb_build_object('town', aquaterra_city_law('district_town'), 'city', aquaterra_city_law('district_city'),
        'metropolis', aquaterra_city_law('district_metropolis'), 'builderMin', aquaterra_city_law('project_builder_min')));
    IF me IS NOT NULL THEN
      res := res || jsonb_build_object('rank', aquaterra_rank(me),
        'balance', COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0));
    END IF;
    RETURN jsonb_build_object('ok', true) || res;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM,
      'status', CASE SQLERRM WHEN 'not_found' THEN 404 ELSE 400 END);
  END;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_brief_delivered(who text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_city_deliveries WHERE email = who)
$fn$;
