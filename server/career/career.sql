-- AquaTerra careers (2026-12-12). One-off migration, safe to run again.
-- Run after economy, governance, travel, treasury, build, piers, farm, industry, city, quests, projects, tech and craft.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- career | venture | cipher to aquaterra_career().
--
-- Every resident climbs ten ranks, from Settler to Lightkeeper, by Renown. Renown is counted from real deeds already
-- kept in the world (homes built and raised, harvests, crafting, NICS quests, city orders, gifts to projects and to
-- research, trips, companies, piers, plots, the best day streak, venture upgrades and the Daily Cipher). It is not
-- bought and nothing is tapped. The best Renown ever reached is kept, so a rank is never lost when a plot is sold.
-- A rank opens perks: the highest venture level, and extra automatic lines in the Workshop.
-- Ventures: a company (server/industry) can be upgraded from level 0 to 10 for TIDE (to the State Treasury) and goods
-- (used up). Each level makes the company produce venture_boost_pct more of its real product: no TIDE is printed.
-- Daily Cipher: each UTC day NICS AI picks three kinds of company; residents guess them once a day for Renown.

CREATE TABLE IF NOT EXISTS aquaterra_career_ranks (
  rank int PRIMARY KEY CHECK (rank >= 1),
  key text NOT NULL UNIQUE,
  renown bigint NOT NULL,          -- Renown needed
  venture_max int NOT NULL,        -- highest venture level allowed
  lines_bonus int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_career_ranks (rank, key, renown, venture_max, lines_bonus) VALUES
  (1, 'settler', 0, 1, 0),
  (2, 'apprentice', 300, 2, 0),
  (3, 'builder', 900, 3, 0),
  (4, 'artisan', 2000, 4, 0),
  (5, 'engineer', 4000, 5, 1),
  (6, 'architect', 7500, 6, 1),
  (7, 'steward', 13000, 7, 2),
  (8, 'patron', 21000, 8, 2),
  (9, 'visionary', 33000, 9, 3),
  (10, 'lightkeeper', 50000, 10, 3)
ON CONFLICT (rank) DO NOTHING;
-- More ranks may be added at the end later. Never lower the Renown of ranks that exist.

CREATE TABLE IF NOT EXISTS aquaterra_career_params (
  key text PRIMARY KEY,
  value numeric NOT NULL,
  note text
);
INSERT INTO aquaterra_career_params (key, value, note) VALUES
  ('venture_boost_pct', 15, 'Extra output of a company per venture level, percent'),
  ('venture_cost_mult', 2, 'TIDE price of a venture level: company cost x target level x this'),
  ('cipher_hit', 50, 'Renown per company guessed in the Daily Cipher'),
  ('cipher_all', 150, 'Extra Renown for guessing all three')
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_career_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT value FROM aquaterra_career_params WHERE key = k $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_career_ventures (
  plot_id int PRIMARY KEY REFERENCES aquaterra_plots (id),
  email text NOT NULL,               -- the level counts only while this resident runs the company
  level int NOT NULL DEFAULT 0 CHECK (level BETWEEN 0 AND 10),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS aquaterra_career_upgrades (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  plot_id int NOT NULL,
  kind text NOT NULL,
  level int NOT NULL,
  tide bigint NOT NULL,
  goods jsonb NOT NULL DEFAULT '{}'::jsonb,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_career_upgrades_email ON aquaterra_career_upgrades (email);
CREATE TABLE IF NOT EXISTS aquaterra_career_cipher (
  email text NOT NULL,
  day date NOT NULL,
  picks text[] NOT NULL,
  hits int NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, day)
);
CREATE TABLE IF NOT EXISTS aquaterra_career_best (
  email text PRIMARY KEY,
  renown bigint NOT NULL DEFAULT 0,
  rank int NOT NULL DEFAULT 1,
  at timestamptz NOT NULL DEFAULT now()
);

-- Output factor of a company for the industry (aquaterra_ind_boost in server/industry/industry.sql).
CREATE OR REPLACE FUNCTION aquaterra_career_boost(pid int, who text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT 1 + COALESCE((SELECT level FROM aquaterra_career_ventures WHERE plot_id = pid AND email = who), 0)
    * aquaterra_career_param('venture_boost_pct') / 100.0
$fn$;

-- Renown from deeds, part by part.
CREATE OR REPLACE FUNCTION aquaterra_career_parts(who text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'build', (SELECT COALESCE(sum(CASE action WHEN 'build' THEN 100 WHEN 'upgrade' THEN 150 ELSE 0 END), 0) FROM aquaterra_build_log WHERE actor = who),
    'farm', (SELECT count(*) * 15 FROM aquaterra_farm_log WHERE email = who AND kind = 'harvest'),
    'craft', (SELECT count(*) * 10 FROM aquaterra_craft_log WHERE email = who AND plot_id IS NULL),
    'quests', (SELECT count(*) * 40 FROM aquaterra_quest_claims WHERE player = who),
    'city', (SELECT COALESCE(sum(tide), 0) / 5 FROM aquaterra_city_deliveries WHERE email = who),
    'projects', (SELECT floor(COALESCE(sum(value), 0) / 10) FROM aquaterra_city_project_gifts WHERE email = who),
    'research', (SELECT floor(COALESCE(sum(g.tide + g.units * COALESCE(c.price, 0)), 0) / 10) FROM aquaterra_tech_gifts g
      LEFT JOIN aquaterra_crops c ON c.key = g.good WHERE g.email = who),
    'travel', (SELECT count(*) * 10 FROM aquaterra_trips WHERE email = who),
    'companies', (SELECT count(*) * 120 FROM aquaterra_works WHERE owner = who),
    'piers', (SELECT count(*) * 150 FROM aquaterra_piers WHERE built_by = who),
    'plots', (SELECT count(*) * 20 FROM aquaterra_plot_owners WHERE owner = who),
    'streak', (SELECT COALESCE(max(best), 0) * 20 FROM aquaterra_streaks WHERE email = who),
    'ventures', (SELECT COALESCE(sum(tide), 0) / 5 FROM aquaterra_career_upgrades WHERE email = who),
    'cipher', (SELECT COALESCE(sum(hits * aquaterra_career_param('cipher_hit') + CASE WHEN hits = 3 THEN aquaterra_career_param('cipher_all') ELSE 0 END), 0)
      FROM aquaterra_career_cipher WHERE email = who))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_career_rank_of(r bigint) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE(max(rank), 1) FROM aquaterra_career_ranks WHERE renown <= r $fn$;

-- Renown now, kept at its best. Returns the best Renown.
CREATE OR REPLACE FUNCTION aquaterra_career_refresh(who text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE p jsonb := aquaterra_career_parts(who); total bigint := 0; k text; v_best bigint;
BEGIN
  FOR k IN SELECT jsonb_object_keys(p) LOOP total := total + (p->>k)::numeric; END LOOP;
  INSERT INTO aquaterra_career_best (email, renown, rank) VALUES (who, total, aquaterra_career_rank_of(total))
  ON CONFLICT (email) DO UPDATE SET renown = greatest(aquaterra_career_best.renown, EXCLUDED.renown),
    rank = aquaterra_career_rank_of(greatest(aquaterra_career_best.renown, EXCLUDED.renown)),
    at = CASE WHEN EXCLUDED.renown > aquaterra_career_best.renown THEN now() ELSE aquaterra_career_best.at END
  RETURNING renown INTO v_best;
  RETURN v_best;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_career_rank(who text) RETURNS int LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT rank FROM aquaterra_career_best WHERE email = who), 1) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_career_lines_bonus(who text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT lines_bonus FROM aquaterra_career_ranks WHERE rank = aquaterra_career_rank(who)), 0) $fn$;

-- Goods for a venture level (target level t).
CREATE OR REPLACE FUNCTION aquaterra_career_goods(t int) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $fn$
  SELECT CASE WHEN t <= 3 THEN jsonb_build_object('wood', 10 * t, 'stone', 10 * t)
              WHEN t <= 6 THEN jsonb_build_object('bricks', 15 * t, 'glass', 10 * t)
              ELSE jsonb_build_object('steel', 15 * t, 'glass', 15 * t, 'concrete', 10 * t) END
$fn$;

-- The three kinds of company of the Daily Cipher for a day, same for everyone.
CREATE OR REPLACE FUNCTION aquaterra_career_answer(d date) RETURNS text[] LANGUAGE sql STABLE AS $fn$
  SELECT array_agg(key ORDER BY key) FROM (
    SELECT key FROM aquaterra_works_types ORDER BY md5(d::text || ':cipher:' || key) LIMIT 3) q
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_career_view(me text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE today date := (now() AT TIME ZONE 'UTC')::date; v_best bigint; rk int; res jsonb; c aquaterra_career_cipher;
BEGIN
  res := jsonb_build_object(
    'ranks', (SELECT jsonb_agg(jsonb_build_object('rank', rank, 'key', key, 'renown', renown, 'ventureMax', venture_max, 'lines', lines_bonus) ORDER BY rank)
      FROM aquaterra_career_ranks),
    'rules', jsonb_build_object('boostPct', aquaterra_career_param('venture_boost_pct'), 'cipherHit', aquaterra_career_param('cipher_hit'),
      'cipherAll', aquaterra_career_param('cipher_all'), 'linesBase', (SELECT value FROM aquaterra_craft_params WHERE key = 'craft_line_max')),
    'kinds', (SELECT jsonb_agg(jsonb_build_object('key', key, 'product', product) ORDER BY sort) FROM aquaterra_works_types),
    'leaders', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(b.email), 'renown', b.renown, 'rank', b.rank) ORDER BY b.renown DESC)
      FROM (SELECT * FROM aquaterra_career_best WHERE renown > 0 ORDER BY renown DESC LIMIT 10) b), '[]'::jsonb),
    'cipherDay', today);
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  v_best := aquaterra_career_refresh(me);
  rk := aquaterra_career_rank(me);
  SELECT * INTO c FROM aquaterra_career_cipher WHERE email = me AND day = today;
  RETURN res || jsonb_build_object(
    'me', jsonb_build_object('name', aquaterra_name(me), 'renown', v_best, 'rank', rk, 'parts', aquaterra_career_parts(me),
      'lines', (SELECT count(*) FROM aquaterra_craft_lines WHERE email = me), 'linesMax', aquaterra_craft_line_max(me)),
    'ventures', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'plotId', w.plot_id, 'address', p.address, 'district', p.district, 'kind', w.kind, 'product', t.product,
        'level', COALESCE(v.level, 0), 'perDay', round(aquaterra_ind_per_day(w), 2),
        'perDayNext', CASE WHEN COALESCE(v.level, 0) >= 10 THEN NULL
          ELSE round(aquaterra_ind_per_day(w) / aquaterra_career_boost(w.plot_id, w.owner)
            * (1 + (COALESCE(v.level, 0) + 1) * aquaterra_career_param('venture_boost_pct') / 100.0), 2) END,
        'price', COALESCE(cr.price, 0),
        'cost', CASE WHEN COALESCE(v.level, 0) >= 10 THEN NULL ELSE jsonb_build_object(
          'tide', t.cost * (COALESCE(v.level, 0) + 1) * aquaterra_career_param('venture_cost_mult'),
          'goods', aquaterra_career_goods(COALESCE(v.level, 0) + 1)) END,
        'needRank', (SELECT min(rank) FROM aquaterra_career_ranks WHERE venture_max >= COALESCE(v.level, 0) + 1))
        ORDER BY t.sort, w.plot_id)
      FROM aquaterra_works w JOIN aquaterra_works_types t ON t.key = w.kind JOIN aquaterra_plots p ON p.id = w.plot_id
      LEFT JOIN aquaterra_career_ventures v ON v.plot_id = w.plot_id AND v.email = w.owner
      LEFT JOIN aquaterra_crops cr ON cr.key = t.product
      WHERE w.owner = me), '[]'::jsonb),
    'worthPerHour', COALESCE((SELECT round(sum(aquaterra_ind_per_day(w) * COALESCE(cr.price, 0)) / 24.0, 1)
      FROM aquaterra_works w JOIN aquaterra_works_types t ON t.key = w.kind LEFT JOIN aquaterra_crops cr ON cr.key = t.product
      WHERE w.owner = me), 0),
    'today', jsonb_build_object(
      'quests', (SELECT count(*) FROM aquaterra_quest_claims WHERE player = me AND day = today),
      'questsTotal', COALESCE((SELECT jsonb_array_length(quests) FROM aquaterra_quest_days WHERE day = today), 4),
      'streak', (SELECT jsonb_build_object('days', CASE WHEN last_day >= today - 1 THEN days ELSE 0 END, 'best', best, 'today', last_day = today)
        FROM aquaterra_streaks WHERE email = me),
      -- the riddles of today (one per chosen kind, the page shows their text): the puzzle is to match them to companies
      'cipher', CASE WHEN c.email IS NULL THEN jsonb_build_object('done', false, 'riddles',
          (SELECT jsonb_agg(x ORDER BY md5(today::text || ':riddle:' || x)) FROM unnest(aquaterra_career_answer(today)) x))
        ELSE jsonb_build_object('done', true, 'picks', to_jsonb(c.picks), 'hits', c.hits, 'answer', to_jsonb(aquaterra_career_answer(today))) END),
    'store', COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0), '{}'::jsonb),
    'free', greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)));
END $fn$;

-- req: {action: career | venture | cipher, session, plotId, picks: "a,b,c"}
CREATE OR REPLACE FUNCTION aquaterra_career(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; pid int; w aquaterra_works; t aquaterra_works_types; lvl int; v_tide bigint; v_free bigint; g record; v_have bigint;
  old_f numeric; new_f numeric; v_goods jsonb; v_picks text[]; v_hits int; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'career' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  BEGIN
    IF act = 'venture' THEN
      IF COALESCE(req->>'plotId', '') !~ '^[0-9]' OR req->>'plotId' ~ '[^0-9]' OR length(req->>'plotId') > 9 THEN RAISE EXCEPTION 'not_found'; END IF;
      pid := (req->>'plotId')::int;
      SELECT * INTO w FROM aquaterra_works WHERE plot_id = pid AND owner = me FOR UPDATE;
      IF w.plot_id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      SELECT * INTO t FROM aquaterra_works_types WHERE key = w.kind;
      lvl := COALESCE((SELECT level FROM aquaterra_career_ventures WHERE plot_id = pid AND email = me), 0) + 1;
      IF lvl > 10 THEN RAISE EXCEPTION 'max'; END IF;
      PERFORM aquaterra_career_refresh(me);
      IF lvl > (SELECT venture_max FROM aquaterra_career_ranks WHERE rank = aquaterra_career_rank(me)) THEN RAISE EXCEPTION 'rank'; END IF;
      v_tide := t.cost * lvl * aquaterra_career_param('venture_cost_mult');
      v_goods := aquaterra_career_goods(lvl);
      v_free := greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me));
      IF v_free < v_tide THEN RAISE EXCEPTION 'insufficient'; END IF;
      FOR g IN SELECT key, value::bigint AS q FROM jsonb_each_text(v_goods) LOOP
        SELECT units INTO v_have FROM aquaterra_farm_barn WHERE email = me AND crop = g.key FOR UPDATE;
        IF COALESCE(v_have, 0) < g.q THEN RAISE EXCEPTION 'goods'; END IF;
      END LOOP;
      -- what the company made so far goes to the storehouse at the old pace; the rest of the waiting time is
      -- rescaled so the new level never counts for hours before the upgrade
      PERFORM aquaterra_ind_collect(pid, me);
      SELECT * INTO w FROM aquaterra_works WHERE plot_id = pid;
      old_f := aquaterra_career_boost(pid, me);
      FOR g IN SELECT key, value::bigint AS q FROM jsonb_each_text(v_goods) LOOP
        UPDATE aquaterra_farm_barn SET units = units - g.q WHERE email = me AND crop = g.key;
      END LOOP;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_tide, 'venture', pid,
        'Venture level ' || lvl || ': ' || t.key || ', ' || COALESCE((SELECT address FROM aquaterra_plots WHERE id = pid), ''), me);
      INSERT INTO aquaterra_career_ventures (plot_id, email, level) VALUES (pid, me, lvl)
      ON CONFLICT (plot_id) DO UPDATE SET email = me, level = lvl, updated_at = now();
      new_f := aquaterra_career_boost(pid, me);
      UPDATE aquaterra_works SET since = now() - (now() - since) * (old_f / new_f) WHERE plot_id = pid AND since < now();
      INSERT INTO aquaterra_career_upgrades (email, plot_id, kind, level, tide, goods) VALUES (me, pid, w.kind, lvl, v_tide, v_goods);
      res := jsonb_build_object('upgraded', jsonb_build_object('plotId', pid, 'level', lvl, 'tide', v_tide));
    ELSIF act = 'cipher' THEN
      SELECT array_agg(DISTINCT x) INTO v_picks FROM unnest(string_to_array(COALESCE(req->>'picks', ''), ',')) x
        WHERE x IN (SELECT key FROM aquaterra_works_types);
      IF COALESCE(array_length(v_picks, 1), 0) <> 3 THEN RAISE EXCEPTION 'picks'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_career_cipher WHERE email = me AND day = today) THEN RAISE EXCEPTION 'done'; END IF;
      SELECT count(*) INTO v_hits FROM unnest(v_picks) x WHERE x = ANY (aquaterra_career_answer(today));
      INSERT INTO aquaterra_career_cipher (email, day, picks, hits) VALUES (me, today, v_picks, v_hits);
      res := jsonb_build_object('guessed', jsonb_build_object('hits', v_hits));
    ELSIF act <> 'career' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_career_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN SQLERRM IN ('not_found', 'max', 'rank', 'insufficient', 'goods', 'picks', 'done', 'action')
      THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;
