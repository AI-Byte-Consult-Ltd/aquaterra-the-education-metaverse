-- Production migration of 2026-12-12 #2 (careers from zero, 25 ranks, Inventions, rank regalia on avatars): career.sql plus aquaterra_farm.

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


CREATE OR REPLACE FUNCTION aquaterra_farm(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := coalesce(req->>'action', '');
  me text; res jsonb := '{}'::jsonb;
  today date := (now() AT TIME ZONE 'utc')::date;
  pid int; v_plot record; f record; v_crop text; v_seed bigint; v_units bigint; v_n int; v_tide bigint;
  v_price numeric; v_have bigint; v_left bigint; v_qty bigint; v_side text; oid bigint; v_txt text;
BEGIN
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  -- Companies on plots, materials and Orbit shipments: server/industry/industry.sql, same webhook.
  IF act IN ('works', 'setup', 'produce', 'dismantle', 'ship') THEN RETURN aquaterra_industry(req); END IF;
  -- City orders and workforce: server/city/city.sql, same webhook.
  IF act IN ('city', 'deliver') THEN RETURN aquaterra_city(req); END IF;
  -- City projects, district levels and the morning briefing: server/projects/projects.sql, same webhook.
  IF act IN ('projects', 'give', 'briefing') THEN RETURN aquaterra_projects(req); END IF;
  -- City technology tree and crafting: server/tech/tech.sql, same webhook.
  IF act IN ('tech', 'techgive') THEN RETURN aquaterra_tech(req); END IF;
  IF act IN ('crafts', 'craft', 'autoline') THEN RETURN aquaterra_craft(req); END IF;
  -- Careers and ventures: server/career/career.sql, same webhook.
  IF act IN ('career', 'venture', 'invent', 'cipher') THEN RETURN aquaterra_career(req); END IF;
  IF act NOT IN ('market', 'book', 'fields') AND me IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401);
  END IF;
  v_crop := left(coalesce(req->>'crop', ''), 20);

  BEGIN
    IF act = 'market' THEN
      NULL;

    ELSIF act = 'book' THEN
      IF NOT EXISTS (SELECT 1 FROM aquaterra_crops WHERE key = v_crop) THEN RAISE EXCEPTION 'crop'; END IF;
      res := jsonb_build_object('book', aquaterra_farm_book(v_crop));

    ELSIF act = 'me' THEN
      NULL;

    ELSIF act = 'fields' THEN
      -- public: what grows where, for the world map (plot, crop, planted, ripe, in unix seconds)
      res := jsonb_build_object('wiltHours', aquaterra_farm_law('farm_wilt_hours'), 'now', floor(extract(epoch FROM now())),
        'fields', COALESCE((SELECT jsonb_agg(jsonb_build_array(ff.plot_id, ff.crop,
            floor(extract(epoch FROM ff.planted_at)), floor(extract(epoch FROM ff.ready_at))) ORDER BY ff.plot_id)
          FROM aquaterra_farm_fields ff), '[]'::jsonb));

    ELSIF act = 'plant' THEN
      pid := CASE WHEN coalesce(req->>'plotId', '') ~ '^[0-9]' AND length(req->>'plotId') <= 9 AND (req->>'plotId') !~ '[^0-9]' THEN (req->>'plotId')::int END;
      SELECT p.* INTO v_plot FROM aquaterra_plots p WHERE p.id = pid;
      IF v_plot.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me FOR UPDATE;
      IF NOT FOUND THEN RAISE EXCEPTION 'not_owner'; END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_crops WHERE key = v_crop AND source = 'farm') THEN RAISE EXCEPTION 'crop'; END IF;
      v_txt := aquaterra_farm_block(pid);
      IF v_txt IS NOT NULL THEN RAISE EXCEPTION '%', v_txt; END IF;
      IF (SELECT water FROM aquaterra_crops WHERE key = v_crop) IS DISTINCT FROM aquaterra_farm_water(pid) THEN RAISE EXCEPTION 'place'; END IF;
      SELECT * INTO f FROM aquaterra_farm_fields WHERE plot_id = pid FOR UPDATE;
      IF f.plot_id IS NOT NULL THEN
        IF f.owner = me THEN RAISE EXCEPTION 'planted'; END IF;
        DELETE FROM aquaterra_farm_fields WHERE plot_id = pid;   -- left by an earlier owner
      END IF;
      v_seed := aquaterra_farm_seed(v_crop, v_plot.tiles);
      IF aquaterra_arc_free(me) < v_seed THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_arc_pay(me, 'treasury', v_seed, 'farm_seed', pid, 'Farm: ' || v_crop || ' seeds for ' || v_plot.address, me,
        'farm:seed:' || pid || ':' || extract(epoch FROM clock_timestamp()));
      INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, ready_at)
      SELECT pid, me, v_crop, aquaterra_farm_yield(v_crop, v_plot.tiles), v_seed, now() + make_interval(hours => c.hours)
      FROM aquaterra_crops c WHERE c.key = v_crop;
      INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id, units, tide) VALUES (me, 'plant', v_crop, pid, 0, v_seed);
      res := jsonb_build_object('planted', pid, 'seed', v_seed);

    ELSIF act = 'harvest' THEN
      -- One plot, or every ripe field of mine.
      pid := CASE WHEN coalesce(req->>'plotId', '') ~ '^[0-9]' AND length(req->>'plotId') <= 9 AND (req->>'plotId') !~ '[^0-9]' THEN (req->>'plotId')::int END;
      v_n := 0; v_units := 0; v_left := 0;
      v_price := aquaterra_farm_staff(me);   -- workers: full harvest only with enough people in my homes
      FOR f IN SELECT ff.* FROM aquaterra_farm_fields ff JOIN aquaterra_plot_owners o ON o.plot_id = ff.plot_id AND o.owner = me
          WHERE ff.ready_at <= now() AND (pid IS NULL OR ff.plot_id = pid) ORDER BY ff.plot_id FOR UPDATE OF ff LOOP
        DELETE FROM aquaterra_farm_fields WHERE plot_id = f.plot_id;
        -- a building put up on the field since planting destroyed it
        IF aquaterra_farm_block(f.plot_id) IS NOT NULL THEN v_left := v_left + 1; CONTINUE; END IF;
        v_qty := CASE WHEN now() > f.ready_at + make_interval(hours => aquaterra_farm_law('farm_wilt_hours')::int)
          THEN greatest(1, f.units / 2) ELSE f.units END;
        v_qty := greatest(1, floor(v_qty * v_price))::bigint;
        PERFORM aquaterra_farm_put(me, f.crop, v_qty);
        INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id, units) VALUES (me, 'harvest', f.crop, f.plot_id, v_qty);
        v_n := v_n + 1; v_units := v_units + v_qty;
      END LOOP;
      IF v_n = 0 AND v_left = 0 THEN RAISE EXCEPTION 'not_ripe'; END IF;
      res := jsonb_build_object('harvested', v_n, 'units', v_units, 'destroyed', v_left);

    ELSIF act = 'clear' THEN
      -- Dig up a field before it is ripe: the seeds are lost.
      pid := CASE WHEN coalesce(req->>'plotId', '') ~ '^[0-9]' AND length(req->>'plotId') <= 9 AND (req->>'plotId') !~ '[^0-9]' THEN (req->>'plotId')::int END;
      DELETE FROM aquaterra_farm_fields ff USING aquaterra_plot_owners o
      WHERE ff.plot_id = pid AND o.plot_id = ff.plot_id AND o.owner = me RETURNING ff.crop INTO v_txt;
      IF v_txt IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id) VALUES (me, 'clear', v_txt, pid);
      res := jsonb_build_object('cleared', pid);

    ELSIF act = 'reserve' THEN
      -- Sell units of one crop to the AquaTerra Reserve (all when units is not given), within the daily cap.
      SELECT units INTO v_have FROM aquaterra_farm_barn WHERE email = me AND crop = v_crop FOR UPDATE;
      IF coalesce(v_have, 0) < 1 THEN RAISE EXCEPTION 'nothing'; END IF;
      v_units := CASE WHEN coalesce(req->>'units', '') ~ '^[0-9]' AND length(req->>'units') <= 12 AND (req->>'units') !~ '[^0-9]'
        THEN (req->>'units')::bigint ELSE v_have END;
      IF v_units < 1 OR v_units > v_have THEN RAISE EXCEPTION 'units'; END IF;
      v_price := aquaterra_farm_price(v_crop);
      IF v_price <= 0 THEN RAISE EXCEPTION 'too_little'; END IF;
      -- the daily cap counts paid TIDE and the credit not paid yet
      v_tide := COALESCE((SELECT sum(tide) FROM aquaterra_farm_log
        WHERE email = me AND kind = 'reserve' AND at >= (today::timestamp AT TIME ZONE 'utc')), 0);
      v_qty := v_units;
      v_units := least(v_units, floor(greatest(0, aquaterra_farm_law('farm_reserve_cap') - v_tide
        - COALESCE((SELECT carry FROM aquaterra_farm_credit WHERE email = me), 0)) / v_price)::bigint);
      IF v_units < 1 THEN RAISE EXCEPTION 'cap'; END IF;
      -- Fractions of a TIDE (cents, two decimals) are kept on the resident Reserve credit and paid once they make a whole TIDE.
      SELECT floor((COALESCE((SELECT carry FROM aquaterra_farm_credit WHERE email = me FOR UPDATE), 0) + v_units * v_price) * 100) / 100.0 INTO v_price;
      v_tide := floor(v_price)::bigint;
      INSERT INTO aquaterra_farm_credit (email, carry) VALUES (me, v_price - v_tide)
        ON CONFLICT (email) DO UPDATE SET carry = EXCLUDED.carry;
      UPDATE aquaterra_farm_barn SET units = units - v_units WHERE email = me AND crop = v_crop;
      IF v_tide > 0 THEN
        PERFORM aquaterra_arc_pay('treasury', me, v_tide, 'income', NULL, 'Farm: sold ' || v_units || ' ' || v_crop || ' to the Reserve', me,
          'farm:reserve:' || me || ':' || extract(epoch FROM clock_timestamp()));
      END IF;
      INSERT INTO aquaterra_farm_log (email, kind, crop, units, tide) VALUES (me, 'reserve', v_crop, v_units, v_tide);
      res := jsonb_build_object('sold', v_units, 'crop', v_crop, 'tide', v_tide, 'carry', round(v_price - v_tide, 2),
        'taxPct', COALESCE((SELECT value FROM aquaterra_gov_params WHERE key = 'income_tax_pct'), 0));

    ELSIF act = 'order' THEN
      v_side := req->>'side';
      IF v_side IS NULL OR v_side NOT IN ('buy', 'sell') THEN RAISE EXCEPTION 'side'; END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_crops WHERE key = v_crop) THEN RAISE EXCEPTION 'crop'; END IF;
      v_txt := coalesce(req->>'price', '');
      IF v_txt !~ '^[0-9]' OR v_txt ~ '[^0-9.]' OR v_txt ~ '[.].*[.]' OR length(v_txt) > 9 THEN RAISE EXCEPTION 'price'; END IF;
      v_price := round(v_txt::numeric, 2);
      IF v_price < 0.01 OR v_price > 100000 THEN RAISE EXCEPTION 'price'; END IF;
      v_qty := CASE WHEN coalesce(req->>'qty', '') ~ '^[0-9]' AND length(req->>'qty') <= 9 AND (req->>'qty') !~ '[^0-9]' THEN (req->>'qty')::bigint END;
      IF v_qty IS NULL OR v_qty < 1 OR v_qty > 10000000 THEN RAISE EXCEPTION 'units'; END IF;
      IF (SELECT count(*) FROM aquaterra_farm_orders WHERE email = me AND status = 'open') >= aquaterra_farm_law('farm_max_orders') THEN
        RAISE EXCEPTION 'too_many';
      END IF;
      IF v_side = 'sell' THEN
        UPDATE aquaterra_farm_barn SET units = units - v_qty WHERE email = me AND crop = v_crop AND units >= v_qty;
        IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
        INSERT INTO aquaterra_farm_orders (email, side, crop, price, qty, qty_left) VALUES (me, 'sell', v_crop, v_price, v_qty, v_qty) RETURNING id INTO oid;
      ELSE
        v_tide := ceil(v_qty * v_price)::bigint;
        IF aquaterra_arc_free(me) < v_tide THEN RAISE EXCEPTION 'insufficient'; END IF;
        INSERT INTO aquaterra_farm_orders (email, side, crop, price, qty, qty_left, escrow) VALUES (me, 'buy', v_crop, v_price, v_qty, v_qty, v_tide) RETURNING id INTO oid;
        PERFORM aquaterra_arc_pay(me, 'farm:escrow', v_tide, 'farm_escrow', NULL, 'Harvest Market: buy order ' || oid, me, 'farm:escrow:' || oid);
      END IF;
      v_n := aquaterra_farm_match(oid);
      res := jsonb_build_object('orderId', oid, 'fills', v_n, 'book', aquaterra_farm_book(v_crop),
        'status', (SELECT status FROM aquaterra_farm_orders WHERE id = oid));

    ELSIF act = 'cancel' THEN
      oid := CASE WHEN coalesce(req->>'orderId', '') ~ '^[0-9]' AND length(req->>'orderId') <= 15 AND (req->>'orderId') !~ '[^0-9]' THEN (req->>'orderId')::bigint END;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_farm_orders WHERE id = oid AND email = me AND status = 'open') THEN RAISE EXCEPTION 'not_found'; END IF;
      PERFORM aquaterra_farm_close(oid, 'cancelled');
      res := jsonb_build_object('cancelled', oid);

    ELSE
      RAISE EXCEPTION 'action';
    END IF;

    IF act IN ('market', 'me', 'plant', 'harvest', 'clear', 'reserve', 'order', 'cancel') THEN
      res := res || jsonb_build_object(
        'crops', (SELECT jsonb_agg(jsonb_build_object('key', c.key, 'group', c.grp, 'water', c.water, 'source', c.source, 'hours', c.hours,
            'seedPerTile', round(c.seed_per_tile * aquaterra_farm_law('farm_seed_pct') / 100.0, 4), 'yieldPerTile', c.yield_per_tile,
            'price', aquaterra_farm_price(c.key),
            'bid', (SELECT max(price) FROM aquaterra_farm_orders WHERE crop = c.key AND side = 'buy' AND status = 'open'),
            'ask', (SELECT min(price) FROM aquaterra_farm_orders WHERE crop = c.key AND side = 'sell' AND status = 'open'),
            'last', (SELECT price FROM aquaterra_farm_trades WHERE crop = c.key ORDER BY id DESC LIMIT 1),
            'volume', COALESCE((SELECT sum(qty) FROM aquaterra_farm_trades WHERE crop = c.key AND at > now() - interval '1 day'), 0))
          ORDER BY c.sort) FROM aquaterra_crops c),
        'laws', jsonb_build_object('marketTaxPct', aquaterra_farm_law('farm_market_tax_pct'), 'reserveCap', aquaterra_farm_law('farm_reserve_cap'),
          'wiltHours', aquaterra_farm_law('farm_wilt_hours'), 'maxOrders', aquaterra_farm_law('farm_max_orders'),
          'incomeTaxPct', aquaterra_farm_law('income_tax_pct')),
        'fields', (SELECT count(*) FROM aquaterra_farm_fields), 'farmers', (SELECT count(DISTINCT owner) FROM aquaterra_farm_fields));
    END IF;
    IF me IS NOT NULL AND act <> 'book' THEN
      res := res || jsonb_build_object(
        'plots', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', p.id, 'address', p.address, 'district', p.district, 'tiles', p.tiles,
            'water', aquaterra_farm_water(p.id), 'block', aquaterra_farm_block(p.id),
            'field', CASE WHEN ff.plot_id IS NOT NULL AND ff.owner = me THEN jsonb_build_object('crop', ff.crop, 'units', ff.units, 'plantedAt', ff.planted_at,
              'readyAt', ff.ready_at, 'wiltsAt', ff.ready_at + make_interval(hours => aquaterra_farm_law('farm_wilt_hours')::int)) END)
            ORDER BY (ff.plot_id IS NULL), (aquaterra_farm_block(p.id) IS NOT NULL), ff.ready_at, p.id)
          FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id LEFT JOIN aquaterra_farm_fields ff ON ff.plot_id = p.id
          WHERE o.owner = me), '[]'::jsonb),
        'barn', COALESCE((SELECT jsonb_agg(jsonb_build_object('crop', b.crop, 'units', b.units, 'price', aquaterra_farm_price(b.crop),
            'value', floor(b.units * aquaterra_farm_price(b.crop))) ORDER BY b.crop) FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0), '[]'::jsonb),
        'orders', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', o.id, 'side', o.side, 'crop', o.crop, 'price', o.price, 'qty', o.qty,
            'left', o.qty_left, 'at', o.created_at) ORDER BY o.id DESC) FROM aquaterra_farm_orders o WHERE o.email = me AND o.status = 'open'), '[]'::jsonb),
        'log', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', l.kind, 'crop', l.crop, 'units', l.units, 'tide', l.tide, 'at', l.at) ORDER BY l.id DESC)
          FROM (SELECT * FROM aquaterra_farm_log WHERE email = me ORDER BY id DESC LIMIT 20) l), '[]'::jsonb),
        'reserveCarry', COALESCE((SELECT round(carry, 2) FROM aquaterra_farm_credit WHERE email = me), 0),
        'reserveToday', COALESCE((SELECT sum(tide) FROM aquaterra_farm_log WHERE email = me AND kind = 'reserve' AND at >= (today::timestamp AT TIME ZONE 'utc')), 0),
        'balance', aquaterra_balance(me), 'free', aquaterra_arc_free(me));
    END IF;
    RETURN jsonb_build_object('ok', true) || res;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM,
      'status', CASE SQLERRM WHEN 'not_found' THEN 404 ELSE 400 END);
  END;
END $fn$;

SELECT jsonb_array_length(aquaterra_farm('{"action":"career"}'::jsonb)->'ranks') AS ranks, jsonb_array_length(aquaterra_farm('{"action":"career"}'::jsonb)->'cards') AS cards, (SELECT count(*) FROM aquaterra_career_best) AS best_rows, position('aquaterra_rank_of(r.email)' IN pg_get_functiondef('aquaterra_residents(jsonb)'::regprocedure)) > 0 AS residents_rank;