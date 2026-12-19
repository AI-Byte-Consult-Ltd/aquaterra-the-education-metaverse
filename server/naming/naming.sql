-- AquaTerra "Name Auction" (2026-12-19). One-off migration, safe to run again.
-- Run after economy, governance, travel (hubs), treasury and farm.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- naming | namingbid | namingset | namingclear | naminground to aquaterra_naming().
--
-- Decision of Alexander, 2026-12-19: sell the right to name a street, a port or an island, by auction, 24 hours.
--  * Nothing that exists is renamed: addresses, plot ids and district names stay as they are. The winner gives
--    the object an honorary name ("Coral Street · Sunny's Way"), shown in the Hall of Names and on the plot card.
--  * Every round puts round_lots objects on sale for round_hours hours: streets, islands of their own and ports
--    that have never been named. When a round ends the next one starts by itself.
--  * Bids are in TIDE (bought with the usual card / USDT / CRO / Google Play / Microsoft ways). A bid is held
--    in the account naming:escrow; when someone bids higher the earlier bid comes back at once. The next bid
--    must beat the top by min_step_pct percent. A bid in the last snipe_minutes minutes moves the end that far.
--  * When the round ends the top bid goes to the State Treasury and the winner may name the object (3-28
--    letters, digits, spaces and - '). The Founder may clear an unfit name; the winner may name it again.

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_naming_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_naming_params (key, value, note) VALUES
  ('round_hours', 24, 'How long one round of the auction lasts, hours'),
  ('round_lots', 9, 'How many objects one round puts on sale'),
  ('reserve_street', 1000, 'Starting bid for a street, TIDE'),
  ('reserve_island', 2000, 'Starting bid for an island, TIDE'),
  ('reserve_port', 2500, 'Starting bid for a port, TIDE'),
  ('min_step_pct', 5, 'A new bid must beat the top bid by at least this many percent'),
  ('snipe_minutes', 10, 'A bid in the last minutes moves the end of the lot this far'),
  ('max_lead', 3, 'Most lots of one round a resident may lead at once')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_naming_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_naming_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_naming_lots (
  id bigserial PRIMARY KEY,
  round int NOT NULL,
  kind text NOT NULL CHECK (kind IN ('street', 'island', 'port')),
  ref text NOT NULL,                 -- street name | 'plot:<id>' | hub id
  label text NOT NULL,               -- what the object is called today (never changes)
  district text,
  plot_id int,                       -- a plot to show on the map
  reserve bigint NOT NULL,
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  top_bid bigint,
  top_email text,
  bids int NOT NULL DEFAULT 0,
  settled_at timestamptz,
  winner_email text,
  price bigint,
  honor_name text,
  named_at timestamptz
);
-- an object is on sale at most once at a time, and once it has a winner it is never sold again
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_naming_lots_obj ON aquaterra_naming_lots (kind, ref) WHERE settled_at IS NULL OR winner_email IS NOT NULL;
CREATE INDEX IF NOT EXISTS aquaterra_naming_lots_round ON aquaterra_naming_lots (round);

CREATE TABLE IF NOT EXISTS aquaterra_naming_bids (
  id bigserial PRIMARY KEY,
  lot_id bigint NOT NULL REFERENCES aquaterra_naming_lots (id),
  email text NOT NULL,
  amount bigint NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_naming_bids_lot ON aquaterra_naming_bids (lot_id, id DESC);

INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('naming:escrow', now()) ON CONFLICT DO NOTHING;
INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;

-- ------------------------------------------------------------------ helpers

CREATE OR REPLACE FUNCTION aquaterra_naming_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

-- The smallest bid that may be placed on a lot now.
CREATE OR REPLACE FUNCTION aquaterra_naming_min(l aquaterra_naming_lots) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN l.top_bid IS NULL THEN l.reserve
    ELSE (ceil(l.top_bid * (1 + aquaterra_naming_param('min_step_pct') / 100.0) / 10.0) * 10)::bigint END
$fn$;

-- Close the lots whose time is over, then open a new round if nothing is on sale. Called on every request.
CREATE OR REPLACE FUNCTION aquaterra_naming_tick() RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE l aquaterra_naming_lots; v_round int; v_n int; v_end timestamptz;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_naming'));
  FOR l IN SELECT * FROM aquaterra_naming_lots WHERE settled_at IS NULL AND ends_at <= now() ORDER BY id FOR UPDATE LOOP
    IF l.top_email IS NOT NULL THEN
      PERFORM aquaterra_move('naming:escrow', 'state:treasury', l.top_bid, 'naming', l.plot_id,
        format('Name Auction: naming rights to %s', l.label), l.top_email);
      UPDATE aquaterra_naming_lots SET settled_at = now(), winner_email = l.top_email, price = l.top_bid WHERE id = l.id;
    ELSE
      UPDATE aquaterra_naming_lots SET settled_at = now() WHERE id = l.id;
    END IF;
  END LOOP;
  IF EXISTS (SELECT 1 FROM aquaterra_naming_lots WHERE settled_at IS NULL) THEN RETURN; END IF;
  v_round := COALESCE((SELECT max(round) FROM aquaterra_naming_lots), 0) + 1;
  v_n := greatest(3, aquaterra_naming_param('round_lots')::int);
  v_end := now() + make_interval(hours => greatest(1, aquaterra_naming_param('round_hours')::int));
  -- a third streets, a third islands, the rest ports; objects never sold yet, the oldest ones first
  INSERT INTO aquaterra_naming_lots (round, kind, ref, label, district, plot_id, reserve, ends_at)
  SELECT v_round, 'street', s.street, s.street, s.district, s.plot_id, aquaterra_naming_param('reserve_street')::bigint, v_end
  FROM (SELECT DISTINCT ON (street) substring(address FROM '^[0-9]+ (.+)\Z') AS street, district, id AS plot_id
        FROM aquaterra_plots WHERE address ~ '^[0-9]+ ' ORDER BY street, id) s
  WHERE NOT EXISTS (SELECT 1 FROM aquaterra_naming_lots n WHERE n.kind = 'street' AND n.ref = s.street AND n.winner_email IS NOT NULL)
  ORDER BY (SELECT count(*) FROM aquaterra_naming_lots n WHERE n.kind = 'street' AND n.ref = s.street), md5(s.street || v_round)
  LIMIT v_n / 3;
  INSERT INTO aquaterra_naming_lots (round, kind, ref, label, district, plot_id, reserve, ends_at)
  SELECT v_round, 'island', 'plot:' || p.id, p.address, p.district, p.id, aquaterra_naming_param('reserve_island')::bigint, v_end
  FROM aquaterra_plots p
  WHERE p.address ~ '^Isle [0-9]+, '
    AND NOT EXISTS (SELECT 1 FROM aquaterra_naming_lots n WHERE n.kind = 'island' AND n.ref = 'plot:' || p.id AND n.winner_email IS NOT NULL)
  ORDER BY (SELECT count(*) FROM aquaterra_naming_lots n WHERE n.kind = 'island' AND n.ref = 'plot:' || p.id), md5(p.id::text || v_round)
  LIMIT v_n / 3;
  INSERT INTO aquaterra_naming_lots (round, kind, ref, label, district, plot_id, reserve, ends_at)
  SELECT v_round, 'port', h.id, h.name, (SELECT name FROM aquaterra_districts WHERE id = h.district_id),
    (SELECT p.id FROM aquaterra_plots p WHERE p.ax IS NOT NULL ORDER BY (p.ax - h.x) ^ 2 + (p.ay - h.y) ^ 2 LIMIT 1),
    aquaterra_naming_param('reserve_port')::bigint, v_end
  FROM aquaterra_travel_hubs h
  WHERE h.kind = 'port'
    AND NOT EXISTS (SELECT 1 FROM aquaterra_naming_lots n WHERE n.kind = 'port' AND n.ref = h.id AND n.winner_email IS NOT NULL)
  ORDER BY (SELECT count(*) FROM aquaterra_naming_lots n WHERE n.kind = 'port' AND n.ref = h.id), md5(h.id || v_round)
  LIMIT v_n - 2 * (v_n / 3);
END $fn$;

-- Honorary name of the object behind a plot, for the plot card: street of its address, or the island itself.
CREATE OR REPLACE FUNCTION aquaterra_naming_for_plot(pid int) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('kind', n.kind, 'label', n.label, 'name', n.honor_name, 'by', aquaterra_name(n.winner_email))
  FROM aquaterra_naming_lots n, aquaterra_plots p
  WHERE p.id = pid AND n.honor_name IS NOT NULL
    AND ((n.kind = 'island' AND n.ref = 'plot:' || p.id) OR (n.kind = 'street' AND n.ref = substring(p.address FROM '^[0-9]+ (.+)\Z')))
  LIMIT 1
$fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_naming_lot_json(l aquaterra_naming_lots, me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', l.id, 'round', l.round, 'kind', l.kind, 'label', l.label, 'district', l.district, 'plot', l.plot_id,
    'reserve', l.reserve, 'top', l.top_bid, 'leader', CASE WHEN l.top_email IS NOT NULL THEN aquaterra_name(l.top_email) END,
    'mine', me IS NOT NULL AND l.top_email = me, 'bids', l.bids, 'min', aquaterra_naming_min(l),
    'ends', floor(extract(epoch FROM l.ends_at)), 'open', l.settled_at IS NULL,
    'winner', CASE WHEN l.winner_email IS NOT NULL THEN aquaterra_name(l.winner_email) END, 'won', me IS NOT NULL AND l.winner_email = me,
    'price', l.price, 'name', l.honor_name,
    'history', COALESCE((SELECT jsonb_agg(jsonb_build_object('by', aquaterra_name(b.email), 'amount', b.amount, 'at', floor(extract(epoch FROM b.at))) ORDER BY b.id DESC)
      FROM (SELECT * FROM aquaterra_naming_bids WHERE lot_id = l.id ORDER BY id DESC LIMIT 5) b), '[]'::jsonb))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_naming_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb;
BEGIN
  res := jsonb_build_object(
    'rules', jsonb_build_object('hours', aquaterra_naming_param('round_hours'), 'step', aquaterra_naming_param('min_step_pct'),
      'snipe', aquaterra_naming_param('snipe_minutes'), 'maxLead', aquaterra_naming_param('max_lead'),
      'reserve', jsonb_build_object('street', aquaterra_naming_param('reserve_street'), 'island', aquaterra_naming_param('reserve_island'),
        'port', aquaterra_naming_param('reserve_port'))),
    'open', COALESCE((SELECT jsonb_agg(aquaterra_naming_lot_json(l, me) ORDER BY l.kind, l.id) FROM aquaterra_naming_lots l WHERE l.settled_at IS NULL), '[]'::jsonb),
    'hall', COALESCE((SELECT jsonb_agg(aquaterra_naming_lot_json(l, me) ORDER BY l.settled_at DESC)
      FROM (SELECT * FROM aquaterra_naming_lots WHERE winner_email IS NOT NULL ORDER BY settled_at DESC LIMIT 500) l), '[]'::jsonb),
    'raised', (SELECT COALESCE(sum(price), 0) FROM aquaterra_naming_lots WHERE winner_email IS NOT NULL),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'free', aquaterra_naming_free(me),
    'held', (SELECT COALESCE(sum(top_bid), 0) FROM aquaterra_naming_lots WHERE settled_at IS NULL AND top_email = me),
    'admin', COALESCE((SELECT role = 'founder' FROM aquaterra_players WHERE email = me), false),
    'toName', COALESCE((SELECT jsonb_agg(aquaterra_naming_lot_json(l, me) ORDER BY l.settled_at)
      FROM aquaterra_naming_lots l WHERE l.winner_email = me AND l.honor_name IS NULL), '[]'::jsonb)));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, id (lot id), units (TIDE), name}
CREATE OR REPLACE FUNCTION aquaterra_naming(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; l aquaterra_naming_lots; v_txt text; v_id bigint; v_units bigint; v_pay bigint; v_name text;
  res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'naming' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'id', '');
  v_id := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 12 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'units', '');
  v_units := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::bigint END;
  PERFORM aquaterra_naming_tick();
  BEGIN
    IF act = 'namingbid' THEN
      SELECT * INTO l FROM aquaterra_naming_lots WHERE id = v_id FOR UPDATE;
      IF l.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF l.settled_at IS NOT NULL OR l.ends_at <= now() THEN RAISE EXCEPTION 'closed'; END IF;
      IF v_units IS NULL OR v_units < aquaterra_naming_min(l) THEN RAISE EXCEPTION 'low'; END IF;
      IF l.top_email IS DISTINCT FROM me AND (SELECT count(*) FROM aquaterra_naming_lots WHERE settled_at IS NULL AND top_email = me) >= aquaterra_naming_param('max_lead') THEN
        RAISE EXCEPTION 'limit'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      -- raising your own bid pays only the difference
      v_pay := v_units - CASE WHEN l.top_email = me THEN l.top_bid ELSE 0 END;
      IF aquaterra_naming_free(me) < v_pay THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_move(me, 'naming:escrow', v_pay, 'naming_bid', l.plot_id, format('Name Auction: bid on %s', l.label), me);
      IF l.top_email IS NOT NULL AND l.top_email <> me THEN
        PERFORM aquaterra_move('naming:escrow', l.top_email, l.top_bid, 'naming_refund', l.plot_id, format('Name Auction: outbid on %s', l.label), l.top_email);
      END IF;
      UPDATE aquaterra_naming_lots SET top_bid = v_units, top_email = me, bids = bids + 1,
        ends_at = greatest(ends_at, now() + make_interval(mins => aquaterra_naming_param('snipe_minutes')::int))
      WHERE id = l.id;
      INSERT INTO aquaterra_naming_bids (lot_id, email, amount) VALUES (l.id, me, v_units);
      res := jsonb_build_object('bid', v_units);

    ELSIF act = 'namingset' THEN
      SELECT * INTO l FROM aquaterra_naming_lots WHERE id = v_id FOR UPDATE;
      IF l.id IS NULL OR l.winner_email IS DISTINCT FROM me THEN RAISE EXCEPTION 'not_found'; END IF;
      IF l.honor_name IS NOT NULL THEN RAISE EXCEPTION 'named'; END IF;
      v_name := regexp_replace(btrim(COALESCE(req->>'name', '')), '\s+', ' ', 'g');
      IF length(v_name) < 3 OR length(v_name) > 28 OR v_name !~ '^[A-Za-z0-9][A-Za-z0-9 ''-]*\Z' OR v_name !~ '[A-Za-z]' THEN RAISE EXCEPTION 'name'; END IF;
      IF lower(v_name) ~ '(fuck|shit|nazi|hitler|porn|sex|cunt|nigg|whore|bitch|rape|casino|http|www|\.com|nics|aquaterra|admin)' THEN RAISE EXCEPTION 'name'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_naming_lots WHERE lower(honor_name) = lower(v_name)) THEN RAISE EXCEPTION 'taken'; END IF;
      UPDATE aquaterra_naming_lots SET honor_name = v_name, named_at = now() WHERE id = l.id;
      res := jsonb_build_object('named', v_name);

    ELSIF act = 'namingclear' THEN
      IF NOT COALESCE((SELECT role = 'founder' FROM aquaterra_players WHERE email = me), false) THEN RAISE EXCEPTION 'forbidden'; END IF;
      UPDATE aquaterra_naming_lots SET honor_name = NULL, named_at = NULL WHERE id = v_id AND honor_name IS NOT NULL;
      IF NOT FOUND THEN RAISE EXCEPTION 'not_found'; END IF;
      res := jsonb_build_object('cleared', v_id);

    ELSIF act <> 'naming' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_naming_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLERRM IN ('not_found', 'closed', 'low', 'limit', 'insufficient', 'name', 'named', 'taken', 'forbidden', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_naming(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'naming route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Name Auction: server/naming/naming.sql, same webhook.\n  IF act IN (''naming'', ''namingbid'', ''namingset'', ''namingclear'') THEN RETURN aquaterra_naming(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;

-- Open the first round now.
SELECT aquaterra_naming_tick();
