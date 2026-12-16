-- AquaTerra Seasons and the Season Pass (2026-12-16). One-off migration, safe to run again.
-- Run after economy, travel, farm, sea (server/sea/sea.sql) and hunt (server/hunt/hunt.sql).
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- season | checkin | seasonclaim | seasonpass to aquaterra_season().
--
-- Item 5 of the Upland comparison (decision of Alexander, 2026-12-16: all items in order).
--  * The year runs in seasons of season_days days, one after another; the first starts at migration.
--  * Season missions count what a resident really did in the city since the season began (harvests, hauls,
--    shore walks, digs, trips, plots bought, sales to the Reserve, sets for the museum, treasures found).
--    A finished mission gives its XP once. A daily check-in gives checkin_xp.
--  * Every xp_per_level XP is a level, up to max_level. Each level has a free reward (TIDE from the Reserve,
--    income: income tax applies; a rare Find every 5 levels). The Gold Pass (pass_price TIDE to the State
--    Treasury, once a season) adds a bigger reward on each level and NICS relics on levels 10 and 20.
--  * Rewards are claimed during the season; the next season starts from zero.
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters, no dollar sign before a quote.

CREATE TABLE IF NOT EXISTS aquaterra_season_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_season_params (key, value, note) VALUES
  ('season_days', 28, 'Length of a season, days'),
  ('xp_per_level', 100, 'XP for one level'),
  ('max_level', 20, 'Levels in a season'),
  ('checkin_xp', 20, 'XP for the daily check-in'),
  ('free_tide', 10, 'Free track: TIDE on each level'),
  ('gold_tide', 25, 'Gold Pass: TIDE on each level'),
  ('pass_price', 300, 'Gold Pass price, TIDE, to the State Treasury')
ON CONFLICT (key) DO NOTHING;
DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM aquaterra_season_params WHERE key = 'first_start') THEN
    INSERT INTO aquaterra_season_params (key, value, note)
    VALUES ('first_start', extract(epoch FROM date_trunc('day', now())), 'Season 1 starts here (unix seconds, UTC midnight)');
  END IF;
END $do$;
CREATE OR REPLACE FUNCTION aquaterra_season_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_season_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_season_names (n int PRIMARY KEY, key text NOT NULL);
INSERT INTO aquaterra_season_names (n, key) VALUES
  (0, 'tides'), (1, 'embers'), (2, 'bloom'), (3, 'stars'), (4, 'harvest'), (5, 'storms'), (6, 'lanterns'), (7, 'frost')
ON CONFLICT (n) DO UPDATE SET key = EXCLUDED.key;

CREATE TABLE IF NOT EXISTS aquaterra_season_missions (
  key text PRIMARY KEY,
  target int NOT NULL,
  xp int NOT NULL,
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_season_missions (key, target, xp, sort) VALUES
  ('harvest', 10, 150, 1),
  ('haul', 12, 150, 2),
  ('comb', 7, 100, 3),
  ('dig', 12, 120, 4),
  ('travel', 8, 100, 5),
  ('plot', 2, 150, 6),
  ('reserve', 5, 100, 7),
  ('set', 1, 200, 8),
  ('treasure', 1, 250, 9)
ON CONFLICT (key) DO UPDATE SET target = EXCLUDED.target, xp = EXCLUDED.xp, sort = EXCLUDED.sort;

CREATE TABLE IF NOT EXISTS aquaterra_season_checkins (
  season int NOT NULL,
  email text NOT NULL,
  day date NOT NULL,
  PRIMARY KEY (season, email, day)
);
CREATE TABLE IF NOT EXISTS aquaterra_season_passes (
  season int NOT NULL,
  email text NOT NULL,
  price bigint NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (season, email)
);
CREATE TABLE IF NOT EXISTS aquaterra_season_claims (
  season int NOT NULL,
  email text NOT NULL,
  level int NOT NULL,
  track text NOT NULL CHECK (track IN ('free', 'gold')),
  tide bigint NOT NULL DEFAULT 0,
  find text,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (season, email, level, track)
);

-- ------------------------------------------------------------------ helpers

-- The season now: number (1, 2, ...), start and end.
CREATE OR REPLACE FUNCTION aquaterra_season_now(OUT n int, OUT starts_at timestamptz, OUT ends_at timestamptz)
LANGUAGE plpgsql STABLE AS $fn$
DECLARE v_first timestamptz := to_timestamp(aquaterra_season_param('first_start')); v_days int := greatest(1, aquaterra_season_param('season_days')::int);
BEGIN
  n := 1 + greatest(0, floor(extract(epoch FROM now() - v_first) / (v_days * 86400)))::int;
  starts_at := v_first + make_interval(days => (n - 1) * v_days);
  ends_at := starts_at + make_interval(days => v_days);
END $fn$;

-- How far a resident got with each mission since a moment.
CREATE OR REPLACE FUNCTION aquaterra_season_counts(who text, since timestamptz) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE r jsonb := '{}'::jsonb; v bigint;
BEGIN
  IF to_regclass('aquaterra_farm_log') IS NOT NULL THEN
    SELECT count(*) INTO v FROM aquaterra_farm_log WHERE email = who AND kind = 'harvest' AND at >= since; r := r || jsonb_build_object('harvest', v);
    SELECT count(*) INTO v FROM aquaterra_farm_log WHERE email = who AND kind = 'reserve' AND at >= since; r := r || jsonb_build_object('reserve', v);
  END IF;
  IF to_regclass('aquaterra_sea_log') IS NOT NULL THEN
    SELECT count(*) INTO v FROM aquaterra_sea_log WHERE email = who AND kind = 'haul' AND at >= since; r := r || jsonb_build_object('haul', v);
    SELECT count(*) INTO v FROM aquaterra_sea_log WHERE email = who AND kind = 'comb' AND at >= since; r := r || jsonb_build_object('comb', v);
    SELECT count(*) INTO v FROM aquaterra_sea_log WHERE email = who AND kind = 'set' AND at >= since; r := r || jsonb_build_object('set', v);
  END IF;
  IF to_regclass('aquaterra_hunt_digs') IS NOT NULL THEN
    SELECT count(*) INTO v FROM aquaterra_hunt_digs WHERE email = who AND at >= since; r := r || jsonb_build_object('dig', v);
    SELECT count(*) INTO v FROM aquaterra_hunts WHERE winner = who AND closed_at >= since; r := r || jsonb_build_object('treasure', v);
  END IF;
  IF to_regclass('aquaterra_trips') IS NOT NULL THEN
    SELECT count(*) INTO v FROM aquaterra_trips WHERE email = who AND at >= since; r := r || jsonb_build_object('travel', v);
  END IF;
  SELECT count(*) INTO v FROM aquaterra_ledger WHERE kind = 'plot_purchase' AND from_account = who AND at >= since; r := r || jsonb_build_object('plot', v);
  RETURN r;
END $fn$;

-- XP of a resident in a season: finished missions + check-ins.
CREATE OR REPLACE FUNCTION aquaterra_season_xp(who text, s int, since timestamptz) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE((SELECT sum(m.xp) FROM aquaterra_season_missions m, (SELECT aquaterra_season_counts(who, since) AS c) x
      WHERE COALESCE((x.c->>m.key)::int, 0) >= m.target), 0)::int
    + (SELECT count(*) FROM aquaterra_season_checkins c WHERE c.season = s AND c.email = who)::int * aquaterra_season_param('checkin_xp')::int
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_season_level(xp int) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT least(aquaterra_season_param('max_level')::int, xp / greatest(1, aquaterra_season_param('xp_per_level')::int))
$fn$;

-- What a level gives on a track: {tide, find}. find: 'rare' (a rarity 3 Find of any set) or 'relic' (NICS rarity 3-4).
CREATE OR REPLACE FUNCTION aquaterra_season_reward(lvl int, track text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN track = 'free' THEN jsonb_build_object('tide', aquaterra_season_param('free_tide'), 'find', CASE WHEN lvl % 5 = 0 THEN 'rare' END)
    ELSE jsonb_build_object('tide', aquaterra_season_param('gold_tide'), 'find', CASE WHEN lvl IN (10, 20) THEN 'relic' END) END
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_season_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_season_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE s record; v_counts jsonb; v_xp int; v_max int := aquaterra_season_param('max_level')::int;
BEGIN
  SELECT * INTO s FROM aquaterra_season_now();
  IF me IS NOT NULL THEN
    v_counts := aquaterra_season_counts(me, s.starts_at);
    v_xp := aquaterra_season_xp(me, s.n, s.starts_at);
  END IF;
  RETURN jsonb_build_object(
    'season', jsonb_build_object('n', s.n, 'key', (SELECT key FROM aquaterra_season_names WHERE n = (s.n - 1) % 8),
      'startsAt', s.starts_at, 'endsAt', s.ends_at),
    'rules', jsonb_build_object('xpPerLevel', aquaterra_season_param('xp_per_level'), 'maxLevel', v_max,
      'checkinXp', aquaterra_season_param('checkin_xp'), 'passPrice', aquaterra_season_param('pass_price')),
    'missions', COALESCE((SELECT jsonb_agg(jsonb_build_object('key', key, 'target', target, 'xp', xp) ORDER BY sort) FROM aquaterra_season_missions), '[]'::jsonb),
    'levels', (SELECT jsonb_agg(jsonb_build_object('level', l, 'free', aquaterra_season_reward(l, 'free'), 'gold', aquaterra_season_reward(l, 'gold')) ORDER BY l)
      FROM generate_series(1, v_max) l),
    'leaders', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(x.email), 'xp', x.xp, 'gold', x.gold) ORDER BY x.xp DESC, x.email)
      FROM (SELECT p.email, aquaterra_season_xp(p.email, s.n, s.starts_at) AS xp,
              EXISTS (SELECT 1 FROM aquaterra_season_passes g WHERE g.season = s.n AND g.email = p.email) AS gold
            FROM (SELECT DISTINCT email FROM aquaterra_season_checkins WHERE season = s.n
                  UNION SELECT email FROM aquaterra_season_passes WHERE season = s.n) p
            ORDER BY 2 DESC LIMIT 10) x), '[]'::jsonb),
    'me', CASE WHEN me IS NULL THEN NULL ELSE jsonb_build_object(
      'xp', v_xp, 'level', aquaterra_season_level(v_xp), 'counts', v_counts,
      'gold', EXISTS (SELECT 1 FROM aquaterra_season_passes WHERE season = s.n AND email = me),
      'checkedIn', EXISTS (SELECT 1 FROM aquaterra_season_checkins WHERE season = s.n AND email = me AND day = (now() AT TIME ZONE 'UTC')::date),
      'checkins', (SELECT count(*) FROM aquaterra_season_checkins WHERE season = s.n AND email = me),
      'claimed', COALESCE((SELECT jsonb_agg(jsonb_build_array(level, track)) FROM aquaterra_season_claims WHERE season = s.n AND email = me), '[]'::jsonb),
      'free', aquaterra_season_free(me)
    ) END
  );
END $fn$;

-- ------------------------------------------------------------------ API

CREATE OR REPLACE FUNCTION aquaterra_season(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; s record; v_xp int; v_lvl int; v_price bigint; v_tide bigint := 0; v_n int := 0; v_find text; v_finds text[] := '{}';
  r record; v_rw jsonb; v_gold boolean; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'season' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  SELECT * INTO s FROM aquaterra_season_now();
  BEGIN
    IF act = 'checkin' THEN
      INSERT INTO aquaterra_season_checkins (season, email, day) VALUES (s.n, me, (now() AT TIME ZONE 'UTC')::date)
      ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN RAISE EXCEPTION 'done'; END IF;
      res := jsonb_build_object('checkin', aquaterra_season_param('checkin_xp'));

    ELSIF act = 'seasonpass' THEN
      IF EXISTS (SELECT 1 FROM aquaterra_season_passes WHERE season = s.n AND email = me) THEN RAISE EXCEPTION 'owned'; END IF;
      v_price := aquaterra_season_param('pass_price')::bigint;
      IF aquaterra_season_free(me) < v_price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_price, 'season_pass', NULL, 'Gold Pass, season ' || s.n, me);
      INSERT INTO aquaterra_season_passes (season, email, price) VALUES (s.n, me, v_price);
      res := jsonb_build_object('pass', true);

    ELSIF act = 'seasonclaim' THEN
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      v_xp := aquaterra_season_xp(me, s.n, s.starts_at);
      v_lvl := aquaterra_season_level(v_xp);
      v_gold := EXISTS (SELECT 1 FROM aquaterra_season_passes WHERE season = s.n AND email = me);
      FOR r IN
        SELECT l, t FROM generate_series(1, v_lvl) l CROSS JOIN unnest(ARRAY['free', 'gold']) t
        WHERE (t = 'free' OR v_gold)
          AND NOT EXISTS (SELECT 1 FROM aquaterra_season_claims c WHERE c.season = s.n AND c.email = me AND c.level = l AND c.track = t)
        ORDER BY l, t
      LOOP
        v_rw := aquaterra_season_reward(r.l, r.t);
        v_find := NULL;
        IF v_rw->>'find' IS NOT NULL AND to_regclass('aquaterra_sea_finds') IS NOT NULL THEN
          SELECT key INTO v_find FROM aquaterra_sea_finds
          WHERE CASE WHEN v_rw->>'find' = 'relic' THEN set_key = 'nics' AND rarity >= 3 ELSE rarity = 3 END
          ORDER BY random() LIMIT 1;
          IF v_find IS NOT NULL THEN PERFORM aquaterra_sea_give(me, v_find); v_finds := v_finds || v_find; END IF;
        END IF;
        INSERT INTO aquaterra_season_claims (season, email, level, track, tide, find)
        VALUES (s.n, me, r.l, r.t, (v_rw->>'tide')::bigint, v_find);
        v_tide := v_tide + (v_rw->>'tide')::bigint;
        v_n := v_n + 1;
      END LOOP;
      IF v_n = 0 THEN RAISE EXCEPTION 'nothing'; END IF;
      IF v_tide > 0 THEN
        PERFORM aquaterra_move('treasury', me, v_tide, 'income', NULL, 'Season ' || s.n || ' rewards', me);
      END IF;
      res := jsonb_build_object('claimed', jsonb_build_object('rewards', v_n, 'tide', v_tide, 'finds', to_jsonb(v_finds)));

    ELSIF act <> 'season' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_season_view(me);
  EXCEPTION WHEN raise_exception OR unique_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'busy'
      WHEN SQLERRM IN ('done', 'owned', 'insufficient', 'nothing', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_season(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'season route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Seasons and the Season Pass: server/season/season.sql, same webhook.\n  IF act IN (''season'', ''checkin'', ''seasonclaim'', ''seasonpass'') THEN RETURN aquaterra_season(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
