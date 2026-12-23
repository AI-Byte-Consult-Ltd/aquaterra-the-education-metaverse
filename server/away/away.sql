-- AquaTerra 1.8.0: what changed while a resident was away (approved by Alexander, 2026-12-23).
-- Safe to run again. Run after farm.sql, build.sql, projects.sql, retention.sql, ideas.sql and firstday.sql.
-- After a new run of farm.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Action away {session} on the farm webhook, called once when the world opens. It answers {ok, away}: null for a
--    resident who was here less than 12 hours ago, else what changed since then, all from the real tables.
--  * It only reads the game and keeps one row per resident: when they were here and the harvest prices they saw.
--  * Neighbours: somebody else got a plot or built on one in a district where I own land (without land: where I stand).

CREATE TABLE IF NOT EXISTS aquaterra_last_seen (
  email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  at timestamptz NOT NULL DEFAULT now(),
  prices jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE OR REPLACE FUNCTION aquaterra_away(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; seen aquaterra_last_seen; since timestamptz; now_prices jsonb; near text[]; hx numeric; hy numeric; v_homes jsonb; v_owners int; v_votes jsonb; v_prices jsonb; v_ready int;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;

  SELECT * INTO seen FROM aquaterra_last_seen WHERE email = me FOR UPDATE;
  SELECT jsonb_object_agg(key, aquaterra_farm_price(key)) INTO now_prices FROM aquaterra_crops WHERE NOT rare;
  INSERT INTO aquaterra_last_seen (email, prices) VALUES (me, COALESCE(now_prices, '{}'::jsonb))
  ON CONFLICT (email) DO UPDATE SET at = now(), prices = EXCLUDED.prices;
  -- the first time there is no row yet: the end of the last day the resident was active
  since := COALESCE(seen.at, (SELECT max(day) + 1 FROM aquaterra_active_days WHERE email = me AND day < (now() AT TIME ZONE 'UTC')::date) AT TIME ZONE 'UTC');
  IF since IS NULL OR since > now() - interval '12 hours' THEN RETURN jsonb_build_object('ok', true, 'away', NULL); END IF;
  since := greatest(since, now() - interval '30 days');

  -- my districts and the middle of my land
  SELECT array_agg(DISTINCT p.district), avg(p.ax), avg(p.ay) INTO near, hx, hy
  FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = me AND p.isle >= 0;
  IF near IS NULL THEN
    SELECT ARRAY[d.name], l.x, l.y INTO near, hx, hy FROM aquaterra_locations l JOIN aquaterra_districts d ON d.id = l.district_id WHERE l.email = me;
  END IF;

  -- one line for each new neighbour or builder, the latest news of each; the nearest first
  WITH news AS (
    SELECT o.plot_id, o.owner, 'land' AS kind, o.bought_at AS at FROM aquaterra_plot_owners o WHERE o.bought_at > since AND o.owner <> me
    UNION ALL
    SELECT b.plot_id, b.actor, CASE WHEN x.kind = 'tower' THEN 'tower' ELSE 'cottage' END, b.at
    FROM aquaterra_build_log b JOIN aquaterra_buildings x ON x.plot_id = b.plot_id AND x.kind <> 'empty'
    JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id AND o.owner = b.actor
    WHERE b.at > since AND b.action = 'build' AND b.actor <> me),
  one AS (
    SELECT DISTINCT ON (n.owner) n.*, p.district, (p.ax - hx) ^ 2 + (p.ay - hy) ^ 2 AS far
    FROM news n JOIN aquaterra_plots p ON p.id = n.plot_id
    WHERE p.district = ANY (near) AND EXISTS (SELECT 1 FROM aquaterra_players y WHERE y.email = n.owner)
    ORDER BY n.owner, (n.kind = 'land'), far, n.plot_id)
  SELECT (SELECT jsonb_agg(jsonb_build_object('plotId', t.plot_id, 'owner', aquaterra_name(t.owner), 'kind', t.kind, 'district', t.district) ORDER BY t.far, t.plot_id)
      FROM (SELECT * FROM one ORDER BY far, plot_id LIMIT 3) t), (SELECT count(*) FROM one)
    INTO v_homes, v_owners;

  -- votes of the residents that ended: ideas of players and proposals of the state (elections are not shown)
  SELECT jsonb_agg(v.j ORDER BY v.at DESC) INTO v_votes FROM (
    SELECT * FROM (
      SELECT x.closed_at AS at, jsonb_build_object('title', i.title, 'i18n', x.i18n, 'passed', COALESCE(x.passed, false), 'yes', x.yes, 'no', x.no) AS j
      FROM aquaterra_nics_idea_votes x JOIN aquaterra_nics_ideas i ON i.id = x.idea_id WHERE x.closed_at > since
      UNION ALL
      SELECT g.closed_at, jsonb_build_object('title', g.title, 'passed', g.status = 'passed',
        'yes', (g.results->-1->>'yes')::int, 'no', (g.results->-1->>'no')::int)
      FROM aquaterra_gov_proposals g WHERE g.closed_at > since AND g.kind <> 'election' AND g.status IN ('passed', 'rejected')) u
    ORDER BY at DESC LIMIT 3) v;

  -- harvest prices that moved by 5% or more; what I hold or grow comes first
  SELECT jsonb_agg(jsonb_build_object('good', q.key, 'was', q.was, 'now', q.cur) ORDER BY q.mine DESC, q.d DESC, q.key) INTO v_prices FROM (
    SELECT c.key, (seen.prices->>c.key)::numeric AS was, (now_prices->>c.key)::numeric AS cur,
      abs((now_prices->>c.key)::numeric / (seen.prices->>c.key)::numeric - 1) AS d,
      (EXISTS (SELECT 1 FROM aquaterra_farm_barn b WHERE b.email = me AND b.crop = c.key AND b.units > 0)
        OR EXISTS (SELECT 1 FROM aquaterra_farm_fields f WHERE f.owner = me AND f.crop = c.key)) AS mine
    FROM aquaterra_crops c WHERE (seen.prices->>c.key)::numeric > 0 AND c.key IN (SELECT jsonb_object_keys(now_prices))
      AND abs((now_prices->>c.key)::numeric / (seen.prices->>c.key)::numeric - 1) >= 0.05
    ORDER BY mine DESC, d DESC, c.key LIMIT 3) q;

  SELECT count(*) INTO v_ready FROM aquaterra_farm_fields WHERE owner = me AND ready_at <= now();

  RETURN jsonb_build_object('ok', true, 'away', jsonb_build_object(
    'hours', floor(extract(epoch FROM now() - since) / 3600)::int,
    'homes', COALESCE(v_homes, '[]'::jsonb), 'moreHomes', greatest(0, v_owners - COALESCE(jsonb_array_length(v_homes), 0)),
    'votes', COALESCE(v_votes, '[]'::jsonb), 'prices', COALESCE(v_prices, '[]'::jsonb), 'ready', v_ready));
END $fn$;

-- Route the action from the farm webhook; the line must be found exactly once.
DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure); a text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF position('aquaterra_away(req)' IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'away: anchor not found once'; END IF;
  EXECUTE replace(def, a, '-- What changed since the last visit: server/away/away.sql, same webhook.' || chr(10)
    || '  IF act = ''away'' THEN RETURN aquaterra_away(req); END IF;' || chr(10) || '  ' || a);
END $do$;
