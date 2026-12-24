-- AquaTerra World: islands that residents raise from the sea (2026-12-24).
-- One-off migration (run once, never per request). Safe to run again.
-- Run after build.sql, piers.sql, industry.sql, farm.sql and growth.sql, travel.sql with boats and water, agency.sql, limits.sql.
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters, no apostrophes in comments.
--
-- Rules (server-authoritative; the site only shows and asks):
--  * The owner of an open-water plot raises land on it tile by tile, from one tile on. Each tile is
--    beach, meadow, forest, hill, mountain or peak: the higher, the dearer (aquaterra_island_kinds). A tile
--    already raised is raised further for the difference.
--  * The coast is ragged: land fills at most island_fill_pct of the plot and is never a filled rectangle.
--    Four tiles around every natural coast stay water (build-sites.json lists where land may rise).
--  * It takes a permit of the Council of First Light for the plot (one for good), the Ocean Age, and one
--    work at a time per resident. Mountains and peaks need four touching plots with land of one owner.
--  * TIDE and goods are given in parts and wait in escrow: nothing is lost if some are short. The goods come
--    from the storehouse of the owner only: the state sells none and there is no finishing early.
--    When all is there the TIDE goes to the State Treasury and the work starts.
--  * Finished land is a plot of its own (an island lot, ids from 20000 on) with an address in the registry:
--    house, farm, company, sale and tax work on it as on any land. The water around it stays a water plot.
--  * The owner may part one or more tiles of a lot into a new lot and sell it at the agency.

CREATE TABLE IF NOT EXISTS aquaterra_island_params (key text PRIMARY KEY, value bigint NOT NULL, note text);
INSERT INTO aquaterra_island_params (key, value, note) VALUES
  ('island_fill_pct', 70, 'Most of a water plot that may become land, percent'),
  ('island_vote_hours', 72, 'Hours the Council has to vote on a permit'),
  ('island_group', 4, 'Touching plots with land a mountain or peak needs'),
  ('island_scale', 40, 'Tiles that take the full days of their kind; fewer take less, never under a day')
ON CONFLICT (key) DO NOTHING;

-- What a tile of each kind takes in all, from open water. value: what the registry says a tile is worth.
CREATE TABLE IF NOT EXISTS aquaterra_island_kinds (
  kind text PRIMARY KEY,
  sort int NOT NULL,
  height int NOT NULL,
  tide bigint NOT NULL,
  goods jsonb NOT NULL,
  days int NOT NULL,
  value bigint NOT NULL
);
INSERT INTO aquaterra_island_kinds (kind, sort, height, tide, goods, days, value) VALUES
  ('beach', 1, 1, 500, '{"stone": 40, "sand": 40}', 3, 60),
  ('meadow', 2, 2, 1500, '{"stone": 60, "sand": 75, "concrete": 15, "steel": 5}', 8, 60),
  ('forest', 3, 2, 1800, '{"stone": 60, "sand": 75, "concrete": 15, "steel": 5, "wood": 30}', 8, 60),
  ('hill', 4, 3, 3000, '{"stone": 110, "sand": 75, "concrete": 30, "steel": 10}', 15, 80),
  ('mountain', 5, 4, 6000, '{"stone": 210, "sand": 75, "concrete": 55, "steel": 22}', 29, 100),
  ('peak', 6, 5, 9000, '{"stone": 320, "sand": 75, "concrete": 80, "steel": 35}', 36, 120)
ON CONFLICT (kind) DO NOTHING;

-- Water plots where land may not rise everywhere: bit y * 8 + x of the 8 by 8 square of the plot (build-sites.json).
CREATE TABLE IF NOT EXISTS aquaterra_island_water (plot_id int PRIMARY KEY, mask bit(64) NOT NULL);

CREATE TABLE IF NOT EXISTS aquaterra_island_lots (
  plot_id int PRIMARY KEY REFERENCES aquaterra_plots (id),
  parent int NOT NULL REFERENCES aquaterra_plots (id),
  seq int NOT NULL,
  name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (parent, seq)
);

CREATE TABLE IF NOT EXISTS aquaterra_island_cells (
  x int NOT NULL,
  y int NOT NULL,
  parent int NOT NULL,
  lot int NOT NULL REFERENCES aquaterra_island_lots (plot_id),
  kind text NOT NULL REFERENCES aquaterra_island_kinds (kind),
  PRIMARY KEY (x, y)
);
CREATE INDEX IF NOT EXISTS aquaterra_island_cells_lot ON aquaterra_island_cells (lot);
CREATE INDEX IF NOT EXISTS aquaterra_island_cells_parent ON aquaterra_island_cells (parent);

CREATE TABLE IF NOT EXISTS aquaterra_island_works (
  id bigserial PRIMARY KEY,
  parent int NOT NULL REFERENCES aquaterra_plots (id),
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  cells jsonb NOT NULL,                     -- [[x, y, kind], ...]
  need jsonb NOT NULL,                      -- {good: units}, TIDE under tide
  given jsonb NOT NULL DEFAULT '{}'::jsonb,
  days int NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'building', 'done', 'cancelled')),
  ready_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_island_works_one ON aquaterra_island_works (email) WHERE status IN ('open', 'building');
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_island_works_plot ON aquaterra_island_works (parent) WHERE status IN ('open', 'building');

CREATE TABLE IF NOT EXISTS aquaterra_island_permits (
  id bigserial PRIMARY KEY,
  plot_id int NOT NULL REFERENCES aquaterra_plots (id),
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'granted', 'refused')),
  opened_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz NOT NULL,
  decided_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_island_permits_one ON aquaterra_island_permits (plot_id) WHERE status IN ('open', 'granted');
CREATE TABLE IF NOT EXISTS aquaterra_island_votes (
  permit_id bigint NOT NULL REFERENCES aquaterra_island_permits (id) ON DELETE CASCADE,
  voter text NOT NULL,
  yes boolean NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (permit_id, voter)
);

INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('island:escrow', now()) ON CONFLICT DO NOTHING;

-- What companies can dig on an island: only what was brought there. Rock from hills, ore from mountains.
INSERT INTO aquaterra_geology (biome, resource, factor) VALUES
  ('island', 'wood', 0.7), ('island', 'clay', 0.8), ('island', 'sand', 1.2),
  ('island hills', 'wood', 0.7), ('island hills', 'clay', 0.8), ('island hills', 'sand', 1.0), ('island hills', 'stone', 1.2),
  ('island mountains', 'stone', 1.6), ('island mountains', 'iron', 1.2), ('island mountains', 'gold', 1.0)
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_island_param(k text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT value FROM aquaterra_island_params WHERE key = k $fn$;

-- The ground of an island lot for the industry: hills or mountains count once they are a third of it.
CREATE OR REPLACE FUNCTION aquaterra_island_biome(pid int) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN count(*) = 0 THEN NULL
    WHEN count(*) FILTER (WHERE k.height >= 4) * 3 >= count(*) THEN 'island mountains'
    WHEN count(*) FILTER (WHERE k.height >= 3) * 3 >= count(*) THEN 'island hills'
    ELSE 'island' END
  FROM aquaterra_island_cells c JOIN aquaterra_island_kinds k ON k.kind = c.kind WHERE c.lot = pid
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_ind_biome(pid int) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN pid BETWEEN 20000 AND 999999 THEN aquaterra_island_biome(pid)
    ELSE (SELECT d.biome FROM aquaterra_plots p JOIN aquaterra_districts d ON d.name = p.district WHERE p.id = pid ORDER BY d.id LIMIT 1) END
$fn$;

-- Tiles, worth, main tile and building site of a lot after its land changed. The main tile, where a house
-- stands and boats arrive, never moves once chosen unless its tile left the lot.
CREATE OR REPLACE FUNCTION aquaterra_island_lot_refresh(l int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE n int; worth bigint; mx numeric; my numeric; a record; p aquaterra_plots; who text;
BEGIN
  SELECT count(*), sum(k.value), avg(c.x), avg(c.y) INTO n, worth, mx, my
  FROM aquaterra_island_cells c JOIN aquaterra_island_kinds k ON k.kind = c.kind WHERE c.lot = l;
  SELECT * INTO p FROM aquaterra_plots WHERE id = l;
  SELECT c.x, c.y INTO a FROM aquaterra_island_cells c WHERE c.lot = l AND c.x = p.ax AND c.y = p.ay;
  IF a.x IS NULL THEN
    SELECT c.x, c.y INTO a FROM aquaterra_island_cells c JOIN aquaterra_island_kinds k ON k.kind = c.kind WHERE c.lot = l
    ORDER BY k.height >= 4, (c.x - mx) ^ 2 + (c.y - my) ^ 2, c.x, c.y LIMIT 1;
  END IF;
  -- what the land has earned so far is paid at its old worth first
  SELECT owner INTO who FROM aquaterra_plot_owners WHERE plot_id = l;
  IF who IS NOT NULL THEN
    BEGIN PERFORM aquaterra_agency_settle_plot(l, who); EXCEPTION WHEN raise_exception THEN NULL; END;
  END IF;
  -- an owner keeps what they paid, and what the land gained is added
  UPDATE aquaterra_plot_owners SET price_paid = greatest(1, price_paid + worth - p.price) WHERE plot_id = l;
  -- every lot is a piece of land of its own: a boat goes to it
  UPDATE aquaterra_plots SET tiles = n, price = worth, ax = a.x, ay = a.y, isle = 100000000 + l WHERE id = l;
  INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter, coastal, waters)
  VALUES (l, COALESCE((SELECT k.height < 4 FROM aquaterra_island_cells c JOIN aquaterra_island_kinds k ON k.kind = c.kind WHERE c.x = a.x AND c.y = a.y), false),
    false, false, 'none', false, '{}')
  ON CONFLICT (plot_id) DO UPDATE SET buildable = EXCLUDED.buildable, synced_at = now();
END $fn$;

-- A new empty lot next to the water plot it rose from.
CREATE OR REPLACE FUNCTION aquaterra_island_lot_new(w int, who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE l int; s int; addr text;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_island_lot'));
  SELECT COALESCE(max(plot_id), 19999) + 1 INTO l FROM aquaterra_island_lots;
  SELECT COALESCE(max(seq), 0) + 1 INTO s FROM aquaterra_island_lots WHERE parent = w;
  SELECT 'Island Lot ' || s || ', ' || substr(address, length('Water Plot ') + 1) INTO addr FROM aquaterra_plots WHERE id = w;
  INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES (l, addr, 'Open water', 1, 1);
  INSERT INTO aquaterra_island_lots (plot_id, parent, seq) VALUES (l, w, s);
  INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (l, who, 1);
  RETURN l;
END $fn$;

-- Works whose time is up become land. Called by the hourly sync and before anything about islands is told or changed.
CREATE OR REPLACE FUNCTION aquaterra_island_finish() RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE w record; c record; who text; l int; v_new int; done int := 0; touched int[];
BEGIN
  IF NOT EXISTS (SELECT 1 FROM aquaterra_island_works WHERE status = 'building' AND ready_at <= now()) THEN RETURN 0; END IF;
  FOR w IN SELECT * FROM aquaterra_island_works WHERE status = 'building' AND ready_at <= now() ORDER BY id FOR UPDATE SKIP LOCKED LOOP
    -- the land belongs to whoever owns the water now; if nobody does, to the resident who built it
    who := COALESCE((SELECT owner FROM aquaterra_plot_owners WHERE plot_id = w.parent), w.email);
    l := NULL; v_new := 0; touched := '{}';
    FOR c IN SELECT (e->>0)::int AS x, (e->>1)::int AS y, e->>2 AS kind FROM jsonb_array_elements(w.cells) e LOOP
      UPDATE aquaterra_island_cells SET kind = c.kind WHERE x = c.x AND y = c.y;
      IF FOUND THEN
        touched := touched || (SELECT lot FROM aquaterra_island_cells WHERE x = c.x AND y = c.y);
        CONTINUE;
      END IF;
      IF l IS NULL THEN
        SELECT i.plot_id INTO l FROM aquaterra_island_lots i JOIN aquaterra_plot_owners o ON o.plot_id = i.plot_id
        WHERE i.parent = w.parent AND o.owner = who ORDER BY i.plot_id LIMIT 1;
        IF l IS NULL THEN l := aquaterra_island_lot_new(w.parent, who); END IF;
        touched := touched || l;
      END IF;
      INSERT INTO aquaterra_island_cells (x, y, parent, lot, kind) VALUES (c.x, c.y, w.parent, l, c.kind);
      v_new := v_new + 1;
    END LOOP;
    PERFORM aquaterra_island_lot_refresh(t) FROM (SELECT DISTINCT unnest(touched) AS t) q;
    UPDATE aquaterra_plots SET tiles = greatest(1, tiles - v_new) WHERE id = w.parent;
    UPDATE aquaterra_island_works SET status = 'done' WHERE id = w.id;
    done := done + 1;
  END LOOP;
  RETURN done;
END $fn$;

-- Close a permit vote: at once when most seats agree, else after its time by most of the votes cast.
CREATE OR REPLACE FUNCTION aquaterra_island_decide() RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE p record; seats int; y int; n int;
BEGIN
  FOR p IN SELECT * FROM aquaterra_island_permits WHERE status = 'open' ORDER BY id FOR UPDATE SKIP LOCKED LOOP
    SELECT count(*) INTO seats FROM aquaterra_gov_council_voters() v WHERE v.voter <> p.email;
    SELECT count(*) FILTER (WHERE yes), count(*) FILTER (WHERE NOT yes) INTO y, n FROM aquaterra_island_votes WHERE permit_id = p.id;
    IF y * 2 > seats OR (p.ends_at <= now() AND y > n) THEN
      UPDATE aquaterra_island_permits SET status = 'granted', decided_at = now() WHERE id = p.id;
    ELSIF n * 2 >= seats AND seats > 0 AND n > 0 OR p.ends_at <= now() THEN
      UPDATE aquaterra_island_permits SET status = 'refused', decided_at = now() WHERE id = p.id;
    END IF;
  END LOOP;
END $fn$;

-- build-sites.json, key land: [water plot, 16 hex digits] where land may not rise on every tile. Hourly.
CREATE OR REPLACE FUNCTION aquaterra_island_sync(j jsonb) RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
  IF jsonb_typeof(j->'land') = 'array' AND jsonb_array_length(j->'land') > 100 THEN
    INSERT INTO aquaterra_island_water (plot_id, mask)
    SELECT (e->>0)::int, ('x' || lpad(e->>1, 16, '0'))::bit(64) FROM jsonb_array_elements(j->'land') e
    ON CONFLICT (plot_id) DO UPDATE SET mask = EXCLUDED.mask WHERE aquaterra_island_water.mask <> EXCLUDED.mask;
    DELETE FROM aquaterra_island_water w WHERE NOT EXISTS (SELECT 1 FROM jsonb_array_elements(j->'land') e WHERE (e->>0)::int = w.plot_id);
  END IF;
  PERFORM aquaterra_island_finish();
  PERFORM aquaterra_island_decide();
END $fn$;

-- The hourly sync of the building sites also brings the islands up to date.
DO $do$
DECLARE src text;
BEGIN
  src := pg_get_functiondef('aquaterra_build_sync(jsonb)'::regprocedure);
  IF position('aquaterra_island_sync' IN src) = 0 THEN
    IF position('  RETURN jsonb_build_object(''ok'', true, ''changed''' IN src) = 0 THEN RAISE EXCEPTION 'aquaterra_build_sync changed: add aquaterra_island_sync(j) by hand'; END IF;
    EXECUTE replace(src, '  RETURN jsonb_build_object(''ok'', true, ''changed''', E'  PERFORM aquaterra_island_sync(j);\n  RETURN jsonb_build_object(''ok'', true, ''changed''');
  END IF;
END $do$;

-- How many touching plots with land of this resident there are around a water plot, itself counted.
CREATE OR REPLACE FUNCTION aquaterra_island_group(w int, who text) RETURNS int LANGUAGE sql STABLE AS $fn$
  WITH RECURSIVE mine AS (
    SELECT DISTINCT i.parent AS id FROM aquaterra_island_lots i JOIN aquaterra_plot_owners o ON o.plot_id = i.plot_id WHERE o.owner = who
  ), g AS (
    SELECT id FROM mine WHERE id = w
    UNION
    SELECT m.id FROM g JOIN aquaterra_farm_near f ON f.plot_id = g.id JOIN mine m ON m.id = f.near
  ) SELECT count(*)::int FROM g
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_island_free(who text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who)) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_island_work_public(w aquaterra_island_works) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('plotId', w.parent, 'cells', w.cells, 'status', w.status, 'readyAt', w.ready_at,
    'pct', floor(100.0 * COALESCE((w.given->>'tide')::numeric, 0) / greatest(1, (w.need->>'tide')::numeric)))
$fn$;

-- The island API (reached through the build webhook, actions starting with "island").
-- islands: every lot and work, for the map; island_me: my works, permits and store, for a councillor the open votes;
-- island_permit {plotId}; island_vote {plotId, yes}; island_plan {plotId, cells}: what it would take;
-- island_start {plotId, cells}; island_give {plotId, good, qty}: no good gives all I have; island_cancel {plotId};
-- island_split {plotId, cells}: a lot out of a lot; island_name {plotId, name}.
CREATE OR REPLACE FUNCTION aquaterra_island(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; my_role text; seat boolean := false; res jsonb := '{}'::jsonb; pid int; par int; v_plot aquaterra_plots; pr aquaterra_island_permits;
  w aquaterra_island_works; c record; k aquaterra_island_kinds; o aquaterra_island_kinds; mask bit(64); bit_no int;
  need jsonb; n_new int := 0; n_all int := 0; high boolean := false; day_sum bigint := 0; v_days int; v_total int;
  box int; good text; g record; have bigint; take bigint; ask bigint; l int; v_name text; v_paid bigint; v_txt text; full_ boolean;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT p.email, p.role INTO me, my_role
    FROM aquaterra_sessions s JOIN aquaterra_players p ON p.email = s.email
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'islands' AND me IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401);
  END IF;
  PERFORM aquaterra_island_finish();
  PERFORM aquaterra_island_decide();

  BEGIN
    IF act = 'islands' THEN
      res := jsonb_build_object(
        'lots', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', i.plot_id, 'parent', i.parent, 'address', p.address, 'name', i.name, 'x', p.ax, 'y', p.ay,
            'cells', (SELECT jsonb_agg(jsonb_build_array(c2.x, c2.y, c2.kind) ORDER BY c2.y, c2.x) FROM aquaterra_island_cells c2 WHERE c2.lot = i.plot_id)) ORDER BY i.plot_id)
          FROM aquaterra_island_lots i JOIN aquaterra_plots p ON p.id = i.plot_id), '[]'::jsonb),
        'works', COALESCE((SELECT jsonb_agg(aquaterra_island_work_public(w2) ORDER BY w2.id) FROM aquaterra_island_works w2 WHERE w2.status IN ('open', 'building')), '[]'::jsonb),
        'rules', jsonb_build_object('params', (SELECT jsonb_object_agg(key, value) FROM aquaterra_island_params),
          'kinds', (SELECT jsonb_agg(jsonb_build_object('kind', kind, 'height', height, 'tide', tide, 'goods', goods, 'days', days, 'value', value) ORDER BY sort) FROM aquaterra_island_kinds)));

    ELSIF act = 'island_me' THEN
      seat := EXISTS (SELECT 1 FROM aquaterra_gov_council_voters() v WHERE v.voter = me);
      SELECT * INTO w FROM aquaterra_island_works WHERE email = me AND status IN ('open', 'building');
      res := jsonb_build_object(
        'work', CASE WHEN w.id IS NULL THEN NULL ELSE aquaterra_island_work_public(w) || jsonb_build_object('need', w.need, 'given', w.given, 'days', w.days) END,
        'permits', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', q.plot_id, 'status', q.status, 'endsAt', q.ends_at) ORDER BY q.id)
          FROM aquaterra_island_permits q WHERE q.id IN (SELECT max(id) FROM aquaterra_island_permits GROUP BY plot_id)
            AND (q.email = me OR EXISTS (SELECT 1 FROM aquaterra_plot_owners x WHERE x.plot_id = q.plot_id AND x.owner = me))), '[]'::jsonb),
        'era', aquaterra_tech_done_in('founding', 3),
        'free', aquaterra_island_free(me),
        'store', COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0
          AND b.crop IN (SELECT jsonb_object_keys(goods) FROM aquaterra_island_kinds)), '{}'::jsonb),
        'council', seat,
        'votes', CASE WHEN seat THEN COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', q.plot_id, 'address', p.address, 'who', aquaterra_name(q.email), 'endsAt', q.ends_at,
            'yes', (SELECT count(*) FROM aquaterra_island_votes v WHERE v.permit_id = q.id AND v.yes),
            'no', (SELECT count(*) FROM aquaterra_island_votes v WHERE v.permit_id = q.id AND NOT v.yes),
            'mine', (SELECT v.yes FROM aquaterra_island_votes v WHERE v.permit_id = q.id AND v.voter = me),
            'own', q.email = me) ORDER BY q.id)
          FROM aquaterra_island_permits q JOIN aquaterra_plots p ON p.id = q.plot_id WHERE q.status = 'open'), '[]'::jsonb) ELSE '[]'::jsonb END);

    ELSIF act = 'island_vote' THEN
      IF NOT EXISTS (SELECT 1 FROM aquaterra_gov_council_voters() v WHERE v.voter = me) THEN RAISE EXCEPTION 'forbidden'; END IF;
      SELECT * INTO pr FROM aquaterra_island_permits WHERE plot_id = (req->>'plotId')::int AND status = 'open' FOR UPDATE;
      IF pr.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF pr.email = me THEN RAISE EXCEPTION 'own_permit'; END IF;
      IF jsonb_typeof(req->'yes') IS DISTINCT FROM 'boolean' THEN RAISE EXCEPTION 'param'; END IF;
      INSERT INTO aquaterra_island_votes (permit_id, voter, yes) VALUES (pr.id, me, (req->>'yes')::boolean)
      ON CONFLICT (permit_id, voter) DO UPDATE SET yes = EXCLUDED.yes, at = now();
      PERFORM aquaterra_island_decide();
      res := jsonb_build_object('status', (SELECT status FROM aquaterra_island_permits WHERE id = pr.id));

    ELSIF act IN ('island_permit', 'island_plan', 'island_start', 'island_give', 'island_cancel', 'island_split', 'island_name') THEN
      pid := (req->>'plotId')::int;
      SELECT * INTO v_plot FROM aquaterra_plots WHERE id = pid;
      IF v_plot.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF act NOT IN ('island_give', 'island_cancel') AND NOT (act = 'island_name' AND my_role = 'founder') THEN
        PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me FOR UPDATE;
        IF NOT FOUND THEN RAISE EXCEPTION 'not_owner'; END IF;
      END IF;
      par := COALESCE((SELECT parent FROM aquaterra_island_lots WHERE plot_id = pid), pid);

      IF act = 'island_permit' THEN
        IF v_plot.address NOT LIKE 'Water Plot %' THEN RAISE EXCEPTION 'place'; END IF;
        IF NOT aquaterra_tech_done_in('founding', 3) THEN RAISE EXCEPTION 'era'; END IF;
        IF COALESCE((SELECT m.mask = repeat('0', 64)::bit(64) FROM aquaterra_island_water m WHERE m.plot_id = pid), false) THEN RAISE EXCEPTION 'place'; END IF;
        IF EXISTS (SELECT 1 FROM aquaterra_island_permits WHERE plot_id = pid AND status IN ('open', 'granted')) THEN RAISE EXCEPTION 'permit_open'; END IF;
        INSERT INTO aquaterra_island_permits (plot_id, email, ends_at)
        VALUES (pid, me, now() + aquaterra_island_param('island_vote_hours') * interval '1 hour') RETURNING * INTO pr;
        -- the AI seat follows one public rule: a permit asked for by these rules gets its yes
        IF EXISTS (SELECT 1 FROM aquaterra_gov_council_voters() v WHERE v.voter = 'nics-ai') THEN
          INSERT INTO aquaterra_island_votes (permit_id, voter, yes) VALUES (pr.id, 'nics-ai', true);
        END IF;
        PERFORM aquaterra_island_decide();
        res := jsonb_build_object('status', (SELECT status FROM aquaterra_island_permits WHERE id = pr.id), 'endsAt', pr.ends_at);

      ELSIF act IN ('island_plan', 'island_start') THEN
        IF jsonb_typeof(req->'cells') IS DISTINCT FROM 'array' OR jsonb_array_length(req->'cells') NOT BETWEEN 1 AND 64 THEN RAISE EXCEPTION 'cells'; END IF;
        IF par = pid AND v_plot.address NOT LIKE 'Water Plot %' THEN RAISE EXCEPTION 'place'; END IF;
        IF act = 'island_start' THEN
          IF NOT EXISTS (SELECT 1 FROM aquaterra_island_permits WHERE plot_id = par AND status = 'granted') THEN RAISE EXCEPTION 'permit'; END IF;
          IF EXISTS (SELECT 1 FROM aquaterra_island_works WHERE status IN ('open', 'building') AND (email = me OR parent = par)) THEN RAISE EXCEPTION 'busy'; END IF;
        END IF;
        IF (SELECT count(DISTINCT (e->>0, e->>1)) FROM jsonb_array_elements(req->'cells') e) <> jsonb_array_length(req->'cells') THEN RAISE EXCEPTION 'cells'; END IF;
        SELECT m.mask INTO mask FROM aquaterra_island_water m WHERE m.plot_id = par;
        need := '{"tide": 0}'::jsonb;
        FOR c IN SELECT (e->>0)::int AS x, (e->>1)::int AS y, e->>2 AS kind FROM jsonb_array_elements(req->'cells') e LOOP
          SELECT * INTO k FROM aquaterra_island_kinds WHERE kind = c.kind;
          IF k.kind IS NULL OR c.x IS NULL OR c.y IS NULL THEN RAISE EXCEPTION 'cells'; END IF;
          high := high OR k.height >= 4;
          SELECT q.* INTO o FROM aquaterra_island_cells z JOIN aquaterra_island_kinds q ON q.kind = z.kind WHERE z.x = c.x AND z.y = c.y;
          IF o.kind IS NOT NULL THEN
            -- raising what stands: only my own land, only upwards
            SELECT z.lot INTO l FROM aquaterra_island_cells z WHERE z.x = c.x AND z.y = c.y AND z.parent = par;
            IF l IS NULL OR (par <> pid AND l <> pid) OR NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = l AND owner = me) THEN RAISE EXCEPTION 'cells'; END IF;
            IF k.sort <= o.sort THEN RAISE EXCEPTION 'lower'; END IF;
            v_txt := aquaterra_island_lot_block(l);
            IF v_txt IS NOT NULL THEN RAISE EXCEPTION '%', v_txt; END IF;
          ELSE
            IF par <> pid THEN RAISE EXCEPTION 'cells'; END IF;
            IF floor(c.x / 8.0) <> floor(v_plot.ax / 8.0) OR floor(c.y / 8.0) <> floor(v_plot.ay / 8.0) THEN RAISE EXCEPTION 'cells'; END IF;
            bit_no := ((c.y % 8 + 8) % 8) * 8 + (c.x % 8 + 8) % 8;
            IF mask IS NOT NULL AND get_bit(mask, bit_no) = 0 THEN RAISE EXCEPTION 'cells'; END IF;
            n_new := n_new + 1;
          END IF;
          need := jsonb_set(need, '{tide}', to_jsonb((need->>'tide')::bigint + k.tide - COALESCE(o.tide, 0)));
          FOR g IN SELECT key, value::bigint - COALESCE((o.goods->>key)::bigint, 0) AS q FROM jsonb_each_text(k.goods) LOOP
            IF g.q > 0 THEN need := jsonb_set(need, ARRAY[g.key], to_jsonb(COALESCE((need->>g.key)::bigint, 0) + g.q)); END IF;
          END LOOP;
          day_sum := day_sum + k.days - COALESCE(o.days, 0);
        END LOOP;
        SELECT count(*) INTO n_all FROM aquaterra_island_cells WHERE parent = par;
        IF n_new > 0 THEN
          v_total := v_plot.tiles + n_all;
          IF (n_all + n_new) * 100 > v_total * aquaterra_island_param('island_fill_pct') THEN RAISE EXCEPTION 'too_big'; END IF;
          IF n_all + n_new >= 4 THEN
            SELECT (max(x) - min(x) + 1) * (max(y) - min(y) + 1) INTO box FROM (
              SELECT x, y FROM aquaterra_island_cells WHERE parent = par
              UNION SELECT (e->>0)::int, (e->>1)::int FROM jsonb_array_elements(req->'cells') e) q;
            IF (n_all + n_new) * 10 > box * 9 THEN RAISE EXCEPTION 'shape'; END IF;
          END IF;
        END IF;
        IF high AND aquaterra_island_group(par, me) < aquaterra_island_param('island_group') THEN RAISE EXCEPTION 'group'; END IF;
        v_days := greatest(1, ceil(day_sum / aquaterra_island_param('island_scale')::numeric))::int;
        res := jsonb_build_object('need', need, 'days', v_days);
        IF act = 'island_start' THEN
          INSERT INTO aquaterra_island_works (parent, email, cells, need, days) VALUES (par, me, req->'cells', need, v_days) RETURNING * INTO w;
          res := res || jsonb_build_object('work', aquaterra_island_work_public(w));
        END IF;

      ELSIF act IN ('island_give', 'island_cancel') THEN
        SELECT * INTO w FROM aquaterra_island_works WHERE parent = par AND email = me AND status IN ('open', 'building') FOR UPDATE;
        IF w.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
        IF w.status <> 'open' THEN RAISE EXCEPTION 'building'; END IF;
        IF act = 'island_cancel' THEN
          FOR g IN SELECT key, value::bigint AS q FROM jsonb_each_text(w.given) WHERE value::bigint > 0 LOOP
            IF g.key = 'tide' THEN PERFORM aquaterra_build_pay('island:escrow', me, g.q, 'island_back', par, 'Island work called off, ' || v_plot.address, me);
            ELSE PERFORM aquaterra_farm_put(me, g.key, g.q); END IF;
          END LOOP;
          UPDATE aquaterra_island_works SET status = 'cancelled', given = '{}'::jsonb WHERE id = w.id;
          res := jsonb_build_object('back', w.given);
        ELSE
          -- the water was sold while the work was open: it can only be called off
          IF NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me) THEN RAISE EXCEPTION 'not_owner'; END IF;
          good := NULLIF(req->>'good', '');
          ask := (req->>'qty')::bigint;
          IF good IS NOT NULL AND NOT (w.need ? good) OR ask < 1 THEN RAISE EXCEPTION 'param'; END IF;
          have := 0;
          FOR g IN SELECT key, value::bigint - COALESCE((w.given->>key)::bigint, 0) AS q FROM jsonb_each_text(w.need) WHERE good IS NULL OR key = good ORDER BY key LOOP
            take := least(g.q, COALESCE(ask, g.q));
            IF take <= 0 THEN CONTINUE; END IF;
            IF g.key = 'tide' THEN
              take := least(take, aquaterra_island_free(me));
              IF take <= 0 THEN CONTINUE; END IF;
              PERFORM aquaterra_build_pay(me, 'island:escrow', take, 'island', par, 'Raising an island, ' || v_plot.address, me);
            ELSE
              take := least(take, COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = me AND crop = g.key FOR UPDATE), 0));
              IF take <= 0 THEN CONTINUE; END IF;
              UPDATE aquaterra_farm_barn SET units = units - take WHERE email = me AND crop = g.key;
            END IF;
            w.given := jsonb_set(w.given, ARRAY[g.key], to_jsonb(COALESCE((w.given->>g.key)::bigint, 0) + take));
            have := have + take;
          END LOOP;
          IF have = 0 THEN RAISE EXCEPTION 'nothing_to_give'; END IF;
          SELECT bool_and(COALESCE((w.given->>key)::bigint, 0) >= value::bigint) INTO full_ FROM jsonb_each_text(w.need);
          IF full_ THEN
            PERFORM aquaterra_build_pay('island:escrow', 'state:treasury', (w.need->>'tide')::bigint, 'island', par, 'Island work, ' || v_plot.address, me);
            w.status := 'building'; w.ready_at := now() + w.days * interval '1 day';
            INSERT INTO aquaterra_build_log (plot_id, actor, action, kind, level, cost, fee) VALUES (par, me, act, 'island', 0, (w.need->>'tide')::bigint, 0);
          END IF;
          UPDATE aquaterra_island_works SET given = w.given, status = w.status, ready_at = w.ready_at WHERE id = w.id;
          res := jsonb_build_object('work', aquaterra_island_work_public(w) || jsonb_build_object('need', w.need, 'given', w.given, 'days', w.days));
        END IF;

      ELSIF act = 'island_split' THEN
        IF par = pid THEN RAISE EXCEPTION 'place'; END IF;
        v_txt := aquaterra_island_lot_block(pid);
        IF v_txt IS NOT NULL THEN RAISE EXCEPTION '%', v_txt; END IF;
        IF jsonb_typeof(req->'cells') IS DISTINCT FROM 'array' OR jsonb_array_length(req->'cells') NOT BETWEEN 1 AND 64 THEN RAISE EXCEPTION 'cells'; END IF;
        IF (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = me) >= aquaterra_limit_for(me, 'max_plots_per_citizen', aquaterra_param('max_plots_per_citizen')) THEN RAISE EXCEPTION 'limit'; END IF;
        SELECT count(*) INTO n_new FROM (SELECT DISTINCT z.x, z.y FROM aquaterra_island_cells z JOIN jsonb_array_elements(req->'cells') e
          ON z.x = (e->>0)::int AND z.y = (e->>1)::int WHERE z.lot = pid) q;
        IF n_new <> jsonb_array_length(req->'cells') THEN RAISE EXCEPTION 'cells'; END IF;
        IF n_new >= v_plot.tiles THEN RAISE EXCEPTION 'all_cells'; END IF;
        PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = pid FOR UPDATE;
        l := aquaterra_island_lot_new(par, me);
        UPDATE aquaterra_island_cells z SET lot = l FROM jsonb_array_elements(req->'cells') e WHERE z.x = (e->>0)::int AND z.y = (e->>1)::int;
        UPDATE aquaterra_island_lots SET name = (SELECT name FROM aquaterra_island_lots WHERE plot_id = pid) WHERE plot_id = l;
        PERFORM aquaterra_island_lot_refresh(pid);
        PERFORM aquaterra_island_lot_refresh(l);
        res := jsonb_build_object('lot', l, 'address', (SELECT address FROM aquaterra_plots WHERE id = l));

      ELSE -- island_name
        IF par = pid THEN RAISE EXCEPTION 'place'; END IF;
        v_name := btrim(regexp_replace(COALESCE(req->>'name', ''), '\s+', ' ', 'g'));
        IF v_name <> '' THEN
          IF length(v_name) NOT BETWEEN 3 AND 28 OR v_name ~ '[^A-Za-z0-9 ''-]' OR v_name !~ '[A-Za-z]' THEN RAISE EXCEPTION 'name'; END IF;
          IF my_role IS DISTINCT FROM 'founder' AND lower(v_name) ~ '(fuck|shit|nazi|hitler|porn|sex|cunt|nigg|whore|bitch|rape|casino|http|www|\.com|nics|aquaterra|admin)' THEN RAISE EXCEPTION 'name'; END IF;
          IF EXISTS (SELECT 1 FROM aquaterra_island_lots WHERE lower(name) = lower(v_name) AND parent <> par) THEN RAISE EXCEPTION 'name_taken'; END IF;
        END IF;
        UPDATE aquaterra_island_lots SET name = NULLIF(v_name, '') WHERE plot_id = pid;
        res := jsonb_build_object('name', NULLIF(v_name, ''));
      END IF;
    ELSE
      RAISE EXCEPTION 'action';
    END IF;
  EXCEPTION
    WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM,
        'status', CASE SQLERRM WHEN 'forbidden' THEN 403 WHEN 'not_owner' THEN 403 WHEN 'busy' THEN 409 WHEN 'not_found' THEN 404 ELSE 400 END);
    WHEN unique_violation THEN
      RETURN jsonb_build_object('ok', false, 'error', 'busy', 'status', 409);
    WHEN invalid_text_representation OR numeric_value_out_of_range THEN
      RETURN jsonb_build_object('ok', false, 'error', 'param', 'status', 400);
  END;

  RETURN jsonb_build_object('ok', true, 'status', 200) || res;
END $fn$;

-- Why the land of a lot cannot be changed or parted now, or NULL: what stands or grows on it, or a sale.
CREATE OR REPLACE FUNCTION aquaterra_island_lot_block(l int) RETURNS text LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF EXISTS (SELECT 1 FROM aquaterra_buildings WHERE plot_id = l AND kind <> 'empty') THEN RETURN 'occupied'; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_works WHERE plot_id = l) THEN RETURN 'occupied'; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_farm_fields WHERE plot_id = l) THEN RETURN 'occupied'; END IF;
  IF aquaterra_agency_plot_block(l) IS NOT NULL THEN RETURN 'listed'; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_agency_listings WHERE kind = 'plot' AND ref = l::text AND status = 'open') THEN RETURN 'listed'; END IF;
  RETURN NULL;
END $fn$;
