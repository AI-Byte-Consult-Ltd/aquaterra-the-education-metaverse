-- AquaTerra "NICS Treasure Hunt" (2026-12-16). One-off migration, safe to run again.
-- Run after economy, governance, travel, build, farm and sea (server/sea/sea.sql: the prize Find).
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- hunt | huntticket | dig to aquaterra_hunt().
--
-- Second item of the Upland comparison (decision of Alexander, 2026-12-16: all items in order).
--  * NICS hides one treasure on a land plot of one district. The hunt lasts hunt_hours or until found.
--  * A resident buys a ticket (ticket_price TIDE, free TIDE only) and gets digs_per_ticket digs, at most
--    max_tickets a hunt. Ticket money goes to the prize pool (wallet hunt:pool).
--  * A dig is made on a plot of the hunt's district while the resident stands in that district (travel there
--    first). It answers how close the treasure is (hot / warm / cool / cold) and the compass direction to it.
--  * The first resident to dig the treasure plot wins the pool plus base_prize from the Reserve (income: income
--    tax applies) and a rare NICS Find for the Museum of the Sea. If nobody finds it in time, the plot is shown
--    and the pool waits for the next hunt. A new hunt starts pause_minutes after the last one ends.
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters, no dollar sign before a quote.

CREATE TABLE IF NOT EXISTS aquaterra_hunt_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_hunt_params (key, value, note) VALUES
  ('ticket_price', 10, 'TIDE for one ticket, to the prize pool'),
  ('digs_per_ticket', 6, 'Digs a ticket gives'),
  ('max_tickets', 3, 'Most tickets one resident may buy in a hunt'),
  ('base_prize', 100, 'TIDE the Reserve adds to the pool for the finder'),
  ('hunt_hours', 24, 'How long a hunt lasts'),
  ('pause_minutes', 30, 'Pause between two hunts'),
  ('min_plots', 20, 'A district needs this many land plots to hide a treasure'),
  ('hot', 6, 'Tiles: closer than this is hot'),
  ('warm', 15, 'Tiles: closer than this is warm'),
  ('cool', 35, 'Tiles: closer than this is cool, farther is cold')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_hunt_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_hunt_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_hunts (
  id bigserial PRIMARY KEY,
  district_id int NOT NULL,
  plot_id int NOT NULL,              -- the secret: never shown while the hunt is open
  started_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  pool bigint NOT NULL DEFAULT 0,    -- TIDE in hunt:pool for this hunt (carry of the last hunt + tickets)
  closed_at timestamptz,
  winner text,
  prize bigint,
  find text
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_hunts_one_open ON aquaterra_hunts ((true)) WHERE closed_at IS NULL;

CREATE TABLE IF NOT EXISTS aquaterra_hunt_tickets (
  hunt_id bigint NOT NULL REFERENCES aquaterra_hunts (id),
  email text NOT NULL,
  tickets int NOT NULL DEFAULT 0,
  digs_used int NOT NULL DEFAULT 0,
  PRIMARY KEY (hunt_id, email)
);

CREATE TABLE IF NOT EXISTS aquaterra_hunt_digs (
  hunt_id bigint NOT NULL REFERENCES aquaterra_hunts (id),
  email text NOT NULL,
  plot_id int NOT NULL,
  heat text NOT NULL,                -- found | hot | warm | cool | cold
  dir text NOT NULL,                 -- n ne e se s sw w nw ('' when found)
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (hunt_id, email, plot_id)
);

-- ------------------------------------------------------------------ helpers

-- Land plots of a district that a treasure may lie on (with a map position).
CREATE OR REPLACE FUNCTION aquaterra_hunt_plots(d int) RETURNS TABLE (id int, ax int, ay int) LANGUAGE sql STABLE AS $fn$
  SELECT p.id, p.ax, p.ay FROM aquaterra_plots p JOIN aquaterra_districts dd ON dd.name = p.district
  WHERE dd.id = d AND p.ax IS NOT NULL AND p.ay IS NOT NULL AND p.address NOT LIKE 'Water Plot %'
$fn$;

-- The hunt now: closes an expired one (pool waits for the next) and starts a new one after the pause.
CREATE OR REPLACE FUNCTION aquaterra_hunt_current() RETURNS aquaterra_hunts LANGUAGE plpgsql AS $fn$
DECLARE h aquaterra_hunts; v_d int; v_p int; v_carry bigint := 0;
BEGIN
  SELECT * INTO h FROM aquaterra_hunts WHERE closed_at IS NULL FOR UPDATE;
  IF h.id IS NOT NULL AND h.ends_at > now() THEN RETURN h; END IF;
  IF h.id IS NOT NULL THEN
    UPDATE aquaterra_hunts SET closed_at = h.ends_at WHERE id = h.id RETURNING * INTO h;
  ELSE
    SELECT * INTO h FROM aquaterra_hunts ORDER BY id DESC LIMIT 1;
  END IF;
  IF h.id IS NOT NULL AND h.closed_at + make_interval(mins => aquaterra_hunt_param('pause_minutes')::int) > now() THEN
    RETURN h;
  END IF;
  IF h.id IS NOT NULL AND h.winner IS NULL THEN v_carry := h.pool; END IF;
  -- a district with enough land plots, not the last one
  SELECT d.id INTO v_d FROM aquaterra_districts d
  WHERE d.merged_into IS NULL AND d.id IS DISTINCT FROM h.district_id
    AND (SELECT count(*) FROM aquaterra_hunt_plots(d.id)) >= aquaterra_hunt_param('min_plots')
  ORDER BY random() LIMIT 1;
  IF v_d IS NULL THEN RETURN h; END IF;
  SELECT id INTO v_p FROM aquaterra_hunt_plots(v_d) ORDER BY random() LIMIT 1;
  INSERT INTO aquaterra_hunts (district_id, plot_id, ends_at, pool)
  VALUES (v_d, v_p, now() + make_interval(hours => aquaterra_hunt_param('hunt_hours')::int), v_carry)
  RETURNING * INTO h;
  RETURN h;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_hunt_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_hunt_view(me text, h aquaterra_hunts) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE t aquaterra_hunt_tickets; v_here int; v_open boolean := h.id IS NOT NULL AND h.closed_at IS NULL;
BEGIN
  IF me IS NOT NULL AND h.id IS NOT NULL THEN
    SELECT * INTO t FROM aquaterra_hunt_tickets WHERE hunt_id = h.id AND email = me;
    SELECT district_id INTO v_here FROM aquaterra_locations WHERE email = me;
  END IF;
  RETURN jsonb_build_object(
    'rules', jsonb_build_object('ticket', aquaterra_hunt_param('ticket_price'), 'digs', aquaterra_hunt_param('digs_per_ticket'),
      'maxTickets', aquaterra_hunt_param('max_tickets'), 'base', aquaterra_hunt_param('base_prize'), 'hours', aquaterra_hunt_param('hunt_hours')),
    'hunt', CASE WHEN h.id IS NULL THEN NULL ELSE jsonb_build_object(
      'id', h.id, 'open', v_open, 'districtId', h.district_id,
      'district', (SELECT name FROM aquaterra_districts WHERE id = h.district_id),
      'startedAt', h.started_at, 'endsAt', h.ends_at, 'closedAt', h.closed_at,
      'nextAt', CASE WHEN v_open THEN NULL ELSE h.closed_at + make_interval(mins => aquaterra_hunt_param('pause_minutes')::int) END,
      'pool', h.pool, 'prize', CASE WHEN v_open THEN h.pool + aquaterra_hunt_param('base_prize') ELSE h.prize END,
      'hunters', (SELECT count(*) FROM aquaterra_hunt_tickets WHERE hunt_id = h.id),
      'digs', (SELECT count(*) FROM aquaterra_hunt_digs WHERE hunt_id = h.id),
      'treasure', CASE WHEN v_open THEN NULL ELSE h.plot_id END,
      'winner', CASE WHEN h.winner IS NULL THEN NULL ELSE aquaterra_name(h.winner) END,
      'find', h.find,
      'plots', COALESCE((SELECT jsonb_agg(jsonb_build_array(p.id, p.ax, p.ay) ORDER BY p.id) FROM aquaterra_hunt_plots(h.district_id) p), '[]'::jsonb),
      'dug', COALESCE((SELECT jsonb_agg(DISTINCT g.plot_id) FROM aquaterra_hunt_digs g WHERE g.hunt_id = h.id), '[]'::jsonb)
    ) END,
    'me', CASE WHEN me IS NULL THEN NULL ELSE jsonb_build_object(
      'tickets', COALESCE(t.tickets, 0),
      'digsLeft', COALESCE(t.tickets, 0) * aquaterra_hunt_param('digs_per_ticket')::int - COALESCE(t.digs_used, 0),
      'here', v_here IS NOT DISTINCT FROM h.district_id AND h.id IS NOT NULL,
      'districtId', v_here,
      'district', (SELECT name FROM aquaterra_districts WHERE id = v_here),
      'free', aquaterra_hunt_free(me),
      'digs', COALESCE((SELECT jsonb_agg(jsonb_build_object('plot', g.plot_id, 'heat', g.heat, 'dir', g.dir) ORDER BY g.at)
        FROM aquaterra_hunt_digs g WHERE g.hunt_id = h.id AND g.email = me), '[]'::jsonb),
      'wins', (SELECT count(*) FROM aquaterra_hunts WHERE winner = me)
    ) END,
    'winners', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(w.winner), 'district',
        (SELECT name FROM aquaterra_districts WHERE id = w.district_id), 'prize', w.prize, 'find', w.find, 'at', w.closed_at) ORDER BY w.id DESC)
      FROM (SELECT * FROM aquaterra_hunts WHERE winner IS NOT NULL ORDER BY id DESC LIMIT 10) w), '[]'::jsonb)
  );
END $fn$;

-- ------------------------------------------------------------------ API

CREATE OR REPLACE FUNCTION aquaterra_hunt(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; h aquaterra_hunts; t aquaterra_hunt_tickets; v_price bigint; v_plot int; v_heat text; v_dir text;
  v_tx int; v_ty int; v_px int; v_py int; v_dist numeric; v_ang numeric; v_base bigint; v_find text;
  res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'hunt' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    h := aquaterra_hunt_current();
    IF act = 'huntticket' THEN
      IF h.id IS NULL OR h.closed_at IS NOT NULL THEN RAISE EXCEPTION 'closed'; END IF;
      SELECT * INTO t FROM aquaterra_hunt_tickets WHERE hunt_id = h.id AND email = me FOR UPDATE;
      IF COALESCE(t.tickets, 0) >= aquaterra_hunt_param('max_tickets') THEN RAISE EXCEPTION 'limit'; END IF;
      v_price := aquaterra_hunt_param('ticket_price')::bigint;
      IF aquaterra_hunt_free(me) < v_price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('hunt:pool', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'hunt:pool', v_price, 'hunt_ticket', NULL, 'Treasure hunt ticket #' || h.id, me);
      INSERT INTO aquaterra_hunt_tickets (hunt_id, email, tickets) VALUES (h.id, me, 1)
      ON CONFLICT (hunt_id, email) DO UPDATE SET tickets = aquaterra_hunt_tickets.tickets + 1;
      UPDATE aquaterra_hunts SET pool = pool + v_price WHERE id = h.id RETURNING * INTO h;
      res := jsonb_build_object('ticket', true);

    ELSIF act = 'dig' THEN
      IF h.id IS NULL OR h.closed_at IS NOT NULL THEN RAISE EXCEPTION 'closed'; END IF;
      v_plot := (req->>'plotId')::int;
      SELECT p.ax, p.ay INTO v_px, v_py FROM aquaterra_hunt_plots(h.district_id) p WHERE p.id = v_plot;
      IF v_px IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_locations WHERE email = me AND district_id = h.district_id) THEN RAISE EXCEPTION 'away'; END IF;
      SELECT * INTO t FROM aquaterra_hunt_tickets WHERE hunt_id = h.id AND email = me FOR UPDATE;
      IF COALESCE(t.tickets, 0) * aquaterra_hunt_param('digs_per_ticket') - COALESCE(t.digs_used, 0) < 1 THEN RAISE EXCEPTION 'no_digs'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_hunt_digs WHERE hunt_id = h.id AND email = me AND plot_id = v_plot) THEN RAISE EXCEPTION 'dug'; END IF;
      SELECT ax, ay INTO v_tx, v_ty FROM aquaterra_plots WHERE id = h.plot_id;
      v_dist := sqrt(power(v_tx - v_px, 2) + power(v_ty - v_py, 2));
      IF v_plot = h.plot_id THEN
        v_heat := 'found'; v_dir := '';
      ELSE
        v_heat := CASE WHEN v_dist < aquaterra_hunt_param('hot') THEN 'hot' WHEN v_dist < aquaterra_hunt_param('warm') THEN 'warm'
          WHEN v_dist < aquaterra_hunt_param('cool') THEN 'cool' ELSE 'cold' END;
        -- map y grows to the south: north is -y
        v_ang := degrees(atan2((v_tx - v_px)::numeric, (v_py - v_ty)::numeric));
        IF v_ang < 0 THEN v_ang := v_ang + 360; END IF;
        v_dir := (ARRAY['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'])[1 + (floor((v_ang + 22.5) / 45)::int % 8)];
      END IF;
      UPDATE aquaterra_hunt_tickets SET digs_used = digs_used + 1 WHERE hunt_id = h.id AND email = me;
      INSERT INTO aquaterra_hunt_digs (hunt_id, email, plot_id, heat, dir) VALUES (h.id, me, v_plot, v_heat, v_dir);
      IF v_heat = 'found' THEN
        v_base := aquaterra_hunt_param('base_prize')::bigint;
        IF h.pool > 0 THEN
          PERFORM aquaterra_move('hunt:pool', me, h.pool, 'hunt_prize', v_plot, 'Treasure of NICS #' || h.id, me);
        END IF;
        BEGIN
          IF v_base > 0 THEN PERFORM aquaterra_move('treasury', me, v_base, 'income', v_plot, 'Treasure of NICS #' || h.id, me); END IF;
        EXCEPTION WHEN raise_exception THEN v_base := 0;  -- an empty Reserve pays only the pool
        END;
        IF to_regclass('aquaterra_sea_finds') IS NOT NULL THEN
          SELECT key INTO v_find FROM aquaterra_sea_finds WHERE set_key = 'nics' AND rarity >= 3 ORDER BY random() LIMIT 1;
          IF v_find IS NOT NULL THEN PERFORM aquaterra_sea_give(me, v_find); END IF;
        END IF;
        UPDATE aquaterra_hunts SET closed_at = now(), winner = me, prize = h.pool + v_base, find = v_find
        WHERE id = h.id RETURNING * INTO h;
      END IF;
      res := jsonb_build_object('dig', jsonb_build_object('plot', v_plot, 'heat', v_heat, 'dir', v_dir,
        'prize', CASE WHEN v_heat = 'found' THEN h.prize END, 'find', v_find));

    ELSIF act <> 'hunt' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_hunt_view(me, h);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'busy'
      WHEN SQLERRM IN ('closed', 'limit', 'insufficient', 'not_found', 'away', 'no_digs', 'dug', 'treasury_empty', 'action')
        THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_hunt(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'hunt route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- NICS Treasure Hunt: server/hunt/hunt.sql, same webhook.\n  IF act IN (''hunt'', ''huntticket'', ''dig'') THEN RETURN aquaterra_hunt(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
