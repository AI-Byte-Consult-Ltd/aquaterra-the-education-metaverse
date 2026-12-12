-- AquaTerra careers (2026-12-12). One-off migration, safe to run again.
-- Run after economy, governance, travel, treasury, build, piers, farm, industry, city, quests, projects, tech and craft.
-- Reached through the farm webhook (n8n [73 PUBLIC] AquaTerra Farm): aquaterra_farm() hands the actions
-- career | venture | cipher to aquaterra_career().
--
-- Every resident climbs 25 ranks, from Settler to Lightkeeper, by Renown, starting from zero: only deeds done after
-- the career start (param career_start, set once when careers opened) count, nothing earlier (decision of Alexander,
-- 2026-12-12: everyone starts as a Settler). Deeds: homes built and raised, harvests, crafting, NICS quests, city
-- orders, gifts to projects and to research, trips, companies set up, plots bought, venture upgrades, Daily Cipher,
-- and Renown an hour from Inventions. The best Renown ever reached is kept, so a rank is never lost.
-- A rank opens perks: the highest venture level, extra automatic lines in the Workshop, and new Inventions.
-- Inventions: a personal technology tree of 36 cards in 6 branches, each up to level 20. A level costs TIDE (to the
-- State Treasury) and adds Renown an hour; Renown an hour piles up while away, up to passive_cap_hours, and is
-- banked when the resident opens the career page. A card needs a rank and the card before it in its branch.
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
ALTER TABLE aquaterra_career_ranks DROP CONSTRAINT IF EXISTS aquaterra_career_ranks_key_key;
-- 25 ranks (2026-12-12, before anyone climbed: the first 10-rank table was replaced the same day).
DELETE FROM aquaterra_career_ranks WHERE rank > 25;
INSERT INTO aquaterra_career_ranks (rank, key, renown, venture_max, lines_bonus) VALUES
  (1, 'settler', 0, 1, 0),
  (2, 'wanderer', 100, 1, 0),
  (3, 'apprentice', 250, 2, 0),
  (4, 'laborer', 500, 2, 0),
  (5, 'builder', 900, 2, 0),
  (6, 'craftsman', 1500, 3, 0),
  (7, 'artisan', 2400, 3, 0),
  (8, 'foreman', 3600, 4, 0),
  (9, 'engineer', 5200, 4, 1),
  (10, 'inventor', 7500, 4, 1),
  (11, 'architect', 10500, 5, 1),
  (12, 'planner', 14500, 5, 1),
  (13, 'steward', 19500, 6, 1),
  (14, 'overseer', 26000, 6, 1),
  (15, 'magnate', 34000, 6, 2),
  (16, 'patron', 44000, 7, 2),
  (17, 'pioneer', 57000, 7, 2),
  (18, 'navigator', 73000, 8, 2),
  (19, 'visionary', 93000, 8, 2),
  (20, 'luminary', 118000, 8, 2),
  (21, 'sage', 150000, 9, 3),
  (22, 'oracle', 190000, 9, 3),
  (23, 'archon', 240000, 10, 3),
  (24, 'titan', 300000, 10, 3),
  (25, 'lightkeeper', 380000, 10, 3)
ON CONFLICT (rank) DO UPDATE SET key = EXCLUDED.key, renown = EXCLUDED.renown, venture_max = EXCLUDED.venture_max, lines_bonus = EXCLUDED.lines_bonus;
-- From now on ranks only grow: more may be added at the end. Never lower the Renown of ranks that exist.
ALTER TABLE aquaterra_career_ranks ADD CONSTRAINT aquaterra_career_ranks_key_key UNIQUE (key);

CREATE TABLE IF NOT EXISTS aquaterra_career_params (
  key text PRIMARY KEY,
  value numeric NOT NULL,
  note text
);
INSERT INTO aquaterra_career_params (key, value, note) VALUES
  ('venture_boost_pct', 15, 'Extra output of a company per venture level, percent'),
  ('venture_cost_mult', 2, 'TIDE price of a venture level: company cost x target level x this'),
  ('cipher_hit', 50, 'Renown per company guessed in the Daily Cipher'),
  ('cipher_all', 150, 'Extra Renown for guessing all three'),
  ('passive_cap_hours', 6, 'Inventions: hours of Renown an hour that pile up while away')
ON CONFLICT (key) DO NOTHING;
-- Careers start from zero: the moment they opened. Set once; the first table of best Renown (counted from older deeds
-- for a few minutes on 2026-12-12) is emptied at that moment.
DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM aquaterra_career_params WHERE key = 'career_start') THEN
    INSERT INTO aquaterra_career_params (key, value, note) VALUES ('career_start', extract(epoch FROM now()), 'Careers count deeds from this moment (unix seconds)');
    IF to_regclass('aquaterra_career_best') IS NOT NULL THEN DELETE FROM aquaterra_career_best; END IF;
  END IF;
END $do$;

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


CREATE TABLE IF NOT EXISTS aquaterra_career_cards (
  key text PRIMARY KEY,
  branch text NOT NULL,
  tier int NOT NULL,                -- place in its branch, 1..6
  base_cost bigint NOT NULL,        -- TIDE for level 1; each next level costs card_growth_pct more
  rate numeric NOT NULL,            -- Renown an hour each level adds
  need_rank int NOT NULL,
  max_level int NOT NULL DEFAULT 20,
  sort int NOT NULL DEFAULT 0
);
INSERT INTO aquaterra_career_cards (key, branch, tier, base_cost, rate, need_rank, max_level, sort) VALUES
  ('mudbrick', 'building', 1, 50, 1, 1, 20, 1),
  ('timberframe', 'building', 2, 180, 3, 3, 20, 2),
  ('stonearch', 'building', 3, 600, 8, 6, 20, 3),
  ('steelbeam', 'building', 4, 2000, 20, 10, 20, 4),
  ('glassfacade', 'building', 5, 6500, 50, 15, 20, 5),
  ('skylift', 'building', 6, 20000, 120, 20, 20, 6),
  ('irrigation', 'landsea', 1, 50, 1, 1, 20, 11),
  ('croprotation', 'landsea', 2, 180, 3, 3, 20, 12),
  ('greenhouse', 'landsea', 3, 600, 8, 6, 20, 13),
  ('fishfarm', 'landsea', 4, 2000, 20, 10, 20, 14),
  ('kelpforest', 'landsea', 5, 6500, 50, 15, 20, 15),
  ('desalination', 'landsea', 6, 20000, 120, 20, 20, 16),
  ('waterwheel', 'industry', 1, 50, 1, 1, 20, 21),
  ('steamengine', 'industry', 2, 180, 3, 3, 20, 22),
  ('assemblyline', 'industry', 3, 600, 8, 6, 20, 23),
  ('arcfurnace', 'industry', 4, 2000, 20, 10, 20, 24),
  ('robotics', 'industry', 5, 6500, 50, 15, 20, 25),
  ('fusioncell', 'industry', 6, 20000, 120, 20, 20, 26),
  ('barterledger', 'trade', 1, 50, 1, 1, 20, 31),
  ('coinage', 'trade', 2, 180, 3, 3, 20, 32),
  ('customshouse', 'trade', 3, 600, 8, 6, 20, 33),
  ('tradefair', 'trade', 4, 2000, 20, 10, 20, 34),
  ('banknotes', 'trade', 5, 6500, 50, 15, 20, 35),
  ('starroutes', 'trade', 6, 20000, 120, 20, 20, 36),
  ('pavedroads', 'travel', 1, 50, 1, 1, 20, 41),
  ('sailrigging', 'travel', 2, 180, 3, 3, 20, 42),
  ('railgauge', 'travel', 3, 600, 8, 6, 20, 43),
  ('maglevcoils', 'travel', 4, 2000, 20, 10, 20, 44),
  ('seaplanes', 'travel', 5, 6500, 50, 15, 20, 45),
  ('orbitalshuttle', 'travel', 6, 20000, 120, 20, 20, 46),
  ('abacus', 'lab', 1, 50, 1, 1, 20, 51),
  ('printingpress', 'lab', 2, 180, 3, 3, 20, 52),
  ('telegraph', 'lab', 3, 600, 8, 6, 20, 53),
  ('microchip', 'lab', 4, 2000, 20, 10, 20, 54),
  ('neuralnet', 'lab', 5, 6500, 50, 15, 20, 55),
  ('nicscore', 'lab', 6, 20000, 120, 20, 20, 56)
ON CONFLICT (key) DO NOTHING;
-- New cards may be added (new branches or tiers). Never make cards that exist cheaper or weaker for those who hold them.
INSERT INTO aquaterra_career_params (key, value, note) VALUES
  ('card_growth_pct', 22, 'Inventions: each level costs this much more than the one before'),
  ('card_prev_level', 5, 'Inventions: level the card before in the branch must reach')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_career_know (
  email text NOT NULL,
  card text NOT NULL REFERENCES aquaterra_career_cards (key),
  level int NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, card)
);
CREATE TABLE IF NOT EXISTS aquaterra_career_know_log (
  id bigserial PRIMARY KEY,
  email text NOT NULL,
  card text NOT NULL,
  level int NOT NULL,
  tide bigint NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);
-- Renown an hour banked: last moment counted and the Renown banked so far.
CREATE TABLE IF NOT EXISTS aquaterra_career_passive (
  email text PRIMARY KEY,
  banked bigint NOT NULL DEFAULT 0,
  last_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION aquaterra_career_since() RETURNS timestamptz LANGUAGE sql STABLE AS
$fn$ SELECT to_timestamp(COALESCE(aquaterra_career_param('career_start'), 0)) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_career_card_cost(c aquaterra_career_cards, lvl int) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT round(c.base_cost * power(1 + aquaterra_career_param('card_growth_pct') / 100.0, lvl - 1))::bigint $fn$;

CREATE OR REPLACE FUNCTION aquaterra_career_rate(who text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(k.level * c.rate), 0) FROM aquaterra_career_know k JOIN aquaterra_career_cards c ON c.key = k.card WHERE k.email = who
$fn$;

-- Bank the Renown an hour piled up since the last visit (up to the cap). Returns what was added now.
CREATE OR REPLACE FUNCTION aquaterra_career_bank(who text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE p aquaterra_career_passive; add bigint;
BEGIN
  INSERT INTO aquaterra_career_passive (email) VALUES (who) ON CONFLICT DO NOTHING;
  SELECT * INTO p FROM aquaterra_career_passive WHERE email = who FOR UPDATE;
  add := floor(aquaterra_career_rate(who) * least(extract(epoch FROM now() - p.last_at) / 3600.0, aquaterra_career_param('passive_cap_hours')));
  UPDATE aquaterra_career_passive SET banked = banked + greatest(add, 0), last_at = now() WHERE email = who;
  RETURN greatest(add, 0);
END $fn$;

-- Output factor of a company for the industry (aquaterra_ind_boost in server/industry/industry.sql).
CREATE OR REPLACE FUNCTION aquaterra_career_boost(pid int, who text) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT 1 + COALESCE((SELECT level FROM aquaterra_career_ventures WHERE plot_id = pid AND email = who), 0)
    * aquaterra_career_param('venture_boost_pct') / 100.0
$fn$;

-- Renown from deeds, part by part.
CREATE OR REPLACE FUNCTION aquaterra_career_parts(who text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  WITH z AS (SELECT aquaterra_career_since() AS t0)
  SELECT jsonb_build_object(
    'build', (SELECT COALESCE(sum(CASE action WHEN 'build' THEN 100 WHEN 'upgrade' THEN 150 ELSE 0 END), 0) FROM aquaterra_build_log, z WHERE actor = who AND at >= z.t0),
    'farm', (SELECT count(*) * 15 FROM aquaterra_farm_log, z WHERE email = who AND kind = 'harvest' AND at >= z.t0),
    'craft', (SELECT count(*) * 10 FROM aquaterra_craft_log, z WHERE email = who AND plot_id IS NULL AND at >= z.t0),
    'quests', (SELECT count(*) * 40 FROM aquaterra_quest_claims, z WHERE player = who AND at >= z.t0),
    'city', (SELECT COALESCE(sum(tide), 0) / 5 FROM aquaterra_city_deliveries, z WHERE email = who AND at >= z.t0),
    'projects', (SELECT floor(COALESCE(sum(value), 0) / 10) FROM aquaterra_city_project_gifts, z WHERE email = who AND at >= z.t0),
    'research', (SELECT floor(COALESCE(sum(g.tide + g.units * COALESCE(c.price, 0)), 0) / 10) FROM aquaterra_tech_gifts g
      LEFT JOIN aquaterra_crops c ON c.key = g.good, z WHERE g.email = who AND g.at >= z.t0),
    'travel', (SELECT count(*) * 10 FROM aquaterra_trips, z WHERE email = who AND at >= z.t0),
    'companies', (SELECT count(*) * 120 FROM aquaterra_works, z WHERE owner = who AND built_at >= z.t0),
    'plots', (SELECT count(*) * 20 FROM aquaterra_plot_owners, z WHERE owner = who AND bought_at >= z.t0),
    'ventures', (SELECT COALESCE(sum(tide), 0) / 5 FROM aquaterra_career_upgrades, z WHERE email = who AND at >= z.t0),
    'cipher', (SELECT COALESCE(sum(hits * aquaterra_career_param('cipher_hit') + CASE WHEN hits = 3 THEN aquaterra_career_param('cipher_all') ELSE 0 END), 0)
      FROM aquaterra_career_cipher, z WHERE email = who AND at >= z.t0),
    'inventions', (SELECT COALESCE(sum(banked), 0) FROM aquaterra_career_passive WHERE email = who))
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
DECLARE today date := (now() AT TIME ZONE 'UTC')::date; v_best bigint; v_banked bigint; rk int; res jsonb; v_ci aquaterra_career_cipher;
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
  res := res || jsonb_build_object('since', aquaterra_career_since(), 'capHours', aquaterra_career_param('passive_cap_hours'));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL,
    'cards', (SELECT jsonb_agg(jsonb_build_object('key', c.key, 'branch', c.branch, 'tier', c.tier, 'rate', c.rate, 'needRank', c.need_rank,
      'max', c.max_level, 'level', 0, 'cost', aquaterra_career_card_cost(c, 1)) ORDER BY c.sort) FROM aquaterra_career_cards c)); END IF;
  v_banked := aquaterra_career_bank(me);
  v_best := aquaterra_career_refresh(me);
  rk := aquaterra_career_rank(me);
  SELECT * INTO v_ci FROM aquaterra_career_cipher WHERE email = me AND day = today;
  RETURN res || jsonb_build_object(
    'me', jsonb_build_object('name', aquaterra_name(me), 'renown', v_best, 'rank', rk, 'parts', aquaterra_career_parts(me),
      'lines', (SELECT count(*) FROM aquaterra_craft_lines WHERE email = me), 'linesMax', aquaterra_craft_line_max(me),
      'perHour', aquaterra_career_rate(me), 'bankedNow', v_banked),
    'cards', (SELECT jsonb_agg(jsonb_build_object('key', c.key, 'branch', c.branch, 'tier', c.tier, 'rate', c.rate, 'needRank', c.need_rank,
        'max', c.max_level, 'level', COALESCE(k.level, 0),
        'cost', CASE WHEN COALESCE(k.level, 0) >= c.max_level THEN NULL ELSE aquaterra_career_card_cost(c, COALESCE(k.level, 0) + 1) END,
        'needCard', (SELECT p.key FROM aquaterra_career_cards p WHERE p.branch = c.branch AND p.tier = c.tier - 1
          AND COALESCE((SELECT level FROM aquaterra_career_know WHERE email = me AND card = p.key), 0) < aquaterra_career_param('card_prev_level')))
        ORDER BY c.sort)
      FROM aquaterra_career_cards c LEFT JOIN aquaterra_career_know k ON k.card = c.key AND k.email = me),
    'prevLevel', aquaterra_career_param('card_prev_level'),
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
      'cipher', CASE WHEN v_ci.email IS NULL THEN jsonb_build_object('done', false, 'riddles',
          (SELECT jsonb_agg(x ORDER BY md5(today::text || ':riddle:' || x)) FROM unnest(aquaterra_career_answer(today)) x))
        ELSE jsonb_build_object('done', true, 'picks', to_jsonb(v_ci.picks), 'hits', v_ci.hits, 'answer', to_jsonb(aquaterra_career_answer(today))) END),
    'store', COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0), '{}'::jsonb),
    'free', greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)));
END $fn$;

-- req: {action: career | venture | invent | cipher, session, plotId, card, picks: "a,b,c"}
CREATE OR REPLACE FUNCTION aquaterra_career(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; pid int; w aquaterra_works; t aquaterra_works_types; lvl int; v_tide bigint; v_free bigint; g record; v_have bigint;
  old_f numeric; new_f numeric; cd aquaterra_career_cards; v_goods jsonb; v_picks text[]; v_hits int; res jsonb := '{}'::jsonb;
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
    ELSIF act = 'invent' THEN
      SELECT * INTO cd FROM aquaterra_career_cards WHERE key = left(COALESCE(req->>'card', ''), 20);
      IF cd.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      PERFORM aquaterra_career_bank(me);   -- the old rate counts up to now
      PERFORM aquaterra_career_refresh(me);
      IF aquaterra_career_rank(me) < cd.need_rank THEN RAISE EXCEPTION 'rank'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_career_cards p WHERE p.branch = cd.branch AND p.tier = cd.tier - 1
          AND COALESCE((SELECT level FROM aquaterra_career_know WHERE email = me AND card = p.key), 0) < aquaterra_career_param('card_prev_level')) THEN
        RAISE EXCEPTION 'locked';
      END IF;
      INSERT INTO aquaterra_career_know (email, card) VALUES (me, cd.key) ON CONFLICT DO NOTHING;
      SELECT level + 1 INTO lvl FROM aquaterra_career_know WHERE email = me AND card = cd.key FOR UPDATE;
      IF lvl > cd.max_level THEN RAISE EXCEPTION 'max'; END IF;
      v_tide := aquaterra_career_card_cost(cd, lvl);
      v_free := greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me));
      IF v_free < v_tide THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_tide, 'invention', NULL, 'Invention: ' || cd.key || ' level ' || lvl, me);
      UPDATE aquaterra_career_know SET level = lvl, updated_at = now() WHERE email = me AND card = cd.key;
      INSERT INTO aquaterra_career_know_log (email, card, level, tide) VALUES (me, cd.key, lvl, v_tide);
      res := jsonb_build_object('invented', jsonb_build_object('card', cd.key, 'level', lvl, 'tide', v_tide));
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
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN SQLERRM IN ('not_found', 'max', 'rank', 'locked', 'insufficient', 'goods', 'picks', 'done', 'action')
      THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Rank shown on the map: the best rank a resident has reached (1 before they open Career).
CREATE OR REPLACE FUNCTION aquaterra_rank_of(who text) RETURNS integer LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT b.rank FROM aquaterra_career_best b WHERE b.email = who), 1) $fn$;

-- Residents on the map carry their rank, so avatars wear their regalia (patched in place, rerun-safe).
DO $do$
DECLARE src text;
BEGIN
  IF to_regprocedure('aquaterra_residents(jsonb)') IS NOT NULL THEN
    src := pg_get_functiondef('aquaterra_residents(jsonb)'::regprocedure);
    IF position('aquaterra_rank_of(r.email)' IN src) = 0 THEN
      IF position('''companion'', aquaterra_companion_of(r.email))' IN src) > 0 AND position('''companion'', aquaterra_companion_of(me))' IN src) > 0 THEN
      src := replace(src, '''companion'', aquaterra_companion_of(r.email))', '''companion'', aquaterra_companion_of(r.email), ''rank'', aquaterra_rank_of(r.email))');
      src := replace(src, '''companion'', aquaterra_companion_of(me))', '''companion'', aquaterra_companion_of(me), ''rank'', aquaterra_rank_of(me))');
      EXECUTE src;
      END IF;
    END IF;
  END IF;
END $do$;
