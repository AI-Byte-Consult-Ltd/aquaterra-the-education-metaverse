-- AquaTerra 1.9.8: all crews with one button. One-off migration (never per request). Safe to run again.
-- Run after crews.sql and server/tech/progress.sql. After a new run of farm.sql or crews.sql run it again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * crewall {plan: "plot:people,plot:people"}: many crews in one request, all or nothing. The game works out the plan
--    (src/game/crew/plan.ts), the rules of a single crew hold for each line: at most twice the jobs, nobody leaves
--    before the shift ends, not more people than I have. 0 people: back to the pool. Plots not named stay as they are.
--    A plot that has no work any more (harvested a moment ago) is skipped.
--  * crews tells more about each place: readyAt of a field, and worth, the Tide a day at full pace and Reserve price.
--    A field counts its harvest once a day at most; a company counts without its inputs, and nothing while an input is
--    missing in the storehouse.

-- Set many crews at once and keep the work companies have done so far (the same rule as aquaterra_crew_set).
CREATE OR REPLACE FUNCTION aquaterra_crew_set_all(who text, pids int[], ns int[]) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE old jsonb := aquaterra_crew_keep(who, NULL); prev jsonb; full_ int[]; o int;
BEGIN
  -- people on plots without work have gone home
  DELETE FROM aquaterra_crews c WHERE c.owner = who AND NOT EXISTS (SELECT 1 FROM aquaterra_crew_places(who) x WHERE x.plot_id = c.plot_id);
  prev := (SELECT COALESCE(jsonb_agg(to_jsonb(c)), '[]'::jsonb) FROM aquaterra_crews c WHERE c.plot_id = ANY (pids));
  FOR i IN 1..2 LOOP
    DELETE FROM aquaterra_crews WHERE plot_id = ANY (pids);
    INSERT INTO aquaterra_crews (plot_id, owner, workers) SELECT u.p, who, u.n FROM unnest(pids, ns) AS u(p, n) WHERE u.n > 0;
    EXIT WHEN i = 2;
    full_ := aquaterra_crew_over(who, old);
    EXIT WHEN cardinality(full_) = 0;
    -- full stores: take them in at the old pace first
    DELETE FROM aquaterra_crews WHERE plot_id = ANY (pids);
    INSERT INTO aquaterra_crews SELECT * FROM jsonb_populate_recordset(NULL::aquaterra_crews, prev);
    FOREACH o IN ARRAY full_ LOOP PERFORM aquaterra_ind_collect(o, who); END LOOP;
  END LOOP;
  PERFORM aquaterra_crew_keep(who, old);
END $fn$;

-- Check a plan and carry it out: {sent: people in the plan, moved: plots with a new crew}. The caller holds the wallet row.
CREATE OR REPLACE FUNCTION aquaterra_crew_all(me text, plan text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE r record; v_people bigint := aquaterra_city_people(me);
BEGIN
  IF COALESCE(plan, '') !~ '^[0-9]{1,9}:[0-9]{1,6}(,[0-9]{1,9}:[0-9]{1,6})*\Z' THEN RAISE EXCEPTION 'units'; END IF;
  PERFORM 1 FROM aquaterra_plot_owners WHERE owner = me ORDER BY plot_id FOR UPDATE;
  WITH l AS (SELECT split_part(x, ':', 1)::int AS pid, split_part(x, ':', 2)::int AS n FROM unnest(string_to_array(plan, ',')) AS x),
  p AS MATERIALIZED (SELECT * FROM aquaterra_crew_places(me)),
  -- only plots that still have work here
  j AS (SELECT p.plot_id, p.jobs, p.crew, p.since, c.workers, l.n FROM p LEFT JOIN l ON l.pid = p.plot_id LEFT JOIN aquaterra_crews c ON c.plot_id = p.plot_id AND c.owner = me WHERE p.jobs > 0)
  SELECT count(*) FILTER (WHERE n IS NOT NULL) AS named, count(*) - count(DISTINCT plot_id) AS twice,
    COALESCE(bool_or(n > 2 * jobs), false) AS much,
    COALESCE(bool_or(n < crew AND since + make_interval(mins => (aquaterra_city_law('crew_shift_hours') * 60)::int) > now()), false) AS shift,
    COALESCE(sum(COALESCE(n, crew)), 0) AS total, COALESCE(sum(n), 0) AS sent,
    array_agg(plot_id ORDER BY plot_id) FILTER (WHERE n IS NOT NULL AND n <> COALESCE(workers, 0)) AS pids,
    array_agg(n ORDER BY plot_id) FILTER (WHERE n IS NOT NULL AND n <> COALESCE(workers, 0)) AS ns
  INTO r FROM j;
  IF r.twice > 0 OR r.much THEN RAISE EXCEPTION 'units'; END IF;
  IF r.named = 0 THEN RAISE EXCEPTION 'no_work'; END IF;
  IF r.shift THEN RAISE EXCEPTION 'shift'; END IF;
  IF r.total > v_people THEN RAISE EXCEPTION 'people'; END IF;
  IF r.pids IS NOT NULL THEN PERFORM aquaterra_crew_set_all(me, r.pids, r.ns); END IF;
  RETURN jsonb_build_object('sent', r.sent, 'moved', COALESCE(cardinality(r.pids), 0));
END $fn$;

-- Tide a day this place gives at full pace. pace: what it runs at now.
CREATE OR REPLACE FUNCTION aquaterra_crew_worth(who text, pid int, pace numeric) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(
    (SELECT round(f.units * c.price / greatest(1, c.hours / 24.0), 2) FROM aquaterra_farm_fields f JOIN aquaterra_crops c ON c.key = f.crop WHERE f.plot_id = pid AND f.owner = who),
    (SELECT CASE WHEN (t.in1 IS NOT NULL AND aquaterra_ind_stock(who, t.in1) < t.in1_qty) OR (t.in2 IS NOT NULL AND aquaterra_ind_stock(who, t.in2) < t.in2_qty) THEN 0
        ELSE round(greatest(0, aquaterra_ind_per_day(w) / nullif(pace, 0)
          * (o.price - COALESCE(t.in1_qty * a.price, 0) - COALESCE(t.in2_qty * b.price, 0))), 2) END
      FROM aquaterra_works w JOIN aquaterra_works_types t ON t.key = w.kind JOIN aquaterra_crops o ON o.key = t.product
        LEFT JOIN aquaterra_crops a ON a.key = t.in1 LEFT JOIN aquaterra_crops b ON b.key = t.in2 WHERE w.plot_id = pid AND w.owner = who), 0)
$fn$;

-- Hooks into the live functions: each line must be found exactly once.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_farm(jsonb)', 'IF act IN (''crews'', ''crew'', ''crewhire'') THEN', 'IF act IN (''crews'', ''crew'', ''crewhire'', ''crewall'') THEN', '''crewall'''),
    (2, 'aquaterra_crew(jsonb)', '    ELSIF act = ''crewhire'' THEN',
      '    ELSIF act = ''crewall'' THEN' || chr(10)
      || '      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;' || chr(10)
      || '      res := aquaterra_crew_all(me, req->>''plan'');' || chr(10)
      || '    ELSIF act = ''crewhire'' THEN', 'aquaterra_crew_all('),
    (3, 'aquaterra_crew_view(text)', '''ripe'', f.ready_at <= now(),',
      '''ripe'', f.ready_at <= now(), ''readyAt'', f.ready_at, ''worth'', aquaterra_crew_worth(me, r.plot_id, r.rate),', 'aquaterra_crew_worth(')
  ) AS x(i, fn, a, b, done) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'sendall: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
