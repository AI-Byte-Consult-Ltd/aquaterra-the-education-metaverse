-- AquaTerra Census and district rating (2026-12-16). One-off migration, safe to run again.
-- Run after economy, governance, build, farm, industry, city and projects (aquaterra_district_scores()).
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the action
-- census to aquaterra_census().
--
-- Item 6 of the Upland comparison (decision of Alexander, 2026-12-16: all items in order).
--  * Live rating of every district: city residents (NPCs living in the homes on owned plots), jobs (works,
--    farms), landowners and owned plots. Score = residents + jobs, the same as district levels on /projects.
--  * Every census_days days a census is taken (the first look after it is due takes it): the rating is
--    written down, and the landowners of two districts share a prize from the Reserve (income: income tax
--    applies), in proportion to their plots there: the first district (prize_top) and the district that
--    climbed the most places since the last census (prize_rising).
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters, no dollar sign before a quote.

CREATE TABLE IF NOT EXISTS aquaterra_census_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_census_params (key, value, note) VALUES
  ('census_days', 7, 'Days between two censuses'),
  ('prize_top', 200, 'TIDE for the landowners of the first district'),
  ('prize_rising', 100, 'TIDE for the landowners of the district that climbed most')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_census_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_census_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_census (
  n int NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  district text NOT NULL,
  rank int NOT NULL,
  score bigint NOT NULL,
  people bigint NOT NULL,
  jobs bigint NOT NULL,
  owners int NOT NULL,
  plots int NOT NULL,
  PRIMARY KEY (n, district)
);
CREATE TABLE IF NOT EXISTS aquaterra_census_awards (
  n int NOT NULL,
  kind text NOT NULL CHECK (kind IN ('top', 'rising')),
  district text NOT NULL,
  email text NOT NULL,
  plots int NOT NULL,
  tide bigint NOT NULL,
  PRIMARY KEY (n, kind, email)
);

-- The rating now: every district of the world, best first.
CREATE OR REPLACE FUNCTION aquaterra_census_live()
RETURNS TABLE (district text, rank int, score bigint, people bigint, jobs bigint, owners int, plots int, total int)
LANGUAGE sql STABLE AS $fn$
  WITH s AS (SELECT * FROM aquaterra_district_scores()),
  o AS (SELECT p.district, count(DISTINCT po.owner)::int AS owners, count(*)::int AS plots
        FROM aquaterra_plot_owners po JOIN aquaterra_plots p ON p.id = po.plot_id GROUP BY p.district),
  t AS (SELECT p.district, count(*)::int AS total FROM aquaterra_plots p GROUP BY p.district),
  d AS (SELECT d.name FROM aquaterra_districts d WHERE d.merged_into IS NULL)
  SELECT d.name, (row_number() OVER (ORDER BY COALESCE(s.people, 0) + COALESCE(s.jobs, 0) DESC, COALESCE(o.plots, 0) DESC, d.name))::int,
    COALESCE(s.people, 0) + COALESCE(s.jobs, 0), COALESCE(s.people, 0), COALESCE(s.jobs, 0),
    COALESCE(o.owners, 0), COALESCE(o.plots, 0), COALESCE(t.total, 0)
  FROM d LEFT JOIN s ON s.district = d.name LEFT JOIN o ON o.district = d.name LEFT JOIN t ON t.district = d.name
$fn$;

-- Share a prize among the landowners of a district by plots; whole TIDE, the biggest holders first get the rest.
CREATE OR REPLACE FUNCTION aquaterra_census_pay(v_n int, v_kind text, v_district text, v_prize bigint) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE r record; v_total int; v_paid bigint := 0; v_left bigint; v_amt bigint;
BEGIN
  SELECT count(*) INTO v_total FROM aquaterra_plot_owners po JOIN aquaterra_plots p ON p.id = po.plot_id
  WHERE p.district = v_district AND po.owner NOT LIKE '%:%';
  IF v_total = 0 OR v_prize <= 0 THEN RETURN 0; END IF;
  v_left := v_prize;
  FOR r IN SELECT po.owner, count(*)::int AS k FROM aquaterra_plot_owners po JOIN aquaterra_plots p ON p.id = po.plot_id
           WHERE p.district = v_district AND po.owner NOT LIKE '%:%' GROUP BY po.owner ORDER BY 2 DESC, 1 LOOP
    v_amt := least(v_left, ceil(v_prize::numeric * r.k / v_total)::bigint);
    IF v_amt > 0 THEN
      BEGIN
        PERFORM aquaterra_move('treasury', r.owner, v_amt, 'income', NULL, 'Census ' || v_n || ': ' || v_district, r.owner);
      EXCEPTION WHEN raise_exception THEN v_amt := 0;
      END;
    END IF;
    INSERT INTO aquaterra_census_awards (n, kind, district, email, plots, tide) VALUES (v_n, v_kind, v_district, r.owner, r.k, v_amt)
    ON CONFLICT DO NOTHING;
    v_left := v_left - v_amt;
    v_paid := v_paid + v_amt;
  END LOOP;
  RETURN v_paid;
END $fn$;

-- Take the census when it is due. Returns the number of the census taken, or NULL.
CREATE OR REPLACE FUNCTION aquaterra_census_take() RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE v_last int; v_at timestamptz; v_n int; v_top text; v_rise text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_census'));
  SELECT n, at INTO v_last, v_at FROM aquaterra_census ORDER BY n DESC LIMIT 1;
  IF v_last IS NOT NULL AND v_at + make_interval(days => aquaterra_census_param('census_days')::int) > now() THEN RETURN NULL; END IF;
  v_n := COALESCE(v_last, 0) + 1;
  INSERT INTO aquaterra_census (n, district, rank, score, people, jobs, owners, plots)
  SELECT v_n, district, rank, score, people, jobs, owners, plots FROM aquaterra_census_live();
  SELECT district INTO v_top FROM aquaterra_census WHERE n = v_n AND rank = 1 AND score > 0;
  IF v_top IS NOT NULL THEN PERFORM aquaterra_census_pay(v_n, 'top', v_top, aquaterra_census_param('prize_top')::bigint); END IF;
  IF v_last IS NOT NULL THEN
    SELECT c.district INTO v_rise FROM aquaterra_census c JOIN aquaterra_census p ON p.n = v_last AND p.district = c.district
    WHERE c.n = v_n AND p.rank - c.rank > 0 AND c.score > 0 AND c.district IS DISTINCT FROM v_top
    ORDER BY p.rank - c.rank DESC, c.rank LIMIT 1;
    IF v_rise IS NOT NULL THEN PERFORM aquaterra_census_pay(v_n, 'rising', v_rise, aquaterra_census_param('prize_rising')::bigint); END IF;
  END IF;
  RETURN v_n;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_census(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; v_taken int; v_last int; v_at timestamptz;
BEGIN
  IF COALESCE(req->>'action', '') <> 'census' THEN RETURN jsonb_build_object('ok', false, 'error', 'action'); END IF;
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  v_taken := aquaterra_census_take();
  SELECT n, at INTO v_last, v_at FROM aquaterra_census ORDER BY n DESC LIMIT 1;
  RETURN jsonb_build_object('ok', true, 'taken', v_taken,
    'census', jsonb_build_object('n', v_last, 'at', v_at,
      'nextAt', v_at + make_interval(days => aquaterra_census_param('census_days')::int),
      'prizeTop', aquaterra_census_param('prize_top'), 'prizeRising', aquaterra_census_param('prize_rising')),
    'districts', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', l.district, 'rank', l.rank, 'score', l.score,
        'people', l.people, 'jobs', l.jobs, 'owners', l.owners, 'plots', l.plots, 'total', l.total,
        'level', aquaterra_district_level(l.score),
        'was', (SELECT c.rank FROM aquaterra_census c WHERE c.n = v_last - 1 AND c.district = l.district),
        'mine', CASE WHEN me IS NULL THEN 0 ELSE (SELECT count(*) FROM aquaterra_plot_owners po JOIN aquaterra_plots p ON p.id = po.plot_id
          WHERE po.owner = me AND p.district = l.district) END) ORDER BY l.rank)
      FROM aquaterra_census_live() l), '[]'::jsonb),
    'awards', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', a.kind, 'district', a.district, 'tide', a.tide, 'owners', a.owners) ORDER BY a.kind DESC)
      FROM (SELECT kind, district, sum(tide) AS tide, count(*) AS owners FROM aquaterra_census_awards WHERE n = v_last GROUP BY kind, district) a), '[]'::jsonb),
    'me', CASE WHEN me IS NULL THEN NULL ELSE jsonb_build_object(
      'won', COALESCE((SELECT sum(tide) FROM aquaterra_census_awards WHERE email = me), 0),
      'last', COALESCE((SELECT sum(tide) FROM aquaterra_census_awards WHERE email = me AND n = v_last), 0)) END);
END $fn$;

-- Route the action from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_census(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'census route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Census and district rating: server/census/census.sql, same webhook.\n  IF act = ''census'' THEN RETURN aquaterra_census(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
