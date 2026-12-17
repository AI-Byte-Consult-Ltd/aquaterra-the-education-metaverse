-- AquaTerra "Guilds: shared treasury, joint factories, guild ranking" (2026-12-17). One-off migration, safe to run again.
-- Run after economy, treasury, farm, industry (works types) and events.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters, no dollar sign right before a quote,
-- no apostrophes in comments.
--
-- Deferred item 4 (decision of Alexander, 2026-12-17): guilds and companies.
--  * A resident founds a guild for found_price TIDE (to the State Treasury) and leads it. Others join an open guild
--    (one guild per resident, at most max_members). A member may leave; the leader leaves last, and then the guild
--    closes: what is left in its treasury goes back to the leader.
--  * Treasury: the wallet guild:<id>. Every member may deposit TIDE (counted as their stake). The leader pays
--    dividends from the treasury to the members by stake (equal shares while nobody has a stake).
--  * Joint factories: the guild builds an extraction company (timber, clay pit, quarry, mines, oil well) from the
--    treasury for factory_mult x its normal cost. It works like guild_tiles tiles of normal ground and keeps output
--    for at most cap_hours. Any member collects it into the guild stock. Levels 1..max_level: each level costs
--    the build price x the next level and adds level_pct percent output.
--  * The leader sells guild stock to the Reserve (at most sell_per_day units a UTC day, Reserve price with
--    events) into the guild treasury, as income (income tax applies).
--  * Ranking: guilds by worth = treasury + stock at Reserve price + what the factories cost.
-- Reached through the farm webhook: actions guilds | guildcreate | guildjoin | guildleave | guilddeposit | guildpay |
-- guildbuild | guildlevel | guildcollect | guildsell (aquaterra_guilds()).

CREATE TABLE IF NOT EXISTS aquaterra_guild_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_guild_params (key, value, note) VALUES
  ('found_price', 1000, 'TIDE to found a guild (to the State Treasury)'),
  ('max_members', 20, 'Most members of a guild'),
  ('factory_mult', 10, 'A joint factory costs this many times a normal company'),
  ('guild_tiles', 80, 'A joint factory works like this many tiles of normal ground'),
  ('cap_hours', 48, 'Hours of output a joint factory keeps'),
  ('max_factories', 5, 'Joint factories one guild may run'),
  ('max_level', 5, 'Highest level of a joint factory'),
  ('level_pct', 50, 'Extra output per level above 1, percent'),
  ('sell_per_day', 5000, 'Units of guild stock the guild may sell to the Reserve in a UTC day')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_guild_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_guild_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_guilds (
  id serial PRIMARY KEY,
  name text NOT NULL,
  leader text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_guilds_name ON aquaterra_guilds (lower(name)) WHERE closed_at IS NULL;

CREATE TABLE IF NOT EXISTS aquaterra_guild_members (
  email text PRIMARY KEY,
  guild_id int NOT NULL REFERENCES aquaterra_guilds (id),
  joined_at timestamptz NOT NULL DEFAULT now(),
  stake bigint NOT NULL DEFAULT 0,
  received bigint NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS aquaterra_guild_members_guild ON aquaterra_guild_members (guild_id);

CREATE TABLE IF NOT EXISTS aquaterra_guild_factories (
  id serial PRIMARY KEY,
  guild_id int NOT NULL REFERENCES aquaterra_guilds (id),
  kind text NOT NULL REFERENCES aquaterra_works_types (key),
  level int NOT NULL DEFAULT 1,
  cost_paid bigint NOT NULL,
  since timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aquaterra_guild_stock (
  guild_id int NOT NULL REFERENCES aquaterra_guilds (id),
  good text NOT NULL REFERENCES aquaterra_crops (key),
  units bigint NOT NULL DEFAULT 0 CHECK (units >= 0),
  PRIMARY KEY (guild_id, good)
);

CREATE TABLE IF NOT EXISTS aquaterra_guild_log (
  id bigserial PRIMARY KEY,
  guild_id int NOT NULL,
  email text,
  kind text NOT NULL,
  good text,
  units bigint,
  tide bigint,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_guild_log_guild ON aquaterra_guild_log (guild_id, id DESC);

-- ------------------------------------------------------------------ helpers

CREATE OR REPLACE FUNCTION aquaterra_guild_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked(who))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_guild_cash(gid int) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = 'guild:' || gid), 0) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_guild_per_day(f aquaterra_guild_factories) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT t.rate * aquaterra_guild_param('guild_tiles') * (1 + (f.level - 1) * aquaterra_guild_param('level_pct') / 100.0)
  FROM aquaterra_works_types t WHERE t.key = f.kind $fn$;

CREATE OR REPLACE FUNCTION aquaterra_guild_pending(f aquaterra_guild_factories) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT floor(aquaterra_guild_per_day(f) * least(greatest(0, extract(epoch FROM now() - f.since)) / 86400.0,
  aquaterra_guild_param('cap_hours') / 24.0) + 1e-9)::bigint $fn$;

CREATE OR REPLACE FUNCTION aquaterra_guild_worth(gid int) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_guild_cash(gid)
    + COALESCE((SELECT sum(units * COALESCE(aquaterra_farm_price(good), 0)) FROM aquaterra_guild_stock WHERE guild_id = gid), 0)
    + COALESCE((SELECT sum(cost_paid) FROM aquaterra_guild_factories WHERE guild_id = gid), 0)
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_guild_build_price(k text) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT (cost * aquaterra_guild_param('factory_mult'))::bigint FROM aquaterra_works_types WHERE key = k AND in1 IS NULL AND place <> 'water' $fn$;

-- ------------------------------------------------------------------ view

CREATE OR REPLACE FUNCTION aquaterra_guilds_view(me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb; gid int; today date := (now() AT TIME ZONE 'UTC')::date;
BEGIN
  res := jsonb_build_object(
    'rules', jsonb_build_object('foundPrice', aquaterra_guild_param('found_price'), 'maxMembers', aquaterra_guild_param('max_members'),
      'maxFactories', aquaterra_guild_param('max_factories'), 'maxLevel', aquaterra_guild_param('max_level'), 'levelPct', aquaterra_guild_param('level_pct'),
      'capHours', aquaterra_guild_param('cap_hours'), 'sellPerDay', aquaterra_guild_param('sell_per_day')),
    'kinds', (SELECT jsonb_agg(jsonb_build_object('key', t.key, 'product', t.product, 'price', aquaterra_guild_build_price(t.key),
        'perDay', round(t.rate * aquaterra_guild_param('guild_tiles'), 1)) ORDER BY t.sort)
      FROM aquaterra_works_types t WHERE t.in1 IS NULL AND t.place <> 'water'),
    'ranking', COALESCE((SELECT jsonb_agg(x ORDER BY (x->>'worth')::numeric DESC, x->>'name') FROM (
      SELECT jsonb_build_object('id', g.id, 'name', g.name, 'leader', aquaterra_name(g.leader),
        'members', (SELECT count(*) FROM aquaterra_guild_members m WHERE m.guild_id = g.id),
        'factories', (SELECT count(*) FROM aquaterra_guild_factories f WHERE f.guild_id = g.id),
        'worth', round(aquaterra_guild_worth(g.id))) x
      FROM aquaterra_guilds g WHERE g.closed_at IS NULL) z), '[]'::jsonb),
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  SELECT guild_id INTO gid FROM aquaterra_guild_members WHERE email = me;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'free', aquaterra_guild_free(me),
    'guild', CASE WHEN gid IS NULL THEN NULL ELSE (SELECT jsonb_build_object('id', g.id, 'name', g.name,
      'leader', aquaterra_name(g.leader), 'isLeader', g.leader = me, 'cash', aquaterra_guild_cash(g.id), 'worth', round(aquaterra_guild_worth(g.id)),
      'members', (SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(m.email), 'stake', m.stake, 'received', m.received, 'leader', m.email = g.leader) ORDER BY m.email = g.leader DESC, m.stake DESC)
        FROM aquaterra_guild_members m WHERE m.guild_id = g.id),
      'factories', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', f.id, 'kind', f.kind, 'product', t.product, 'level', f.level,
          'perDay', round(aquaterra_guild_per_day(f), 1), 'pending', aquaterra_guild_pending(f),
          'levelPrice', CASE WHEN f.level < aquaterra_guild_param('max_level') THEN aquaterra_guild_build_price(f.kind) * (f.level + 1) END) ORDER BY f.id)
        FROM aquaterra_guild_factories f JOIN aquaterra_works_types t ON t.key = f.kind WHERE f.guild_id = g.id), '[]'::jsonb),
      'stock', COALESCE((SELECT jsonb_agg(jsonb_build_object('good', s.good, 'units', s.units, 'price', aquaterra_farm_price(s.good)) ORDER BY s.good)
        FROM aquaterra_guild_stock s WHERE s.guild_id = g.id AND s.units > 0), '[]'::jsonb),
      'soldToday', COALESCE((SELECT sum(units) FROM aquaterra_guild_log WHERE guild_id = g.id AND kind = 'sell' AND (at AT TIME ZONE 'UTC')::date = today), 0),
      'log', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_name(l.email), 'kind', l.kind, 'good', l.good, 'units', l.units, 'tide', l.tide,
          'at', floor(extract(epoch FROM l.at))) ORDER BY l.id DESC)
        FROM (SELECT * FROM aquaterra_guild_log WHERE guild_id = g.id ORDER BY id DESC LIMIT 15) l), '[]'::jsonb))
      FROM aquaterra_guilds g WHERE g.id = gid) END));
END $fn$;

-- ------------------------------------------------------------------ actions

-- req: {action, session, name, id (guild id or factory id), item (factory kind), crop (good), units (TIDE or units)}
CREATE OR REPLACE FUNCTION aquaterra_guilds(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  today date := (now() AT TIME ZONE 'UTC')::date;
  me text; g aquaterra_guilds; f aquaterra_guild_factories; m record; v_txt text; v_id bigint; v_units bigint; v_gid int;
  v_price bigint; v_n bigint; v_total bigint; v_stakes bigint; v_cnt int; v_share bigint; v_paid bigint; v_acct text;
  v_amt numeric; res jsonb := '{}'::jsonb;
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT x.email INTO me FROM aquaterra_sessions x
    WHERE x.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND x.expires_at > now();
  END IF;
  IF act <> 'guilds' AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  v_txt := COALESCE(req->>'id', '');
  v_id := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 9 THEN v_txt::bigint END;
  v_txt := COALESCE(req->>'units', '');
  v_units := CASE WHEN v_txt ~ '^[0-9]' AND v_txt !~ '[^0-9]' AND length(v_txt) <= 12 THEN v_txt::bigint END;
  BEGIN
    IF me IS NOT NULL THEN
      SELECT g2.* INTO g FROM aquaterra_guilds g2 JOIN aquaterra_guild_members gm ON gm.guild_id = g2.id WHERE gm.email = me;
      v_gid := g.id; v_acct := 'guild:' || g.id;
    END IF;

    IF act = 'guildcreate' THEN
      IF v_gid IS NOT NULL THEN RAISE EXCEPTION 'member'; END IF;
      v_txt := btrim(regexp_replace(COALESCE(req->>'name', ''), '[^A-Za-z0-9 ''-]', '', 'g'));
      IF length(v_txt) < 3 OR length(v_txt) > 28 THEN RAISE EXCEPTION 'name'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_guilds WHERE lower(name) = lower(v_txt) AND closed_at IS NULL) THEN RAISE EXCEPTION 'taken'; END IF;
      v_price := aquaterra_guild_param('found_price')::bigint;
      IF aquaterra_guild_free(me) < v_price THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(me, 'state:treasury', v_price, 'guild_found', NULL, 'Guild charter: ' || v_txt, me);
      INSERT INTO aquaterra_guilds (name, leader) VALUES (v_txt, me) RETURNING id INTO v_gid;
      INSERT INTO aquaterra_guild_members (email, guild_id) VALUES (me, v_gid);
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('guild:' || v_gid, now()) ON CONFLICT DO NOTHING;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind, tide) VALUES (v_gid, me, 'found', v_price);
      res := jsonb_build_object('founded', v_gid);

    ELSIF act = 'guildjoin' THEN
      IF v_gid IS NOT NULL THEN RAISE EXCEPTION 'member'; END IF;
      SELECT * INTO g FROM aquaterra_guilds WHERE id = v_id AND closed_at IS NULL FOR UPDATE;
      IF g.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF (SELECT count(*) FROM aquaterra_guild_members WHERE guild_id = g.id) >= aquaterra_guild_param('max_members') THEN RAISE EXCEPTION 'full'; END IF;
      INSERT INTO aquaterra_guild_members (email, guild_id) VALUES (me, g.id);
      INSERT INTO aquaterra_guild_log (guild_id, email, kind) VALUES (g.id, me, 'join');
      res := jsonb_build_object('joined', g.id);

    ELSIF act = 'guildleave' THEN
      IF v_gid IS NULL THEN RAISE EXCEPTION 'no_guild'; END IF;
      PERFORM 1 FROM aquaterra_guilds WHERE id = v_gid FOR UPDATE;
      IF g.leader = me THEN
        IF (SELECT count(*) FROM aquaterra_guild_members WHERE guild_id = v_gid) > 1 THEN RAISE EXCEPTION 'leader'; END IF;
        v_n := aquaterra_guild_cash(v_gid);
        IF v_n > 0 THEN PERFORM aquaterra_move(v_acct, me, v_n, 'guild', NULL, 'Guild closed: ' || g.name, me); END IF;
        UPDATE aquaterra_guilds SET closed_at = now() WHERE id = v_gid;
        res := jsonb_build_object('closed', v_gid, 'refund', v_n);
      END IF;
      DELETE FROM aquaterra_guild_members WHERE email = me;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind) VALUES (v_gid, me, 'leave');
      res := res || jsonb_build_object('left', v_gid);

    ELSIF act = 'guilddeposit' THEN
      IF v_gid IS NULL THEN RAISE EXCEPTION 'no_guild'; END IF;
      IF v_units IS NULL OR v_units < 1 THEN RAISE EXCEPTION 'units'; END IF;
      IF aquaterra_guild_free(me) < v_units THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_move(me, v_acct, v_units, 'guild', NULL, 'Deposit to guild ' || g.name, me);
      UPDATE aquaterra_guild_members SET stake = stake + v_units WHERE email = me;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind, tide) VALUES (v_gid, me, 'deposit', v_units);
      res := jsonb_build_object('deposited', v_units);

    ELSIF act = 'guildpay' THEN
      IF v_gid IS NULL THEN RAISE EXCEPTION 'no_guild'; END IF;
      IF g.leader <> me THEN RAISE EXCEPTION 'leader_only'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = v_acct FOR UPDATE;
      IF v_units IS NULL OR v_units < 1 THEN RAISE EXCEPTION 'units'; END IF;
      IF aquaterra_guild_cash(v_gid) < v_units THEN RAISE EXCEPTION 'treasury'; END IF;
      SELECT sum(stake), count(*) INTO v_stakes, v_cnt FROM aquaterra_guild_members WHERE guild_id = v_gid;
      v_paid := 0;
      FOR m IN SELECT email, stake FROM aquaterra_guild_members WHERE guild_id = v_gid ORDER BY stake DESC, email LOOP
        v_share := CASE WHEN v_stakes > 0 THEN floor(v_units * m.stake::numeric / v_stakes) ELSE floor(v_units::numeric / v_cnt) END;
        IF v_share > 0 THEN
          PERFORM aquaterra_move(v_acct, m.email, v_share, 'guild', NULL, 'Dividend from guild ' || g.name, me);
          UPDATE aquaterra_guild_members SET received = received + v_share WHERE email = m.email;
          v_paid := v_paid + v_share;
        END IF;
      END LOOP;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind, tide) VALUES (v_gid, me, 'dividend', v_paid);
      res := jsonb_build_object('paid', v_paid);

    ELSIF act = 'guildbuild' THEN
      IF v_gid IS NULL THEN RAISE EXCEPTION 'no_guild'; END IF;
      IF g.leader <> me THEN RAISE EXCEPTION 'leader_only'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = v_acct FOR UPDATE;
      v_txt := left(COALESCE(req->>'item', ''), 20);
      v_price := aquaterra_guild_build_price(v_txt);
      IF v_price IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF (SELECT count(*) FROM aquaterra_guild_factories WHERE guild_id = v_gid) >= aquaterra_guild_param('max_factories') THEN RAISE EXCEPTION 'limit'; END IF;
      IF aquaterra_guild_cash(v_gid) < v_price THEN RAISE EXCEPTION 'treasury'; END IF;
      INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()) ON CONFLICT DO NOTHING;
      PERFORM aquaterra_move(v_acct, 'state:treasury', v_price, 'works', NULL, 'Guild factory: ' || v_txt || ' for ' || g.name, me);
      INSERT INTO aquaterra_guild_factories (guild_id, kind, cost_paid) VALUES (v_gid, v_txt, v_price) RETURNING id INTO v_id;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind, good, tide) VALUES (v_gid, me, 'build', v_txt, v_price);
      res := jsonb_build_object('built', v_id);

    ELSIF act = 'guildlevel' THEN
      IF v_gid IS NULL THEN RAISE EXCEPTION 'no_guild'; END IF;
      IF g.leader <> me THEN RAISE EXCEPTION 'leader_only'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = v_acct FOR UPDATE;
      SELECT * INTO f FROM aquaterra_guild_factories WHERE id = v_id AND guild_id = v_gid FOR UPDATE;
      IF f.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF f.level >= aquaterra_guild_param('max_level') THEN RAISE EXCEPTION 'max_level'; END IF;
      v_price := aquaterra_guild_build_price(f.kind) * (f.level + 1);
      IF aquaterra_guild_cash(v_gid) < v_price THEN RAISE EXCEPTION 'treasury'; END IF;
      -- output so far is kept at the old rate
      v_n := aquaterra_guild_pending(f);
      IF v_n > 0 THEN
        INSERT INTO aquaterra_guild_stock (guild_id, good, units) SELECT v_gid, t.product, v_n FROM aquaterra_works_types t WHERE t.key = f.kind
        ON CONFLICT (guild_id, good) DO UPDATE SET units = aquaterra_guild_stock.units + EXCLUDED.units;
      END IF;
      PERFORM aquaterra_move(v_acct, 'state:treasury', v_price, 'works', NULL, 'Guild factory level ' || (f.level + 1) || ' for ' || g.name, me);
      UPDATE aquaterra_guild_factories SET level = level + 1, cost_paid = cost_paid + v_price, since = now() WHERE id = f.id;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind, good, units, tide) VALUES (v_gid, me, 'level', f.kind, f.level + 1, v_price);
      res := jsonb_build_object('level', f.level + 1);

    ELSIF act = 'guildcollect' THEN
      IF v_gid IS NULL THEN RAISE EXCEPTION 'no_guild'; END IF;
      v_total := 0;
      FOR f IN SELECT * FROM aquaterra_guild_factories WHERE guild_id = v_gid ORDER BY id FOR UPDATE LOOP
        v_n := aquaterra_guild_pending(f);
        CONTINUE WHEN v_n < 1;
        INSERT INTO aquaterra_guild_stock (guild_id, good, units) SELECT v_gid, t.product, v_n FROM aquaterra_works_types t WHERE t.key = f.kind
        ON CONFLICT (guild_id, good) DO UPDATE SET units = aquaterra_guild_stock.units + EXCLUDED.units;
        UPDATE aquaterra_guild_factories SET since = greatest(since + make_interval(secs => v_n * 86400.0 / aquaterra_guild_per_day(f)),
          now() - make_interval(hours => aquaterra_guild_param('cap_hours')::int)) WHERE id = f.id;
        v_total := v_total + v_n;
      END LOOP;
      IF v_total = 0 THEN RAISE EXCEPTION 'not_ready'; END IF;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind, units) VALUES (v_gid, me, 'collect', v_total);
      res := jsonb_build_object('collected', v_total);

    ELSIF act = 'guildsell' THEN
      IF v_gid IS NULL THEN RAISE EXCEPTION 'no_guild'; END IF;
      IF g.leader <> me THEN RAISE EXCEPTION 'leader_only'; END IF;
      v_txt := left(COALESCE(req->>'crop', ''), 20);
      IF v_units IS NULL OR v_units < 1 THEN RAISE EXCEPTION 'units'; END IF;
      IF COALESCE((SELECT sum(units) FROM aquaterra_guild_log WHERE guild_id = v_gid AND kind = 'sell' AND (at AT TIME ZONE 'UTC')::date = today), 0) + v_units
         > aquaterra_guild_param('sell_per_day') THEN RAISE EXCEPTION 'limit'; END IF;
      UPDATE aquaterra_guild_stock SET units = units - v_units WHERE guild_id = v_gid AND good = v_txt AND units >= v_units;
      IF NOT FOUND THEN RAISE EXCEPTION 'nothing'; END IF;
      v_amt := floor(v_units * COALESCE(aquaterra_farm_price(v_txt), 0));
      IF v_amt >= 1 THEN
        PERFORM aquaterra_move('treasury', v_acct, v_amt::bigint, 'income', NULL, format('Guild %s sold %s %s to the Reserve', g.name, v_units, v_txt), me);
      END IF;
      IF to_regprocedure('aquaterra_state_stock_put(text,bigint,text,text,text)') IS NOT NULL THEN
        PERFORM aquaterra_state_stock_put(v_txt, v_units, 'guild_sell', me, 'guild:' || v_gid);
      END IF;
      INSERT INTO aquaterra_guild_log (guild_id, email, kind, good, units, tide) VALUES (v_gid, me, 'sell', v_txt, v_units, v_amt::bigint);
      res := jsonb_build_object('sold', v_units, 'tide', v_amt::bigint);

    ELSIF act <> 'guilds' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || aquaterra_guilds_view(me);
  EXCEPTION WHEN raise_exception OR invalid_text_representation OR numeric_value_out_of_range OR unique_violation OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', CASE
      WHEN SQLSTATE = '23505' THEN 'taken'
      WHEN SQLERRM IN ('member', 'name', 'taken', 'insufficient', 'not_found', 'full', 'no_guild', 'leader', 'units', 'leader_only',
        'treasury', 'limit', 'max_level', 'not_ready', 'nothing', 'treasury_empty', 'action') THEN SQLERRM ELSE 'action' END);
  END;
END $fn$;

-- Route the actions from the farm webhook (patched in place, rerun-safe; farm.sql carries the same line).
DO $do$
DECLARE src text; anchor text := '-- City Freight: server/freight/freight.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_guilds(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'guilds route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Guilds, shared treasury and joint factories: server/guilds/guilds.sql, same webhook.\n  IF act IN (''guilds'', ''guildcreate'', ''guildjoin'', ''guildleave'', ''guilddeposit'', ''guildpay'', ''guildbuild'', ''guildlevel'', ''guildcollect'', ''guildsell'') THEN RETURN aquaterra_guilds(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
