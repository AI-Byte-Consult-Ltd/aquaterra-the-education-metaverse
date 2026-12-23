-- AquaTerra 1.8.0: gathering in the forest and cooking at home (idea by Bex, approved by Alexander, 2026-12-23).
-- Safe to run again. Run after farm.sql, decor.sql, landdrive.sql, firstday.sql and resale.sql. After a new run of farm.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Every UTC day a resident has six finds: two mushrooms, two berries, two nuts. The map shows them among the trees near
--    home; the server only knows which of the six are taken. Free, never for sale.
--  * A dish takes finds and harvest from the own storehouse. It makes no Tide and cannot be sold. The cook puts it on the own table or
--    takes it to a neighbour (one plate a day to one neighbour), who hears about it.
--  * Twelve recipes make the cookbook. The first time it is full the cook gets the Kitchen garden, a decoration without income, not for sale.
--  * Actions on the farm webhook: forage {session} | gather {id: 0..5} | cook {item} | dishkeep {id} | dishgive {id, plotId}.

INSERT INTO aquaterra_decor_items (key, price, bonus_pct, tier, sort, prize, resale) VALUES ('kitchengarden', 100, 0, 3, 27, true, false)
ON CONFLICT (key) DO UPDATE SET bonus_pct = 0, tier = 3, sort = 27, prize = true, resale = false;

CREATE TABLE IF NOT EXISTS aquaterra_forage_taken (
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  day date NOT NULL,
  slot int NOT NULL CHECK (slot BETWEEN 0 AND 5),
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, day, slot)
);
CREATE TABLE IF NOT EXISTS aquaterra_forage_bag (
  email text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('mushroom', 'berries', 'nuts')),
  units int NOT NULL DEFAULT 0 CHECK (units >= 0),
  PRIMARY KEY (email, kind)
);
CREATE TABLE IF NOT EXISTS aquaterra_recipes (key text PRIMARY KEY, sort int NOT NULL, finds jsonb NOT NULL, crops jsonb NOT NULL);
INSERT INTO aquaterra_recipes (key, sort, finds, crops) VALUES
  ('foresttea',     1, '{"berries": 1}',  '{"tea": 2}'),
  ('mushroomsalad', 2, '{"mushroom": 2}', '{"tomato": 2}'),
  ('forestsoup',    3, '{"mushroom": 2}', '{"potato": 3, "carrot": 2}'),
  ('pancakes',      4, '{"berries": 2}',  '{"wheat": 3}'),
  ('nutbread',      5, '{"nuts": 2}',     '{"wheat": 5}'),
  ('berrypie',      6, '{"berries": 3}',  '{"wheat": 4, "apple": 1}'),
  ('nutcookies',    7, '{"nuts": 3}',     '{"wheat": 3}'),
  ('mushroomrice',  8, '{"mushroom": 3}', '{"rice": 3}'),
  ('berryjam',      9, '{"berries": 4}',  '{"grape": 2}'),
  ('sweetnuts',    10, '{"nuts": 3}',     '{"orange": 1}'),
  ('foreststew',   11, '{"mushroom": 3}', '{"pumpkin": 2, "carrot": 2}'),
  ('berrycake',    12, '{"berries": 4, "nuts": 1}', '{"wheat": 3, "strawberry": 2}')
ON CONFLICT (key) DO UPDATE SET sort = EXCLUDED.sort, finds = EXCLUDED.finds, crops = EXCLUDED.crops;

CREATE TABLE IF NOT EXISTS aquaterra_dishes (
  id bigserial PRIMARY KEY,
  cook text NOT NULL REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  dish text NOT NULL REFERENCES aquaterra_recipes (key),
  cooked_at timestamptz NOT NULL DEFAULT now(),
  -- whose table it stands on; null: still in the kitchen of the cook
  eater text REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  served_at timestamptz
);
CREATE INDEX IF NOT EXISTS aquaterra_dishes_cook ON aquaterra_dishes (cook, dish);
CREATE INDEX IF NOT EXISTS aquaterra_dishes_eater ON aquaterra_dishes (eater, served_at DESC);
CREATE TABLE IF NOT EXISTS aquaterra_cookbooks (email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE, at timestamptz NOT NULL DEFAULT now());

-- The six finds of a day: every kind twice, in an order that changes from day to day and from resident to resident.
CREATE OR REPLACE FUNCTION aquaterra_forage_kind(who text, d date, slot int) RETURNS text LANGUAGE sql IMMUTABLE AS $fn$
  SELECT k FROM (SELECT k, row_number() OVER (ORDER BY md5(who || d::text || i)) - 1 AS n
    FROM unnest(ARRAY['mushroom', 'mushroom', 'berries', 'berries', 'nuts', 'nuts']) WITH ORDINALITY AS u(k, i)) q WHERE q.n = slot
$fn$;

-- The nearest neighbours in the districts where I own land, those I have not treated today.
CREATE OR REPLACE FUNCTION aquaterra_forage_neighbours(who text, only_plot int DEFAULT NULL) RETURNS TABLE (plot_id int, owner text, address text) LANGUAGE sql STABLE AS $fn$
  WITH mine AS (SELECT p.district, p.ax, p.ay FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = who AND p.isle >= 0),
  near AS (SELECT DISTINCT ON (o.owner) o.plot_id, o.owner, p.address, min((p.ax - m.ax) ^ 2 + (p.ay - m.ay) ^ 2) AS far
    FROM mine m JOIN aquaterra_plots p ON p.district = m.district JOIN aquaterra_plot_owners o ON o.plot_id = p.id JOIN aquaterra_players y ON y.email = o.owner
    WHERE o.owner <> who AND (only_plot IS NULL OR o.plot_id = only_plot)
      AND NOT EXISTS (SELECT 1 FROM aquaterra_dishes d WHERE d.cook = who AND d.eater = o.owner AND d.served_at >= (now() AT TIME ZONE 'UTC')::date AT TIME ZONE 'UTC')
    GROUP BY o.plot_id, o.owner, p.address ORDER BY o.owner, far, o.plot_id)
  SELECT n.plot_id, n.owner, n.address FROM near n ORDER BY n.far, n.plot_id LIMIT 6
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_forage(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := coalesce(req->>'action', ''); me text; today date := (now() AT TIME ZONE 'UTC')::date; v_id bigint; r aquaterra_recipes; d aquaterra_dishes;
  k text; v text; n int; res jsonb := '{}'::jsonb; nb record;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_id := CASE WHEN req->>'id' ~ '^[0-9]{1,15}\Z' THEN (req->>'id')::bigint END;
  BEGIN
    PERFORM 1 FROM aquaterra_players WHERE email = me FOR NO KEY UPDATE;
    IF act = 'gather' THEN
      IF v_id IS NULL OR v_id > 5 THEN RAISE EXCEPTION 'not_found'; END IF;
      INSERT INTO aquaterra_forage_taken (email, day, slot) VALUES (me, today, v_id::int) ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN RAISE EXCEPTION 'taken'; END IF;
      k := aquaterra_forage_kind(me, today, v_id::int);
      INSERT INTO aquaterra_forage_bag (email, kind, units) VALUES (me, k, 1) ON CONFLICT (email, kind) DO UPDATE SET units = aquaterra_forage_bag.units + 1;
      res := jsonb_build_object('got', k);

    ELSIF act = 'cook' THEN
      SELECT * INTO r FROM aquaterra_recipes WHERE key = req->>'item';
      IF r.key IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      FOR k, v IN SELECT * FROM jsonb_each_text(r.finds) LOOP
        UPDATE aquaterra_forage_bag SET units = units - v::int WHERE email = me AND kind = k AND units >= v::int;
        IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
      END LOOP;
      FOR k, v IN SELECT * FROM jsonb_each_text(r.crops) LOOP
        UPDATE aquaterra_farm_barn SET units = units - v::int WHERE email = me AND crop = k AND units >= v::int;
        IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
      END LOOP;
      INSERT INTO aquaterra_dishes (cook, dish) VALUES (me, r.key) RETURNING id INTO v_id;
      res := jsonb_build_object('cooked', v_id);
      SELECT count(DISTINCT dish) INTO n FROM aquaterra_dishes WHERE cook = me;
      IF n >= (SELECT count(*) FROM aquaterra_recipes) THEN
        INSERT INTO aquaterra_cookbooks (email) VALUES (me) ON CONFLICT DO NOTHING;
        IF FOUND THEN
          INSERT INTO aquaterra_decor_owned (email, item) VALUES (me, 'kitchengarden');
          INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (me, 'gift', 'Full cookbook: kitchen garden');
          res := res || jsonb_build_object('garden', true);
        END IF;
      END IF;

    ELSIF act IN ('dishkeep', 'dishgive') THEN
      SELECT * INTO d FROM aquaterra_dishes WHERE id = v_id AND cook = me AND eater IS NULL FOR UPDATE;
      IF d.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF act = 'dishkeep' THEN
        UPDATE aquaterra_dishes SET eater = me, served_at = now() WHERE id = d.id;
        res := jsonb_build_object('kept', d.id);
      ELSE
        SELECT * INTO nb FROM aquaterra_forage_neighbours(me, CASE WHEN req->>'plotId' ~ '^[0-9]{1,9}\Z' THEN (req->>'plotId')::int ELSE -1 END);
        IF nb.owner IS NULL THEN RAISE EXCEPTION 'neighbour'; END IF;
        UPDATE aquaterra_dishes SET eater = nb.owner, served_at = now() WHERE id = d.id;
        PERFORM aquaterra_notice(nb.owner, 'dish', format('%s left a plate on your table. Open the Kitchen to see it.', aquaterra_name(me)));
        res := jsonb_build_object('given', d.id, 'to', aquaterra_name(nb.owner));
      END IF;
    ELSIF act <> 'forage' THEN
      RAISE EXCEPTION 'action';
    END IF;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', CASE SQLERRM WHEN 'not_found' THEN 404 ELSE 400 END);
  END;

  RETURN jsonb_build_object('ok', true, 'day', today,
    'finds', (SELECT jsonb_agg(jsonb_build_object('slot', s, 'kind', aquaterra_forage_kind(me, today, s),
        'taken', EXISTS (SELECT 1 FROM aquaterra_forage_taken t WHERE t.email = me AND t.day = today AND t.slot = s)) ORDER BY s) FROM generate_series(0, 5) s),
    'bag', (SELECT jsonb_object_agg(q.kind, COALESCE((SELECT units FROM aquaterra_forage_bag b WHERE b.email = me AND b.kind = q.kind), 0)) FROM unnest(ARRAY['mushroom', 'berries', 'nuts']) q(kind)),
    'recipes', (SELECT jsonb_agg(jsonb_build_object('key', c.key, 'finds', c.finds, 'crops', c.crops,
        'done', EXISTS (SELECT 1 FROM aquaterra_dishes x WHERE x.cook = me AND x.dish = c.key)) ORDER BY c.sort) FROM aquaterra_recipes c),
    'barn', COALESCE((SELECT jsonb_object_agg(b.crop, b.units) FROM aquaterra_farm_barn b WHERE b.email = me AND b.units > 0
        AND EXISTS (SELECT 1 FROM aquaterra_recipes c WHERE c.crops ? b.crop)), '{}'::jsonb),
    'ready', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', x.id, 'dish', x.dish) ORDER BY x.id) FROM (
        SELECT * FROM aquaterra_dishes WHERE cook = me AND eater IS NULL ORDER BY id DESC LIMIT 12) x), '[]'::jsonb),
    'table', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', x.id, 'dish', x.dish, 'from', CASE WHEN x.cook <> me THEN aquaterra_name(x.cook) END) ORDER BY x.served_at DESC) FROM (
        SELECT * FROM aquaterra_dishes WHERE eater = me AND served_at > now() - interval '7 days' ORDER BY served_at DESC LIMIT 12) x), '[]'::jsonb),
    'neighbours', COALESCE((SELECT jsonb_agg(jsonb_build_object('plotId', b.plot_id, 'name', aquaterra_name(b.owner), 'address', b.address)) FROM aquaterra_forage_neighbours(me) b), '[]'::jsonb),
    'garden', EXISTS (SELECT 1 FROM aquaterra_cookbooks WHERE email = me)) || res;
END $fn$;

-- Route the actions from the farm webhook; the line must be found exactly once.
DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure); a text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF position('aquaterra_forage(req)' IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'forage: anchor not found once'; END IF;
  EXECUTE replace(def, a, '-- Forest and kitchen: server/forage/forage.sql, same webhook.' || chr(10)
    || '  IF act IN (''forage'', ''gather'', ''cook'', ''dishkeep'', ''dishgive'') THEN RETURN aquaterra_forage(req); END IF;' || chr(10) || '  ' || a);
END $do$;
