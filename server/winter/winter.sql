-- AquaTerra 1.7.1: the winter holidays (approved by Alexander 2026-12-22). One-off migration, safe to run again.
-- Run after farm.sql, growth.sql, industry.sql and rewards.sql. After a new run of any of them run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Switch: UPDATE aquaterra_winter SET enabled = false;  the app and the site drop the theme on their next start.
--  * Until ends_at (end of 5 January 2027, UTC) every resident may open one gift of `gift` Tide from the Reserve.
--  * Fir trees: a crop of the season with the balance of every common land crop (24 h, a harvest worth twice the
--    seed). Its source is season, so city orders, harvest orders and projects never ask for it; it can be planted only
--    while the holidays are on, and harvested and sold at any time.

CREATE TABLE IF NOT EXISTS aquaterra_winter (
  one boolean PRIMARY KEY DEFAULT true CHECK (one),
  enabled boolean NOT NULL DEFAULT true,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  gift bigint NOT NULL CHECK (gift >= 0)
);
INSERT INTO aquaterra_winter (starts_at, ends_at, gift) VALUES ('2026-12-20 00:00+00', '2027-01-06 00:00+00', 50) ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_winter_gifts (
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  year int NOT NULL,
  amount bigint NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, year)
);

CREATE OR REPLACE FUNCTION aquaterra_winter_on() RETURNS boolean LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT enabled AND now() >= starts_at AND now() < ends_at FROM aquaterra_winter), false) $fn$;

INSERT INTO aquaterra_crops (key, grp, hours, seed_per_tile, yield_per_tile, price, sort, water, source) VALUES
  ('pine', 'plantation', 24, 0.60, 1, 1.20, 53, false, 'season')
ON CONFLICT (key) DO NOTHING;

-- winter: is the theme on, and my gift | wintergift: open it. Reached through aquaterra_farm.
CREATE OR REPLACE FUNCTION aquaterra_winter_api(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; w aquaterra_winter; y int; v_paid bigint;
BEGIN
  SELECT * INTO w FROM aquaterra_winter;
  y := extract(year FROM w.starts_at)::int;
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT s.email INTO me FROM aquaterra_sessions s
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF req->>'action' = 'wintergift' THEN
    IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
    BEGIN
      IF NOT aquaterra_winter_on() OR w.gift < 1 THEN RAISE EXCEPTION 'over'; END IF;
      -- the primary key lets only one of two taps through
      INSERT INTO aquaterra_winter_gifts (email, year, amount) VALUES (me, y, w.gift) ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN RAISE EXCEPTION 'claimed'; END IF;
      v_paid := aquaterra_reward_pay(me, w.gift, 'winter_gift', 'Winter holidays gift', 'winter:' || y || ':' || me);
      IF v_paid < 1 THEN RAISE EXCEPTION 'treasury_empty'; END IF;
    EXCEPTION WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 400);
    END;
  END IF;
  RETURN jsonb_build_object('ok', true, 'on', aquaterra_winter_on(), 'endsAt', w.ends_at, 'gift', w.gift, 'paid', v_paid,
    'claimed', CASE WHEN me IS NOT NULL THEN EXISTS (SELECT 1 FROM aquaterra_winter_gifts g WHERE g.email = me AND g.year = y) END);
END $fn$;

-- Hook the live functions: only these lines change, each must be found exactly once.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_farm(jsonb)', '-- Careers and ventures: server/career/career.sql, same webhook.',
      '-- Winter holidays: server/winter/winter.sql, same webhook.' || chr(10)
      || '  IF act IN (''winter'', ''wintergift'') THEN RETURN aquaterra_winter_api(req); END IF;' || chr(10)
      || '  -- Careers and ventures: server/career/career.sql, same webhook.', 'aquaterra_winter_api'),
    (2, 'aquaterra_farm(jsonb)', 'WHERE key = v_crop AND source = ''farm'')',
      'WHERE key = v_crop AND (source = ''farm'' OR (source = ''season'' AND aquaterra_winter_on())))', 'source = ''season'' AND'),
    (3, 'aquaterra_farm(jsonb)', '''source'', c.source,',
      '''source'', CASE WHEN c.source = ''season'' AND aquaterra_winter_on() THEN ''farm'' ELSE c.source END,', 'THEN ''farm'' ELSE c.source'),
    (4, 'aquaterra_farm_plus(jsonb)', 'WHERE key = req->>''crop'' AND source = ''farm'';',
      'WHERE key = req->>''crop'' AND (source = ''farm'' OR (source = ''season'' AND aquaterra_winter_on()));', 'aquaterra_winter_on'),
    (5, 'aquaterra_industry(jsonb)', 'WHERE c.source <> ''farm'')', 'WHERE c.source NOT IN (''farm'', ''season''))', '''season''')
  ) AS x(i, fn, a, b, done) ORDER BY i LOOP
    IF to_regprocedure(r.fn) IS NULL THEN
      IF r.i = 5 THEN CONTINUE; END IF;   -- industry is not installed (tests)
      RAISE EXCEPTION 'winter: % is missing', r.fn;
    END IF;
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'winter: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
