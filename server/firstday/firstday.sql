-- AquaTerra 1.7.4: the first minutes of a new resident (approved by Alexander, 2026-12-22). One-off migration, safe to run
-- again. Run after farm.sql, growth.sql, chest.sql, spawn.sql, onboard.sql, spend.sql and landdrive.sql (it adds the
-- prize column of decor).
-- After a new run of farm.sql run this file again (the action is hooked into aquaterra_farm).
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text, no apostrophes in comments.
--
--  * Action firstday on the farm webhook says what a newcomer does next, one step at a time, from the real tables:
--    plot (with one plot NICS picks for them) -> plant -> grow -> harvest -> sell -> again (a second field) -> done.
--    Buying, planting, harvesting and selling go through the usual actions at the usual prices.
--  * The very first field of a resident ripens in first_field_minutes, once in a life. Rare crops keep their time.
--  * The second daily chest of a resident (on any later day) also holds a piece of decor. It is never sold.
--  * Switches: UPDATE aquaterra_gov_params SET value = 0 WHERE key IN ('first_field_minutes', 'second_chest_gift');

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('first_field_minutes', 5, 0, 1440, 'Farms: minutes the very first field of a resident needs (0 = as every field)'),
  ('second_chest_gift', 1, 0, 1, 'Rewards: a firefly tree in the second daily chest (1) or not (0)')
ON CONFLICT (key) DO NOTHING;

-- ------------------------------------------------------------------ the first field

CREATE TABLE IF NOT EXISTS aquaterra_first_field (
  email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  plot_id int NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

-- plant and plantall both write the field before their log row, so a resident without a log row has never planted
CREATE OR REPLACE FUNCTION aquaterra_first_field_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE m numeric := aquaterra_farm_law('first_field_minutes');
BEGIN
  IF m <= 0 OR (SELECT rare FROM aquaterra_crops WHERE key = NEW.crop)
     OR EXISTS (SELECT 1 FROM aquaterra_farm_log WHERE email = NEW.owner AND kind = 'plant') THEN RETURN NEW; END IF;
  INSERT INTO aquaterra_first_field (email, plot_id) VALUES (NEW.owner, NEW.plot_id) ON CONFLICT DO NOTHING;
  IF FOUND THEN NEW.ready_at := least(NEW.ready_at, now() + m * interval '1 minute'); END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_first_field ON aquaterra_farm_fields;
CREATE TRIGGER aquaterra_first_field BEFORE INSERT ON aquaterra_farm_fields
  FOR EACH ROW EXECUTE FUNCTION aquaterra_first_field_tg();

-- ------------------------------------------------------------------ the gift of the second chest

INSERT INTO aquaterra_decor_items (key, price, bonus_pct, tier, sort, prize) VALUES
  ('fireflytree', 60, 5, 1, 26, true)
ON CONFLICT (key) DO UPDATE SET price = EXCLUDED.price, bonus_pct = EXCLUDED.bonus_pct, tier = EXCLUDED.tier, sort = EXCLUDED.sort, prize = true;

CREATE TABLE IF NOT EXISTS aquaterra_chest_gifts (
  email text PRIMARY KEY REFERENCES aquaterra_players (email) ON DELETE CASCADE,
  item text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION aquaterra_chest_gift_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  IF aquaterra_farm_law('second_chest_gift') < 1
     OR NOT EXISTS (SELECT 1 FROM aquaterra_daily_chests WHERE email = NEW.email AND day < NEW.day) THEN RETURN NULL; END IF;
  BEGIN
    INSERT INTO aquaterra_chest_gifts (email, item) VALUES (NEW.email, 'fireflytree') ON CONFLICT DO NOTHING;
    IF FOUND THEN
      INSERT INTO aquaterra_decor_owned (email, item) VALUES (NEW.email, 'fireflytree');
      INSERT INTO aquaterra_decor_log (email, kind, what) VALUES (NEW.email, 'gift', 'Second daily chest: firefly tree');
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'chest gift: %', SQLERRM;  -- the chest itself always opens
  END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_chest_gift ON aquaterra_daily_chests;
CREATE TRIGGER aquaterra_chest_gift AFTER INSERT ON aquaterra_daily_chests
  FOR EACH ROW EXECUTE FUNCTION aquaterra_chest_gift_tg();

-- ------------------------------------------------------------------ what a newcomer does next

-- The plot NICS shows: free, on land, good for a field, in the district where the resident stands (land is sold only
-- there), the largest the wallet pays for. price here is all the buyer pays: the land and the deal duty. skip: plots already looked at.
CREATE OR REPLACE FUNCTION aquaterra_first_plot(who text, skip int[]) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', p.id, 'address', p.address, 'district', p.district, 'tiles', p.tiles, 'price', p.price + t.duty)
  FROM aquaterra_locations l
  JOIN aquaterra_districts d ON d.id = l.district_id
  JOIN aquaterra_plots p ON p.district = d.name
  CROSS JOIN LATERAL (SELECT CASE WHEN aquaterra_fisc('deal_duty_pct') > 0
    THEN greatest(1, round(p.price * aquaterra_fisc('deal_duty_pct') / 100.0))::bigint ELSE 0 END AS duty) t
  WHERE l.email = who AND p.isle >= 0 AND p.price + t.duty <= aquaterra_balance(who) AND NOT (p.id = ANY (skip))
    AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = p.id)
    AND NOT aquaterra_farm_water(p.id) AND aquaterra_farm_block(p.id) IS NULL
  ORDER BY p.price DESC, p.id LIMIT 1
$fn$;

-- firstday {session, plots?: "1,2,3" already looked at}
CREATE OR REPLACE FUNCTION aquaterra_firstday(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; ff aquaterra_first_field; f aquaterra_farm_fields; p record; v_crop text; v_seed bigint; v_hours int; res jsonb := '{}'::jsonb; stage text := 'done';
  n_plant int; v_paid bigint := 0; skip int[]; v_txt text := coalesce(req->>'plots', ''); v_units bigint; v_need text;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  SELECT count(*) INTO n_plant FROM aquaterra_farm_log WHERE email = me AND kind = 'plant';
  SELECT * INTO ff FROM aquaterra_first_field WHERE email = me;

  -- the wallet opens (with the welcome Tide) on the first economy call; the map may ask for the card before that
  IF NOT EXISTS (SELECT 1 FROM aquaterra_wallets WHERE account = me AND welcomed_at IS NOT NULL) THEN
    PERFORM aquaterra_economy(jsonb_build_object('action', 'wallet', 'session', req->>'session'));
  END IF;
  -- the First steps bonus of the step just made pays for the seeds of the next one, so it is paid before the next card
  IF n_plant <= 1 THEN
    SELECT COALESCE(sum((x->>'amount')::bigint), 0) INTO v_paid FROM jsonb_array_elements(aquaterra_onboard(req)->'paidNow') x;
  END IF;

  IF n_plant = 0 AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE owner = me) THEN
    skip := CASE WHEN v_txt ~ '^[0-9]{1,9}(,[0-9]{1,9})*\Z' THEN string_to_array(v_txt, ',')::int[] ELSE '{}'::int[] END;
    PERFORM aquaterra_player_where(me);   -- places a newcomer who has not opened the map yet
    res := jsonb_build_object('plot', COALESCE(aquaterra_first_plot(me, skip), aquaterra_first_plot(me, '{}'::int[])));
    IF res->'plot' <> 'null'::jsonb THEN stage := 'plot'; END IF;

  ELSIF n_plant = 0 OR (ff.email IS NOT NULL AND n_plant = 1) THEN
    IF n_plant = 1 THEN
      SELECT * INTO f FROM aquaterra_farm_fields WHERE plot_id = ff.plot_id AND owner = me;
      SELECT b.crop, b.units INTO v_crop, v_units FROM aquaterra_farm_barn b JOIN aquaterra_farm_log l ON l.email = b.email AND l.crop = b.crop AND l.kind = 'harvest'
        WHERE b.email = me AND floor(b.units * aquaterra_farm_price(b.crop)) >= 1 AND NOT EXISTS (SELECT 1 FROM aquaterra_farm_log s WHERE s.email = me AND s.kind = 'reserve') LIMIT 1;
    END IF;
    IF f.plot_id IS NOT NULL THEN
      stage := CASE WHEN f.ready_at <= now() THEN 'harvest' ELSE 'grow' END;
      res := jsonb_build_object('field', jsonb_build_object('plotId', f.plot_id, 'crop', f.crop, 'readyAt', f.ready_at,
        'seconds', greatest(0, ceil(extract(epoch FROM f.ready_at - now())))));
    ELSIF v_crop IS NOT NULL THEN
      stage := 'sell';
      res := jsonb_build_object('sale', jsonb_build_object('crop', v_crop, 'units', v_units, 'tide', floor(v_units * aquaterra_farm_price(v_crop))));
    ELSE
      -- a quick crop first, then one that is ripe the next day; water plots grow mussels
      SELECT pl.id, pl.address, pl.tiles, aquaterra_farm_water(pl.id) AS water INTO p
      FROM aquaterra_plot_owners o JOIN aquaterra_plots pl ON pl.id = o.plot_id
      WHERE o.owner = me AND aquaterra_farm_block(pl.id) IS NULL AND NOT EXISTS (SELECT 1 FROM aquaterra_farm_fields x WHERE x.plot_id = pl.id AND x.owner = me)
      ORDER BY 4, pl.tiles DESC, pl.id LIMIT 1;
      v_need := CASE WHEN p.water THEN 'mussel' WHEN n_plant = 0 THEN 'rice' ELSE 'rose' END;
      SELECT k.key, k.hours, aquaterra_farm_seed(k.key, p.tiles) INTO v_crop, v_hours, v_seed FROM aquaterra_crops k WHERE k.key = v_need AND k.source = 'farm';
      IF p.id IS NOT NULL AND v_crop IS NOT NULL AND aquaterra_world_free(me) >= v_seed THEN
        stage := CASE WHEN n_plant = 0 THEN 'plant' ELSE 'again' END;
        res := jsonb_build_object('plant', jsonb_build_object('plotId', p.id, 'address', p.address, 'crop', v_crop, 'seed', v_seed, 'hours', v_hours,
          'minutes', CASE WHEN n_plant = 0 AND aquaterra_farm_law('first_field_minutes') > 0 THEN aquaterra_farm_law('first_field_minutes') END,
          'bonus', CASE WHEN n_plant = 0 THEN (SELECT amount FROM aquaterra_onboard_steps WHERE step = 'field') END));
      END IF;
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'stage', stage, 'paid', v_paid,
    'gift', aquaterra_farm_law('second_chest_gift') >= 1 AND NOT EXISTS (SELECT 1 FROM aquaterra_chest_gifts WHERE email = me),
    'gotGift', EXISTS (SELECT 1 FROM aquaterra_chest_gifts WHERE email = me AND at > now() - interval '20 hours')) || res;
END $fn$;

-- Route the action from the farm webhook; the line must be found exactly once.
DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure); a text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF position('aquaterra_firstday(req)' IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'firstday: anchor not found once'; END IF;
  EXECUTE replace(def, a, '-- The first minutes: server/firstday/firstday.sql, same webhook.' || chr(10)
    || '  IF act = ''firstday'' THEN RETURN aquaterra_firstday(req); END IF;' || chr(10) || '  ' || a);
END $do$;
