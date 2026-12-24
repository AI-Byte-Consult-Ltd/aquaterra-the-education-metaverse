-- AquaTerra 1.8.2: seaweed. The sea feeds the land. One-off migration (never per request). Safe to run again.
-- Run after growth.sql (and craft.sql when the Workshop is installed). After a new run of farm.sql or growth.sql run it again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Seaweed (key kelp) grows on ropes on water plots: 8 hours, the quickest and cheapest crop of the sea. Same balance
--    as every sea crop: seed = hours / 96 Tide a tile, a harvest is worth about twice the seed.
--  * Feed: seaweed from the storehouse feeds a growing land field once. Its harvest grows by farm_feed_pct percent of
--    the normal yield. The seaweed it takes is worth farm_feed_cost_pct percent of the extra harvest (at the plain
--    Reserve prices), so feeding always pays and dear crops take more. Land needs the sea: residents without water
--    plots buy seaweed on the City Market.
--  * Workshop: sushi (rice, seaweed, fish) and sea soap (seaweed, lavender), about 35 percent above their inputs.
--  * City orders, harvest orders, Market News and the merchant Zahir take any sea crop, so they ask for it by themselves.

INSERT INTO aquaterra_crops (key, grp, hours, seed_per_tile, yield_per_tile, price, sort, water, source) VALUES
  ('kelp', 'sea', 8, 0.083, 2, 0.08, 59, true, 'farm'),
  ('sushi', 'crafted', 1, 0, 0, 2.45, 210, false, 'craft'),
  ('soap', 'crafted', 1, 0, 0, 2.50, 211, false, 'craft')
ON CONFLICT (key) DO NOTHING;

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('farm_feed_pct', 20, 0, 100, 'Farms: extra harvest of a land field fed with seaweed, %'),
  ('farm_feed_cost_pct', 50, 0, 100, 'Farms: seaweed a feeding takes, % of the value of the extra harvest')
ON CONFLICT (key) DO NOTHING;

DO $do$
BEGIN
  IF to_regclass('aquaterra_craft_recipes') IS NULL THEN RETURN; END IF;
  INSERT INTO aquaterra_craft_recipes (key, era, inputs, sort) VALUES
    ('sushi', 1, '{"rice": 10, "kelp": 4, "fish": 1}', 10),
    ('soap', 1, '{"kelp": 8, "lavender": 4}', 11)
  ON CONFLICT (key) DO NOTHING;
END $do$;

-- fed_pct: fed with seaweed. hired_pct: a hired crew helped (server/city/crews.sql). Both are already in units.
ALTER TABLE aquaterra_farm_fields ADD COLUMN IF NOT EXISTS fed_pct int NOT NULL DEFAULT 0;
ALTER TABLE aquaterra_farm_fields ADD COLUMN IF NOT EXISTS hired_pct int NOT NULL DEFAULT 0;

-- Units a growing field gets on top when its harvest rises by pct percent of the normal yield.
CREATE OR REPLACE FUNCTION aquaterra_farm_extra(f aquaterra_farm_fields, pct numeric) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, ceil(aquaterra_farm_yield(f.crop, p.tiles) * (100 + f.bonus_pct + f.fed_pct + f.hired_pct + pct) / 100.0) - f.units)::bigint
  FROM aquaterra_plots p WHERE p.id = f.plot_id
$fn$;

-- What feeding a field takes and gives: {kelp, extra}. Null when it cannot be fed.
CREATE OR REPLACE FUNCTION aquaterra_farm_feed_quote(f aquaterra_farm_fields) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('kelp', greatest(1, ceil(x.extra * c.price * aquaterra_farm_law('farm_feed_cost_pct') / 100.0 / k.price))::bigint, 'extra', x.extra)
  FROM aquaterra_crops c, aquaterra_crops k, (SELECT aquaterra_farm_extra(f, aquaterra_farm_law('farm_feed_pct')) AS extra) x
  WHERE c.key = f.crop AND k.key = 'kelp' AND NOT c.water AND f.fed_pct = 0 AND f.ready_at > now() AND x.extra > 0
$fn$;

-- feed {plotId?}: one field, or every growing land field of mine as far as the seaweed goes, dearest harvest first.
CREATE OR REPLACE FUNCTION aquaterra_farm_feed(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; pid int; f aquaterra_farm_fields; q jsonb; v_have bigint; v_kelp bigint; v_used bigint := 0; v_extra bigint := 0; v_n int := 0; v_open int := 0;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF req ? 'plotId' THEN
    IF req->>'plotId' ~ '[^0-9]' OR length(req->>'plotId') NOT BETWEEN 1 AND 9 THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404); END IF;
    pid := (req->>'plotId')::int;
  END IF;
  SELECT units INTO v_have FROM aquaterra_farm_barn WHERE email = me AND crop = 'kelp' FOR UPDATE;
  v_have := COALESCE(v_have, 0);
  FOR f IN SELECT ff.* FROM aquaterra_farm_fields ff JOIN aquaterra_plot_owners o ON o.plot_id = ff.plot_id AND o.owner = me JOIN aquaterra_crops c ON c.key = ff.crop
      WHERE ff.owner = me AND (pid IS NULL OR ff.plot_id = pid) ORDER BY ff.units * c.price DESC, ff.plot_id FOR UPDATE OF ff LOOP
    q := aquaterra_farm_feed_quote(f);
    CONTINUE WHEN q IS NULL;
    v_open := v_open + 1;
    v_kelp := (q->>'kelp')::bigint;
    CONTINUE WHEN v_used + v_kelp > v_have;
    UPDATE aquaterra_farm_fields SET units = units + (q->>'extra')::bigint, fed_pct = aquaterra_farm_law('farm_feed_pct')::int WHERE plot_id = f.plot_id;
    INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id, units) VALUES (me, 'feed', f.crop, f.plot_id, v_kelp);
    v_used := v_used + v_kelp; v_extra := v_extra + (q->>'extra')::bigint; v_n := v_n + 1;
  END LOOP;
  IF v_n = 0 THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE WHEN v_open > 0 THEN 'nothing' ELSE 'not_found' END, 'status', 400);
  END IF;
  UPDATE aquaterra_farm_barn SET units = units - v_used WHERE email = me AND crop = 'kelp';
  RETURN aquaterra_farm(jsonb_build_object('action', 'me', 'session', req->>'session')) || jsonb_build_object('fed', v_n, 'kelpUsed', v_used, 'extra', v_extra);
END $fn$;

-- Hooks into the live functions: each line must be found exactly once.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    -- a neighbour planted later must not swallow the feeding
    (1, 'aquaterra_farm_group(text)', '(100 + v_pct) / 100.0', '(100 + v_pct + f.fed_pct + f.hired_pct) / 100.0', 'f.fed_pct'),
    (2, 'aquaterra_farm(jsonb)', '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN',
      '  -- Seaweed feeds a field: server/farm/seaweed.sql, same webhook.' || chr(10)
      || '  IF act = ''feed'' THEN RETURN aquaterra_farm_feed(req); END IF;' || chr(10)
      || '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN', 'aquaterra_farm_feed(req)'),
    (3, 'aquaterra_farm(jsonb)', '''bonusPct'', ff.bonus_pct,', '''bonusPct'', ff.bonus_pct, ''fedPct'', ff.fed_pct, ''feed'', aquaterra_farm_feed_quote(ff),', 'aquaterra_farm_feed_quote')
  ) AS x(i, fn, a, b, done) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'seaweed: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
