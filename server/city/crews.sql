-- AquaTerra 1.8.2: crews. Residents decide where their workers work. One-off migration (never per request). Safe to run again.
-- Run after city.sql, industry.sql, build.sql and server/farm/seaweed.sql. After a new run of one of them (or farm.sql) run it again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * People = the residents of my homes (city.sql) + workforce_base_crew: every landowner has a small free crew.
--  * Without any choice nothing changes: all people share all jobs evenly (the pool), as before.
--  * A crew sent to one field, sea farm or company works only there. Output of that plot: the base with nobody, 100
--    percent with every job filled, up to crew_extra_pct more with twice as many people. The pool shares what is left.
--    Free. A crew stays crew_shift_hours before people can leave; more can join at any time.
--  * When a crew moves, the work companies have already done is kept: only the future runs at the new pace.
--  * Hired crew, paid to the State Treasury:
--      field or sea farm: crew_hire_pct percent more harvest, once a crop;
--      company: crew_hire_hours hours of work at once, once in 24 hours, never above what the company can hold;
--      a factory must have the inputs in the storehouse;
--      both cost crew_hire_cost_pct percent of the value they add (Reserve price, inputs taken off, at the pace of the
--      plot), so hiring always pays; not offered when that is less than one TIDE;
--      construction: half of the time left goes, once a level, for crew_build_pct percent of the Finish now fee.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('workforce_base_crew', 2, 0, 100, 'Workforce: free workers of every landowner, also without a home'),
  ('crew_extra_pct', 25, 0, 100, 'Crews: extra output of a plot with twice the workers it needs, %'),
  ('crew_shift_hours', 4, 0, 72, 'Crews: hours a crew stays before people can leave'),
  ('crew_hire_pct', 25, 0, 100, 'Hired crew: extra harvest of a field, %'),
  ('crew_hire_hours', 6, 0, 48, 'Hired crew: hours of work a company gets at once'),
  ('crew_hire_cost_pct', 50, 0, 100, 'Hired crew: price, % of the value it adds'),
  ('crew_build_pct', 50, 0, 100, 'Hired builders: price of halving the build time left, % of the Finish now fee')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_crews (
  plot_id int PRIMARY KEY,
  owner text NOT NULL,
  workers int NOT NULL CHECK (workers > 0),
  since timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_crews_owner ON aquaterra_crews (owner);
CREATE TABLE IF NOT EXISTS aquaterra_crew_hires (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  plot_id int NOT NULL,
  what text NOT NULL,            -- field | works | build
  level int,
  tide bigint NOT NULL,
  units bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_crew_hires_plot ON aquaterra_crew_hires (plot_id, at);

CREATE OR REPLACE FUNCTION aquaterra_city_people(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT sum(people) FROM aquaterra_city_homes(who)), 0)::bigint
    + CASE WHEN EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE owner = who) THEN aquaterra_city_law('workforce_base_crew')::bigint ELSE 0 END
$fn$;

-- Every workplace of a resident: kind (farm, seafarm or the company type), jobs, and the crew that really stands there.
-- A crew counts only while the plot is still mine and has work. If homes are gone, all crews shrink alike.
CREATE OR REPLACE FUNCTION aquaterra_crew_places(who text) RETURNS TABLE (plot_id int, kind text, jobs int, crew int, since timestamptz)
LANGUAGE sql STABLE AS $fn$
  WITH w AS (
    SELECT x.plot_id, x.kind FROM aquaterra_works x WHERE x.owner = who
    UNION ALL SELECT f.plot_id, CASE WHEN aquaterra_farm_water(f.plot_id) THEN 'seafarm' ELSE 'farm' END FROM aquaterra_farm_fields f WHERE f.owner = who),
  j AS (SELECT w.plot_id, w.kind, aquaterra_city_jobs_of(w.kind) AS jobs, c.workers, c.since FROM w LEFT JOIN aquaterra_crews c ON c.plot_id = w.plot_id AND c.owner = who),
  s AS (SELECT CASE WHEN COALESCE(sum(workers), 0) = 0 THEN 1 ELSE least(1, aquaterra_city_people(who)::numeric / sum(workers)) END AS k FROM j)
  SELECT j.plot_id, j.kind, j.jobs, floor(j.workers * s.k + 1e-9)::int, j.since FROM j, s
$fn$;

-- Pace of every workplace, 1 = full. Same rule as before for the plots that share the pool.
CREATE OR REPLACE FUNCTION aquaterra_crew_rates(who text) RETURNS TABLE (plot_id int, kind text, jobs int, crew int, since timestamptz, workers int, rate numeric)
LANGUAGE sql STABLE AS $fn$
  WITH p AS MATERIALIZED (SELECT * FROM aquaterra_crew_places(who)),
  b AS MATERIALIZED (SELECT least(1, greatest(0, aquaterra_farm_law('farm_base_pct') / 100.0)) AS farm, least(1, greatest(0, aquaterra_city_law('workforce_base_pct') / 100.0)) AS works,
    aquaterra_city_law('crew_extra_pct') / 100.0 AS extra),
  s AS (SELECT greatest(0, aquaterra_city_people(who) - COALESCE(sum(p.crew), 0))::numeric AS free, COALESCE(sum(p.jobs) FILTER (WHERE p.crew IS NULL), 0) AS open FROM p),
  x AS (SELECT p.*, CASE WHEN p.kind IN ('farm', 'seafarm') THEN b.farm ELSE b.works END AS base, b.extra,
      CASE WHEN p.jobs = 0 THEN 1 WHEN p.crew IS NOT NULL THEN p.crew::numeric / p.jobs WHEN s.open = 0 THEN 1 ELSE least(1, s.free / s.open) END AS fill FROM p, b, s)
  SELECT x.plot_id, x.kind, x.jobs, x.crew, x.since, COALESCE(x.crew, round(x.jobs * x.fill)::int),
    round(x.base + (1 - x.base) * least(1, x.fill) + x.extra * least(1, greatest(0, x.fill - 1)), 4) FROM x
$fn$;

-- Pace of one plot. 1 when nothing works there.
CREATE OR REPLACE FUNCTION aquaterra_crew_rate(who text, pid int) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT r.rate FROM aquaterra_crew_rates(who) r WHERE r.plot_id = pid), 1) $fn$;

-- A change of crews: call before with NULL, keep the answer, call after with it. The hours companies have already
-- worked are rewritten to the new pace, so waiting goods stay the same. What would not fit below the cap is collected first.
CREATE OR REPLACE FUNCTION aquaterra_crew_keep(who text, old jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE w aquaterra_works; r0 numeric; r1 numeric; el numeric; cap numeric := aquaterra_ind_law('industry_cap_hours') * 3600;
BEGIN
  IF old IS NULL THEN
    RETURN (SELECT COALESCE(jsonb_object_agg(x.plot_id, aquaterra_ind_per_day(x)), '{}'::jsonb) FROM aquaterra_works x WHERE x.owner = who);
  END IF;
  FOR w IN SELECT * FROM aquaterra_works WHERE owner = who AND old ? plot_id::text FOR UPDATE LOOP
    r0 := (old->>(w.plot_id::text))::numeric; r1 := aquaterra_ind_per_day(w);
    CONTINUE WHEN r0 = r1 OR r0 <= 0 OR r1 <= 0;
    el := least(cap, greatest(0, extract(epoch FROM now() - w.since)));
    UPDATE aquaterra_works SET since = now() - make_interval(secs => least(cap, el * r0 / r1)) WHERE plot_id = w.plot_id;
  END LOOP;
  RETURN old;
END $fn$;

-- Collect the companies whose work would not fit once their pace falls from old to now.
CREATE OR REPLACE FUNCTION aquaterra_crew_over(who text, old jsonb) RETURNS int[] LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(array_agg(w.plot_id), '{}') FROM aquaterra_works w
  WHERE w.owner = who AND old ? w.plot_id::text AND aquaterra_ind_per_day(w) > 0
    AND least(aquaterra_ind_law('industry_cap_hours') * 3600, extract(epoch FROM now() - w.since)) * (old->>(w.plot_id::text))::numeric / aquaterra_ind_per_day(w)
      > aquaterra_ind_law('industry_cap_hours') * 3600
$fn$;

-- Set the crew of a plot (0: back to the pool) and keep the work done so far.
CREATE OR REPLACE FUNCTION aquaterra_crew_set(who text, pid int, n int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE old jsonb := aquaterra_crew_keep(who, NULL); prev aquaterra_crews; o int;
BEGIN
  SELECT * INTO prev FROM aquaterra_crews WHERE plot_id = pid;
  -- people on plots without work have gone home: their places do not wait once I send somebody
  DELETE FROM aquaterra_crews c WHERE c.owner = who AND c.plot_id <> pid AND NOT EXISTS (SELECT 1 FROM aquaterra_crew_places(who) x WHERE x.plot_id = c.plot_id);
  FOR i IN 1..2 LOOP
    DELETE FROM aquaterra_crews WHERE plot_id = pid;
    IF n > 0 THEN INSERT INTO aquaterra_crews (plot_id, owner, workers) VALUES (pid, who, n); END IF;
    EXIT WHEN i = 2 OR cardinality(aquaterra_crew_over(who, old)) = 0;
    -- full stores: take them in at the old pace first
    DECLARE full_ int[] := aquaterra_crew_over(who, old);
    BEGIN
      DELETE FROM aquaterra_crews WHERE plot_id = pid;
      IF prev.plot_id IS NOT NULL THEN INSERT INTO aquaterra_crews SELECT prev.*; END IF;
      FOREACH o IN ARRAY full_ LOOP PERFORM aquaterra_ind_collect(o, who); END LOOP;
    END;
  END LOOP;
  PERFORM aquaterra_crew_keep(who, old);
END $fn$;

-- What a hired crew does here now: {what, tide, units, good}. Null when there is nothing to hire for.
CREATE OR REPLACE FUNCTION aquaterra_crew_quote(who text, pid int, pace numeric) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE f aquaterra_farm_fields; w aquaterra_works; t aquaterra_works_types; n bigint; v numeric; hrs numeric; cap numeric;
BEGIN
  SELECT * INTO f FROM aquaterra_farm_fields WHERE plot_id = pid AND owner = who;
  IF f.plot_id IS NOT NULL THEN
    IF f.ready_at <= now() OR f.hired_pct > 0 THEN RETURN NULL; END IF;
    n := aquaterra_farm_extra(f, aquaterra_city_law('crew_hire_pct'));
    v := floor(n * pace * (SELECT price FROM aquaterra_crops WHERE key = f.crop) * aquaterra_city_law('crew_hire_cost_pct') / 100.0);
    IF n < 1 OR v < 1 THEN RETURN NULL; END IF;
    RETURN jsonb_build_object('what', 'field', 'tide', v, 'units', n, 'good', f.crop);
  END IF;
  SELECT * INTO w FROM aquaterra_works WHERE plot_id = pid AND owner = who;
  IF w.plot_id IS NULL OR EXISTS (SELECT 1 FROM aquaterra_crew_hires h WHERE h.plot_id = pid AND h.what = 'works' AND h.at > now() - interval '24 hours') THEN RETURN NULL; END IF;
  SELECT * INTO t FROM aquaterra_works_types WHERE key = w.kind;
  cap := aquaterra_ind_law('industry_cap_hours');
  hrs := aquaterra_city_law('crew_hire_hours');
  -- only when the whole shift fits
  IF least(cap, extract(epoch FROM now() - w.since) / 3600.0) + hrs > cap THEN RETURN NULL; END IF;
  n := floor(aquaterra_ind_per_day(w) * hrs / 24.0 + 1e-9);
  -- a factory needs its inputs in the storehouse, for the waiting work and for the shift
  IF (t.in1 IS NOT NULL AND aquaterra_ind_stock(who, t.in1) < (aquaterra_ind_pending(w) + n) * t.in1_qty)
    OR (t.in2 IS NOT NULL AND aquaterra_ind_stock(who, t.in2) < (aquaterra_ind_pending(w) + n) * t.in2_qty) THEN RETURN NULL; END IF;
  v := floor(n * ((SELECT price FROM aquaterra_crops WHERE key = t.product)
    - COALESCE(t.in1_qty * (SELECT price FROM aquaterra_crops WHERE key = t.in1), 0) - COALESCE(t.in2_qty * (SELECT price FROM aquaterra_crops WHERE key = t.in2), 0))
    * aquaterra_city_law('crew_hire_cost_pct') / 100.0);
  IF n < 1 OR v < 1 THEN RETURN NULL; END IF;
  RETURN jsonb_build_object('what', 'works', 'tide', v, 'units', n, 'good', t.product);
END $fn$;

-- Hired builders for a building that is going up: half of the time left, once a level. Null when there is nothing to do.
CREATE OR REPLACE FUNCTION aquaterra_crew_build_fee(b aquaterra_buildings) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(1, ceil(aquaterra_build_rush_fee(b) * aquaterra_city_law('crew_build_pct') / 100.0))::bigint
  WHERE aquaterra_build_rush_fee(b) > 0 AND aquaterra_city_law('crew_build_pct') > 0
    -- one crew a level: the last hire here must be older than the start of this level
    AND NOT EXISTS (SELECT 1 FROM aquaterra_crew_hires h WHERE h.plot_id = b.plot_id AND h.what = 'build'
      AND h.at >= COALESCE((SELECT max(l.at) FROM aquaterra_build_log l WHERE l.plot_id = b.plot_id AND l.action IN ('build', 'upgrade')), 'epoch'))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_crew_view(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  WITH r AS MATERIALIZED (SELECT * FROM aquaterra_crew_rates(me)), p AS (SELECT aquaterra_city_people(me) AS people)
  SELECT jsonb_build_object(
    'people', (SELECT people FROM p), 'free', greatest(0, (SELECT people FROM p) - COALESCE((SELECT sum(crew) FROM r), 0)),
    'balance', aquaterra_arc_free(me),
    'laws', jsonb_build_object('base', aquaterra_city_law('workforce_base_crew'), 'extraPct', aquaterra_city_law('crew_extra_pct'), 'shiftHours', aquaterra_city_law('crew_shift_hours'),
      'hirePct', aquaterra_city_law('crew_hire_pct'), 'hireHours', aquaterra_city_law('crew_hire_hours'), 'farmBasePct', aquaterra_farm_law('farm_base_pct'), 'worksBasePct', aquaterra_city_law('workforce_base_pct')),
    'places', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', r.plot_id, 'address', pl.address, 'kind', r.kind, 'jobs', r.jobs, 'crew', r.crew, 'workers', r.workers, 'rate', r.rate,
        'freeAt', CASE WHEN r.crew IS NOT NULL THEN r.since + make_interval(mins => (aquaterra_city_law('crew_shift_hours') * 60)::int) END,
        'good', COALESCE(f.crop, t.product),
        -- the whole harvest, or a whole day of the company, at 100 percent
        'full', COALESCE(f.units, round(aquaterra_ind_per_day(w) / nullif(r.rate, 0), 2)),
        'ripe', f.ready_at <= now(),
        'hire', aquaterra_crew_quote(me, r.plot_id, r.rate)) ORDER BY pl.address)
      FROM r JOIN aquaterra_plots pl ON pl.id = r.plot_id LEFT JOIN aquaterra_farm_fields f ON f.plot_id = r.plot_id AND f.owner = me
        LEFT JOIN aquaterra_works w ON w.plot_id = r.plot_id AND w.owner = me LEFT JOIN aquaterra_works_types t ON t.key = w.kind), '[]'::jsonb),
    'sites', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', b.plot_id, 'address', pl.address, 'readyAt', b.ready_at, 'tide', aquaterra_crew_build_fee(b)) ORDER BY b.ready_at)
      FROM aquaterra_buildings b JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id AND o.owner = me JOIN aquaterra_plots pl ON pl.id = b.plot_id
      WHERE b.ready_at > now() AND b.kind <> 'empty'), '[]'::jsonb))
$fn$;

-- crews | crew {plotId, units} | crewhire {plotId, price}. price: the most the resident agreed to pay.
CREATE OR REPLACE FUNCTION aquaterra_crew(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := coalesce(req->>'action', ''); me text; pid int; n int; r record; c aquaterra_crews; q jsonb; v_max bigint; v_fee bigint; b aquaterra_buildings; res jsonb := '{}'::jsonb;
  num CONSTANT text := '^[0-9]{1,9}([.]|\Z)';
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    IF act IN ('crew', 'crewhire') THEN
      IF coalesce(req->>'plotId', '') !~ num THEN RAISE EXCEPTION 'not_found'; END IF;
      pid := split_part(req->>'plotId', '.', 1)::int;
      -- one request of a resident at a time
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'not_owner'; END IF;
    END IF;
    IF act = 'crew' THEN
      IF coalesce(req->>'units', '') !~ num THEN RAISE EXCEPTION 'units'; END IF;
      n := split_part(req->>'units', '.', 1)::int;
      SELECT * INTO r FROM aquaterra_crew_places(me) x WHERE x.plot_id = pid;
      IF r.plot_id IS NULL OR r.jobs = 0 THEN RAISE EXCEPTION 'no_work'; END IF;
      IF n > 2 * r.jobs THEN RAISE EXCEPTION 'units'; END IF;
      SELECT * INTO c FROM aquaterra_crews WHERE plot_id = pid AND owner = me;
      IF c.plot_id IS NOT NULL AND n < c.workers AND c.since + make_interval(mins => (aquaterra_city_law('crew_shift_hours') * 60)::int) > now() THEN RAISE EXCEPTION 'shift'; END IF;
      IF n > aquaterra_city_people(me) - COALESCE((SELECT sum(x.crew) FROM aquaterra_crew_places(me) x WHERE x.plot_id <> pid), 0) THEN RAISE EXCEPTION 'people'; END IF;
      IF c.plot_id IS NULL OR n <> c.workers THEN PERFORM aquaterra_crew_set(me, pid, n); END IF;
      res := jsonb_build_object('sent', n);

    ELSIF act = 'crewhire' THEN
      IF coalesce(req->>'price', '') !~ num THEN RAISE EXCEPTION 'price_changed'; END IF;
      v_max := split_part(req->>'price', '.', 1)::bigint;
      SELECT * INTO b FROM aquaterra_buildings WHERE plot_id = pid FOR UPDATE;
      IF b.plot_id IS NOT NULL AND b.kind <> 'empty' AND b.ready_at > now() THEN
        v_fee := aquaterra_crew_build_fee(b);
        IF v_fee IS NULL THEN RAISE EXCEPTION 'no_work'; END IF;
        q := jsonb_build_object('what', 'build', 'tide', v_fee, 'units', 0);
      ELSE
        PERFORM 1 FROM aquaterra_farm_fields WHERE plot_id = pid FOR UPDATE;
        PERFORM 1 FROM aquaterra_works WHERE plot_id = pid FOR UPDATE;
        q := aquaterra_crew_quote(me, pid, aquaterra_crew_rate(me, pid));
        IF q IS NULL THEN RAISE EXCEPTION 'no_work'; END IF;
        v_fee := (q->>'tide')::bigint;
      END IF;
      IF v_fee > v_max THEN RAISE EXCEPTION 'price_changed'; END IF;
      IF aquaterra_arc_free(me) < v_fee THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_arc_pay(me, 'state:treasury', v_fee, 'crew_hire', pid, 'Hired crew, ' || COALESCE((SELECT address FROM aquaterra_plots WHERE id = pid), ''), me,
        'crew:' || pid || ':' || extract(epoch FROM clock_timestamp()));
      IF q->>'what' = 'build' THEN
        UPDATE aquaterra_buildings SET ready_at = now() + (ready_at - now()) / 2, income_from = now() + (ready_at - now()) / 2, updated_at = now() WHERE plot_id = pid;
      ELSIF q->>'what' = 'field' THEN
        UPDATE aquaterra_farm_fields SET units = units + (q->>'units')::bigint, hired_pct = aquaterra_city_law('crew_hire_pct')::int WHERE plot_id = pid;
      ELSE
        UPDATE aquaterra_works SET since = since - make_interval(mins => (aquaterra_city_law('crew_hire_hours') * 60)::int) WHERE plot_id = pid;
      END IF;
      INSERT INTO aquaterra_crew_hires (email, plot_id, what, level, tide, units) VALUES (me, pid, q->>'what', b.level, v_fee, (q->>'units')::bigint);
      res := jsonb_build_object('hired', q);
    ELSIF act <> 'crews' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || aquaterra_crew_view(me) || res;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', CASE SQLERRM WHEN 'not_found' THEN 404 ELSE 400 END);
  END;
END $fn$;

-- A company works at the pace of its own crew.
CREATE OR REPLACE FUNCTION aquaterra_ind_per_day(w aquaterra_works) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT t.rate * p.tiles * w.factor * aquaterra_ind_law('industry_rate_pct') / 100.0 * aquaterra_crew_rate(w.owner, w.plot_id)
  * aquaterra_ind_boost(w.plot_id, w.owner)
  FROM aquaterra_works_types t, aquaterra_plots p WHERE t.key = w.kind AND p.id = w.plot_id $fn$;

-- Hooks into the live functions: each line must be found exactly once.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_farm(jsonb)', '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN',
      '  -- Crews of workers: server/city/crews.sql, same webhook.' || chr(10)
      || '  IF act IN (''crews'', ''crew'', ''crewhire'') THEN RETURN aquaterra_crew(req); END IF;' || chr(10)
      || '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN', 'aquaterra_crew(req)'),
    (2, 'aquaterra_farm(jsonb)', 'oid bigint; v_txt text;', 'oid bigint; v_txt text; v_rates jsonb;', 'v_rates jsonb'),
    -- the pace of every field is read with the fields, before the first one is taken in
    (3, 'aquaterra_farm(jsonb)', 'FOR f IN SELECT ff.* FROM aquaterra_farm_fields ff JOIN aquaterra_plot_owners o ON o.plot_id = ff.plot_id AND o.owner = me',
      'v_rates := (SELECT jsonb_object_agg(x.plot_id, x.rate) FROM aquaterra_crew_rates(me) x);' || chr(10)
      || '      FOR f IN SELECT ff.* FROM aquaterra_farm_fields ff JOIN aquaterra_plot_owners o ON o.plot_id = ff.plot_id AND o.owner = me', 'v_rates :='),
    (4, 'aquaterra_farm(jsonb)', 'v_qty := greatest(1, floor(v_qty * v_price))::bigint;', 'v_qty := greatest(1, floor(v_qty * COALESCE((v_rates->>(f.plot_id::text))::numeric, v_price)))::bigint;', '(v_rates->>'),
    -- the map learns the trade of every workplace, and which crews were sent
    (5, 'aquaterra_city(jsonb)', '(SELECT jsonb_agg(jsonb_build_array(x.pid, x.j) ORDER BY x.pid) FROM (
              SELECT w.plot_id AS pid, aquaterra_city_jobs_of(w.kind) AS j FROM aquaterra_works w WHERE w.owner = e.owner
              UNION ALL SELECT f.plot_id, aquaterra_city_jobs_of(CASE WHEN aquaterra_farm_water(f.plot_id) THEN ''seafarm'' ELSE ''farm'' END)
                FROM aquaterra_farm_fields f WHERE f.owner = e.owner) x)',
      '(SELECT jsonb_agg(jsonb_build_array(x.plot_id, x.jobs, x.kind, x.workers, x.rate) ORDER BY x.plot_id) FROM aquaterra_crew_rates(e.owner) x)', 'aquaterra_crew_rates(e.owner)')
  ) AS x(i, fn, a, b, done) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'crews: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
