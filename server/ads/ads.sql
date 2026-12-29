-- AquaTerra 1.10.0: videos for a reward (approved by Alexander, 2026-12-29). One-off migration, safe to run again.
-- Run after farm.sql, build.sql and funnel.sql. It changes no other function.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Only when the resident asks for it, only in the Android app, at most ads_daily videos a day (UTC).
--  * A video makes one field ripen sooner, or one building get ready sooner: ads_speed_pct percent of the full time,
--    at most ads_max_hours hours, once for each crop and each stage of building.
--  * Never Tide and never goods. The rules of AdMob forbid rewards that can be passed to others or turned into money
--    (support.google.com/admob/answer/7313578), and Tide and harvests can be sold in the game. Time cannot.
--  * The reward is given only after Google says that the video was watched: n8n [87 PUBLIC] AquaTerra Ads checks the
--    signature of the callback and then calls aquaterra_ads_credit(). The app itself can never grant anything.
--  * If the field was harvested or the house finished in the meantime, the speed-up is kept for the next one.
--  * Switch on: UPDATE aquaterra_ads_config SET value = '1' WHERE key = 'enabled'; the ad unit goes in key unit.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('ads_daily', 3, 0, 10, 'Videos: how many a resident can watch for a reward each day'),
  ('ads_speed_pct', 25, 0, 50, 'Videos: time a video takes off a crop or a building, % of its full time'),
  ('ads_max_hours', 6, 1, 24, 'Videos: the most hours one video takes off')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_ads_config (key text PRIMARY KEY, value text NOT NULL);
INSERT INTO aquaterra_ads_config (key, value) VALUES ('enabled', '0'), ('unit', '') ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_ads_tickets (
  id text PRIMARY KEY DEFAULT replace(gen_random_uuid()::text, '-', ''),
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('field', 'build')),
  plot_id int NOT NULL,
  -- open: video not confirmed; done: reward given; saved: confirmed, waits for a field or a building
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done', 'saved')),
  tx text UNIQUE,                -- transaction of Google, each counts once
  minutes int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  credited_at timestamptz,
  applied_at timestamptz
);
CREATE INDEX IF NOT EXISTS aquaterra_ads_tickets_email ON aquaterra_ads_tickets (email, credited_at);
CREATE INDEX IF NOT EXISTS aquaterra_ads_tickets_plot ON aquaterra_ads_tickets (plot_id, applied_at);

CREATE OR REPLACE FUNCTION aquaterra_ads_law(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_gov_params WHERE key = k), 0)::numeric $fn$;
CREATE OR REPLACE FUNCTION aquaterra_ads_unit() RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN (SELECT value FROM aquaterra_ads_config WHERE key = 'enabled') = '1'
    THEN (SELECT value FROM aquaterra_ads_config WHERE key = 'unit' AND value ~ '^ca-app-pub-[0-9]+/[0-9]+\Z') END
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_ads_left(who text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, aquaterra_ads_law('ads_daily') - (SELECT count(*) FROM aquaterra_ads_tickets
    WHERE email = who AND credited_at >= date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC'))::int
$fn$;

-- Minutes a video takes off something that takes full_hours and is ready at ready.
CREATE OR REPLACE FUNCTION aquaterra_ads_minutes(full_hours numeric, ready timestamptz) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, least(full_hours * 60 * aquaterra_ads_law('ads_speed_pct') / 100.0, aquaterra_ads_law('ads_max_hours') * 60,
    ceil(extract(epoch FROM ready - now()) / 60.0)))::int
$fn$;

-- What a video could speed up now: [{kind, plotId, minutes}].
CREATE OR REPLACE FUNCTION aquaterra_ads_targets(who text) RETURNS TABLE (kind text, plot_id int, minutes int) LANGUAGE sql STABLE AS $fn$
  SELECT x.kind, x.plot_id, x.minutes FROM (
    SELECT 'field'::text AS kind, f.plot_id, aquaterra_ads_minutes(c.hours, f.ready_at) AS minutes, f.planted_at AS since
    FROM aquaterra_farm_fields f JOIN aquaterra_crops c ON c.key = f.crop
    JOIN aquaterra_plot_owners o ON o.plot_id = f.plot_id AND o.owner = who
    WHERE f.owner = who AND f.ready_at > now()
    UNION ALL
    SELECT 'build', b.plot_id, aquaterra_ads_minutes(CASE WHEN b.kind = 'cottage' THEN aquaterra_build_param('hours_cottage')
        ELSE aquaterra_build_param('hours_' || b.level) END, b.ready_at),
      COALESCE((SELECT max(l.at) FROM aquaterra_build_log l WHERE l.plot_id = b.plot_id AND l.action IN ('build', 'upgrade')), '-infinity')
    FROM aquaterra_buildings b JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id AND o.owner = who
    WHERE b.kind <> 'empty' AND b.ready_at > now()
  ) x
  WHERE x.minutes > 0 AND NOT EXISTS (SELECT 1 FROM aquaterra_ads_tickets t
    WHERE t.plot_id = x.plot_id AND t.kind = x.kind AND t.applied_at >= x.since)
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_ads_json(who text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('enabled', aquaterra_ads_unit() IS NOT NULL, 'unit', aquaterra_ads_unit(),
    'left', aquaterra_ads_left(who), 'daily', aquaterra_ads_law('ads_daily'),
    'saved', (SELECT count(*) FROM aquaterra_ads_tickets WHERE email = who AND status = 'saved'),
    'targets', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', t.kind, 'plotId', t.plot_id, 'minutes', t.minutes) ORDER BY t.kind, t.plot_id)
      FROM aquaterra_ads_targets(who) t), '[]'::jsonb))
$fn$;

-- Gives the reward of a ticket to one field or building. False when nothing there can be sped up any more.
CREATE OR REPLACE FUNCTION aquaterra_ads_apply(tid text, who text, k text, pid int) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE m int;
BEGIN
  IF k = 'field' THEN PERFORM 1 FROM aquaterra_farm_fields WHERE plot_id = pid FOR UPDATE;
  ELSE PERFORM 1 FROM aquaterra_buildings WHERE plot_id = pid FOR UPDATE; END IF;
  SELECT t.minutes INTO m FROM aquaterra_ads_targets(who) t WHERE t.kind = k AND t.plot_id = pid;
  IF m IS NULL THEN RETURN false; END IF;
  IF k = 'field' THEN
    UPDATE aquaterra_farm_fields SET ready_at = greatest(now(), ready_at - m * interval '1 minute') WHERE plot_id = pid;
  ELSE
    -- the income starts when the building is ready
    UPDATE aquaterra_buildings SET ready_at = greatest(now(), ready_at - m * interval '1 minute'),
      income_from = greatest(now(), ready_at - m * interval '1 minute') WHERE plot_id = pid;
  END IF;
  UPDATE aquaterra_ads_tickets SET status = 'done', kind = k, plot_id = pid, minutes = m, applied_at = now() WHERE id = tid;
  RETURN true;
END $fn$;

-- Public step, from the webhook: ads | ads_offer {kind, plotId} | ads_status {ticket} | ads_use {kind, plotId}.
CREATE OR REPLACE FUNCTION aquaterra_ads(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := COALESCE(req->>'action', ''); me text := aquaterra_session_email(req->>'session'); k text := req->>'kind'; pid int; t aquaterra_ads_tickets;
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF act = 'ads' THEN RETURN jsonb_build_object('ok', true, 'status', 200, 'ads', aquaterra_ads_json(me)); END IF;
  IF act = 'ads_status' THEN
    SELECT * INTO t FROM aquaterra_ads_tickets WHERE id = req->>'ticket' AND email = me;
    IF t.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404); END IF;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'state', t.status, 'minutes', t.minutes, 'ads', aquaterra_ads_json(me));
  END IF;
  IF act NOT IN ('ads_offer', 'ads_use') THEN RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400); END IF;
  IF COALESCE(req->>'plotId', '') !~ '^[0-9]{1,9}\Z' OR COALESCE(k, '') NOT IN ('field', 'build') THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404);
  END IF;
  pid := (req->>'plotId')::int;
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_ads:' || me));
  IF NOT EXISTS (SELECT 1 FROM aquaterra_ads_targets(me) x WHERE x.kind = k AND x.plot_id = pid) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404);
  END IF;

  -- a speed-up earned earlier, without a video
  IF act = 'ads_use' THEN
    SELECT * INTO t FROM aquaterra_ads_tickets WHERE email = me AND status = 'saved' ORDER BY credited_at LIMIT 1 FOR UPDATE;
    IF t.id IS NULL OR NOT aquaterra_ads_apply(t.id, me, k, pid) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404);
    END IF;
    SELECT * INTO t FROM aquaterra_ads_tickets WHERE id = t.id;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'state', t.status, 'minutes', t.minutes, 'ads', aquaterra_ads_json(me));
  END IF;

  IF aquaterra_ads_unit() IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'closed', 'status', 409); END IF;
  IF aquaterra_ads_left(me) < 1 THEN RETURN jsonb_build_object('ok', false, 'error', 'limit', 'status', 409); END IF;
  -- one open ticket for each resident: a video that was not finished costs nothing, the ticket is used again
  SELECT * INTO t FROM aquaterra_ads_tickets WHERE email = me AND status = 'open' AND created_at > now() - interval '1 hour' ORDER BY created_at DESC LIMIT 1 FOR UPDATE;
  IF t.id IS NULL THEN
    DELETE FROM aquaterra_ads_tickets WHERE email = me AND status = 'open' AND created_at < now() - interval '1 day';
    INSERT INTO aquaterra_ads_tickets (email, kind, plot_id) VALUES (me, k, pid) RETURNING * INTO t;
  ELSE
    UPDATE aquaterra_ads_tickets SET kind = k, plot_id = pid WHERE id = t.id;
  END IF;
  RETURN jsonb_build_object('ok', true, 'status', 200, 'ticket', t.id, 'unit', aquaterra_ads_unit());
END $fn$;

-- Internal step, only from n8n and only after the signature of Google was checked. g: {tx, unit, ticket}.
CREATE OR REPLACE FUNCTION aquaterra_ads_credit(g jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE t aquaterra_ads_tickets; v_tx text := COALESCE(g->>'tx', '');
BEGIN
  IF length(v_tx) < 8 THEN RETURN jsonb_build_object('ok', false, 'error', 'tx'); END IF;
  -- Google sends the number after the slash of the ad unit
  IF split_part((SELECT value FROM aquaterra_ads_config WHERE key = 'unit'), '/', 2) IS DISTINCT FROM g->>'unit' OR COALESCE(g->>'unit', '') = '' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'unit');
  END IF;
  SELECT * INTO t FROM aquaterra_ads_tickets WHERE id = g->>'ticket';
  IF t.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'ticket'); END IF;
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_ads:' || t.email));
  IF EXISTS (SELECT 1 FROM aquaterra_ads_tickets WHERE tx = v_tx) THEN RETURN jsonb_build_object('ok', true, 'again', true); END IF;
  SELECT * INTO t FROM aquaterra_ads_tickets WHERE id = t.id FOR UPDATE;
  IF t.status <> 'open' THEN
    -- a second finished video on the same ticket, while the first answer was on its way: kept for later
    IF aquaterra_ads_left(t.email) < 1 THEN RETURN jsonb_build_object('ok', false, 'error', 'limit'); END IF;
    INSERT INTO aquaterra_ads_tickets (email, kind, plot_id, status, tx, credited_at) VALUES (t.email, t.kind, t.plot_id, 'saved', v_tx, now());
    RETURN jsonb_build_object('ok', true, 'state', 'saved');
  END IF;
  UPDATE aquaterra_ads_tickets SET status = 'saved', tx = v_tx, credited_at = now() WHERE id = t.id;
  IF aquaterra_ads_apply(t.id, t.email, t.kind, t.plot_id) THEN RETURN jsonb_build_object('ok', true, 'state', 'done'); END IF;
  RETURN jsonb_build_object('ok', true, 'state', 'saved');
END $fn$;
