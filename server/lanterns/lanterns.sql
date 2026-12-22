-- Lantern Piers (Goldgrass Plains 1.7.5, every coastal district 1.7.6): every home of the district with a resident in it keeps one
-- lantern burning on the pier, in the order people moved in. The owner picks the colour of its ribbon.
-- One-off migration, safe to run again. Needs build.sql and the economy tables.
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters.
--
-- Same webhook as building (n8n "[68 PUBLIC] AquaTerra Build"): actions lantern_* go to aquaterra_lanterns().
-- Nothing here moves Tide: a lantern and its ribbon are free.

CREATE TABLE IF NOT EXISTS aquaterra_lantern_ribbons (
  plot_id int PRIMARY KEY REFERENCES aquaterra_plots (id),
  -- a ribbon belongs to the resident who chose it: a new owner starts with a plain one
  owner text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  colour text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Since when a plot is a home with a resident in it, or NULL: the owner has a finished building there,
-- or the cottage that stood on the map from the start and was never replaced.
CREATE OR REPLACE FUNCTION aquaterra_lantern_since(pid int) RETURNS timestamptz LANGUAGE sql STABLE AS $fn$
  SELECT CASE
    WHEN b.plot_id IS NULL THEN CASE WHEN s.starter = 'cottage' THEN o.bought_at END
    WHEN b.kind = 'cottage' AND b.ready_at <= now() THEN greatest(o.bought_at, b.ready_at)
    WHEN b.kind = 'tower' AND (b.level > 1 OR (b.level = 1 AND b.ready_at <= now())) THEN o.bought_at
  END
  FROM aquaterra_plot_owners o
  LEFT JOIN aquaterra_buildings b ON b.plot_id = o.plot_id
  LEFT JOIN aquaterra_build_sites s ON s.plot_id = o.plot_id
  WHERE o.plot_id = pid
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_lanterns(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; pid int; v_owner text;
BEGIN
  IF act = 'lantern_ribbon' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
    IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
    pid := (req->>'plotId')::int;
    SELECT owner INTO v_owner FROM aquaterra_plot_owners WHERE plot_id = pid;
    IF v_owner IS DISTINCT FROM me THEN RETURN jsonb_build_object('ok', false, 'error', 'not_owner', 'status', 403); END IF;
    IF aquaterra_lantern_since(pid) IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'no_home', 'status', 400); END IF;
    IF NOT COALESCE(req->>'key', '') = ANY (ARRAY['coral', 'amber', 'lime', 'teal', 'sky', 'violet', 'rose', 'pearl']) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'colour', 'status', 400);
    END IF;
    INSERT INTO aquaterra_lantern_ribbons (plot_id, owner, colour) VALUES (pid, me, req->>'key')
    ON CONFLICT (plot_id) DO UPDATE SET owner = EXCLUDED.owner, colour = EXCLUDED.colour, updated_at = now();
  ELSIF act <> 'lantern_list' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400);
  END IF;

  RETURN jsonb_build_object('ok', true, 'status', 200, 'now', floor(extract(epoch FROM now()))::bigint,
    -- every lit home of the world, oldest first (1.7.6 and later); 'pier' stays for 1.7.5
    'homes', COALESCE((SELECT jsonb_agg(jsonb_build_array(q.id, q.colour, floor(extract(epoch FROM q.since))::bigint) ORDER BY q.since, q.id) FROM (
      SELECT o.plot_id AS id, aquaterra_lantern_since(o.plot_id) AS since,
        (SELECT r.colour FROM aquaterra_lantern_ribbons r WHERE r.plot_id = o.plot_id AND r.owner = o.owner) AS colour
      FROM aquaterra_plot_owners o) q WHERE q.since IS NOT NULL), '[]'::jsonb),
    'pier', COALESCE((SELECT jsonb_agg(jsonb_build_array(q.id, q.colour, floor(extract(epoch FROM q.since))::bigint) ORDER BY q.since, q.id) FROM (
      SELECT p.id, aquaterra_lantern_since(p.id) AS since,
        (SELECT r.colour FROM aquaterra_lantern_ribbons r WHERE r.plot_id = p.id AND r.owner = o.owner) AS colour
      FROM aquaterra_plots p JOIN aquaterra_plot_owners o ON o.plot_id = p.id
      WHERE p.district = 'Goldgrass Plains') q WHERE q.since IS NOT NULL), '[]'::jsonb),
    'ribbons', COALESCE((SELECT jsonb_agg(jsonb_build_array(r.plot_id, r.colour) ORDER BY r.plot_id)
      FROM aquaterra_lantern_ribbons r JOIN aquaterra_plot_owners o ON o.plot_id = r.plot_id AND o.owner = r.owner), '[]'::jsonb));
END $fn$;
