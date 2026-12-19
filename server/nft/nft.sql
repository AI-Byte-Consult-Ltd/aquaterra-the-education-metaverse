-- AquaTerra "NFT Homes": the Crypto.com NFT collection "The Metaverse Houses and Assets" comes into the world
-- (decision of Alexander, 2026-12-19). One-off migration, safe to run again.
-- Run after economy, governance, treasury and build (uses aquaterra_buildings and aquaterra_plot_owners).
--
-- Reached through n8n "[79 PUBLIC] AquaTerra NFT Homes" (POST /webhook/aquaterra-nft): aquaterra_cdc(req) holds
-- the rules; when it needs Crypto.com it answers { check: { body } } and n8n posts that GraphQL body to the public
-- Crypto.com NFT API, then hands the answer to aquaterra_cdc_internal(). The catalog itself is loaded by the
-- n8n (every 3 hours) "[79 OPS] AquaTerra NFT Sync" (assets and the owner of every copy), through aquaterra_cdc_internal().
--
-- Rules:
--  * Every item of a listed collection is in the catalog by itself; new items appear on the next sync, no code.
--    Each item gets a kind from its name (home, business, landmark, vehicle, boat, decor, keepsake); the Founder
--    can change it.
--  * A resident links their Crypto.com NFT profile: the game gives a code, they put it into the bio of their
--    profile for a minute, the game reads the public profile and the link is made. One profile, one resident.
--  * Every copy (edition) is separate: a copy the linked profile holds is claimed by its holder and gives one
--    thing in the world. Ten copies of a house are ten houses of ten (or fewer) residents.
--  * Homes, businesses and landmarks stand ready on a land plot of their owner that has no building of a
--    resident; one per plot. They earn TIDE a day like a cottage (home), more for a business or a landmark, twice
--    for a one-of-a-kind item; income waits at most cap_days, income tax applies (ledger trigger).
--    Vehicles and boats park at home, decor stands on a plot; they show on the map, no income.
--  * When a copy changes hands on Crypto.com, the next check (claim or the daily sync) takes it from the old
--    holder and the new holder claims it. A thing on a plot its owner no longer holds, or where a building
--    now stands, goes back to the storeroom.

-- ------------------------------------------------------------------ settings

CREATE TABLE IF NOT EXISTS aquaterra_cdc_params (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_cdc_params (key, value, note) VALUES
  ('income_home', 4, 'NFT home: TIDE a day (a cottage earns the same)'),
  ('income_business', 8, 'NFT business: TIDE a day'),
  ('income_landmark', 12, 'NFT landmark: TIDE a day'),
  ('unique_mult', 2, 'Income multiplier of a one-of-a-kind item (1 copy)'),
  ('cap_days', 7, 'Unclaimed NFT income stops growing after this many days'),
  ('code_minutes', 30, 'A profile code is valid this long'),
  ('decor_per_plot', 6, 'NFT decor pieces on one plot'),
  ('checks_per_hour', 20, 'Crypto.com checks a resident may start in an hour')
ON CONFLICT (key) DO NOTHING;
CREATE OR REPLACE FUNCTION aquaterra_cdc_param(k text) RETURNS numeric LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_cdc_params WHERE key = k), 0) $fn$;

CREATE TABLE IF NOT EXISTS aquaterra_cdc_collections (
  id text PRIMARY KEY,                       -- Crypto.com collection id
  name text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  synced_at timestamptz
);
INSERT INTO aquaterra_cdc_collections (id, name) VALUES ('f956c00b0ced8d061771050bb407476c', 'The Metaverse Houses and Assets')
ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_cdc_assets (
  id text PRIMARY KEY,                       -- Crypto.com asset id
  collection_id text NOT NULL REFERENCES aquaterra_cdc_collections (id),
  name text NOT NULL,
  description text,
  copies int NOT NULL DEFAULT 1,
  cover text,                                -- picture (https://media.nft.crypto.com/...)
  video text,                                -- main media when it is a video
  kind text NOT NULL DEFAULT 'keepsake',     -- from the name
  kind_set text,                             -- the Founder's choice, wins over kind
  seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_cdc_assets_coll ON aquaterra_cdc_assets (collection_id, name);

CREATE TABLE IF NOT EXISTS aquaterra_cdc_editions (
  id text PRIMARY KEY,                       -- Crypto.com edition id (one copy)
  asset_id text NOT NULL REFERENCES aquaterra_cdc_assets (id),
  idx int NOT NULL,
  owner text,                                -- Crypto.com username, lower case
  seen_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_cdc_editions_owner ON aquaterra_cdc_editions (owner);
CREATE INDEX IF NOT EXISTS aquaterra_cdc_editions_asset ON aquaterra_cdc_editions (asset_id, idx);

CREATE TABLE IF NOT EXISTS aquaterra_cdc_links (
  email text PRIMARY KEY,
  username text NOT NULL UNIQUE,             -- lower case
  linked_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS aquaterra_cdc_codes (
  email text PRIMARY KEY,
  username text NOT NULL,
  code text NOT NULL,
  expires_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS aquaterra_cdc_claims (
  edition_id text PRIMARY KEY REFERENCES aquaterra_cdc_editions (id),
  email text NOT NULL,
  plot_id int,
  placed_at timestamptz,
  income_from timestamptz,
  claimed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_cdc_claims_email ON aquaterra_cdc_claims (email);
CREATE INDEX IF NOT EXISTS aquaterra_cdc_claims_plot ON aquaterra_cdc_claims (plot_id) WHERE plot_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS aquaterra_cdc_log (
  id bigserial PRIMARY KEY,
  email text,
  kind text NOT NULL,                        -- link | unlink | claim | lost | place | remove | collect | kind | sync
  what text,
  tide bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS aquaterra_cdc_log_email ON aquaterra_cdc_log (email, at DESC);
CREATE INDEX IF NOT EXISTS aquaterra_cdc_log_kind ON aquaterra_cdc_log (kind, email, at DESC);

-- ------------------------------------------------------------------ helpers

-- What an item is, from its name. Order matters: "Train Station" is a business, "Steam Train" a vehicle.
CREATE OR REPLACE FUNCTION aquaterra_cdc_guess(nm text) RETURNS text LANGUAGE plpgsql IMMUTABLE AS $fn$
DECLARE n text := ' ' || regexp_replace(lower(regexp_replace(COALESCE(nm, ''), '^\s*into the metaverse:\s*', '', 'i')), '[^a-z0-9]+', ' ', 'g') || ' ';
BEGIN
  IF n ~ ' pass ' THEN RETURN 'keepsake'; END IF;
  IF n ~ ' (home office|storage room|living room|bedroom|kitchen|bathroom|room|couch|sofa|cabinet|bookshelves|furniture|desktop pc|bonsai|sculpture|statue|statues|snowman|scarecrow|fountain|pond|garden|backyard|bench|flying bench|letter box|maneki neko|mandala|canopy|halloween tree|tree|mushrooms|swimming pool|pool|radio|water cooler|solar panel|chess set|waterfall) ' THEN
    -- a "Garden House" is a home
    IF n !~ ' (house|villa|cottage) ' THEN RETURN 'decor'; END IF;
  END IF;
  IF n ~ ' (with yacht|with pier|with business jet|with camaro|with sportcar|with garage|with patio|with terrace|villa car) ' THEN RETURN 'home'; END IF;
  IF n ~ ' (station|airport|hangar|hotel|motel|bank|bar|bakery|shop|store|market|coffee|cafe|burgers|pizza|cinema|theater|theatre|hospital|school|office|factory|post office|parking lot|stadium|smithy|silo|barn|farm|bootcamp|botlab|chinese medicine|court house|club house|grocery|museum|observatory|condo with|restaurant|fast food|supermarket|windmill|building|city block|race track) ' THEN
    IF n !~ ' (farm house|farmhouse|barn house|asian style studio) ' THEN RETURN 'business'; END IF;
  END IF;
  IF n ~ ' (boat|ship|yacht|sailing|cruise liner|liner) ' THEN RETURN 'boat'; END IF;
  IF n ~ ' (car|ford|bugatti|camaro|sportcar|convertible|suv|bus|minibus|truck|track|tow car|train|helicopter|airplane|airship|interceptor|caravan|minivan|mini van|van|plane|speedster|racer|ranger|tow master|taxi|tractor|cruiser|fuel voyager|grey streak|noir elegance|carrinha|harvester|pickup) ' THEN RETURN 'vehicle'; END IF;
  IF n ~ ' (tower|towers|castle|citadel|cathedral|church|chapel|mosque|temple|torii|lighthouse|bridge|eye|luna park|teleport|bank of china|colosseum|palace|town hall|starship park) ' THEN RETURN 'landmark'; END IF;
  IF n ~ ' (house|houses|home|villa|cottage|cabin|mansion|chalet|bungalow|condo|apartment|loft|townhouse|fachwerk|siheyuan|ranch|igloo|duplex|half timber|residence|tiny|studio|farm house|farmhouse|barn house|portogon|snow house|stilts) ' THEN RETURN 'home'; END IF;
  RETURN 'keepsake';
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_cdc_kind(a aquaterra_cdc_assets) RETURNS text LANGUAGE sql IMMUTABLE AS
$fn$ SELECT COALESCE(a.kind_set, a.kind) $fn$;

CREATE OR REPLACE FUNCTION aquaterra_cdc_rate(kind text, copies int) RETURNS numeric LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN kind IN ('home', 'business', 'landmark') THEN aquaterra_cdc_param('income_' || kind) ELSE 0 END
    * CASE WHEN copies = 1 THEN aquaterra_cdc_param('unique_mult') ELSE 1 END
$fn$;

-- Income waiting on one placed building, whole TIDE.
CREATE OR REPLACE FUNCTION aquaterra_cdc_pending_one(c aquaterra_cdc_claims) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT CASE WHEN c.plot_id IS NULL OR c.income_from IS NULL THEN 0 ELSE
    floor(aquaterra_cdc_rate(aquaterra_cdc_kind(a), a.copies)
      * least(aquaterra_cdc_param('cap_days'), greatest(0, extract(epoch FROM now() - c.income_from) / 86400.0)))::bigint END
  FROM aquaterra_cdc_editions e JOIN aquaterra_cdc_assets a ON a.id = e.asset_id WHERE e.id = c.edition_id
$fn$;

-- Things on plots their owner no longer holds, or where a resident's building now stands, go back to the storeroom.
-- Income earned so far is paid first, so moving never loses it.
CREATE OR REPLACE FUNCTION aquaterra_cdc_tidy(who text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE c aquaterra_cdc_claims; v bigint;
BEGIN
  FOR c IN SELECT cl.* FROM aquaterra_cdc_claims cl
    JOIN aquaterra_cdc_editions e ON e.id = cl.edition_id JOIN aquaterra_cdc_assets a ON a.id = e.asset_id
    WHERE cl.plot_id IS NOT NULL AND (who IS NULL OR cl.email = who)
      AND (NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = cl.plot_id AND o.owner = cl.email)
        OR (aquaterra_cdc_kind(a) IN ('home', 'business', 'landmark')
          AND EXISTS (SELECT 1 FROM aquaterra_buildings b WHERE b.plot_id = cl.plot_id AND b.kind <> 'empty')))
    FOR UPDATE OF cl
  LOOP
    UPDATE aquaterra_cdc_claims SET plot_id = NULL, placed_at = NULL, income_from = NULL WHERE edition_id = c.edition_id;
    INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (c.email, 'remove', c.edition_id);
  END LOOP;
END $fn$;

-- Pays the income waiting on a resident's placed buildings. Returns the TIDE paid (before income tax).
CREATE OR REPLACE FUNCTION aquaterra_cdc_settle(who text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE v bigint := 0; c aquaterra_cdc_claims; p bigint;
BEGIN
  FOR c IN SELECT * FROM aquaterra_cdc_claims WHERE email = who AND plot_id IS NOT NULL ORDER BY edition_id FOR UPDATE LOOP
    p := aquaterra_cdc_pending_one(c);
    IF p >= 1 THEN
      v := v + p;
      UPDATE aquaterra_cdc_claims SET income_from = now() WHERE edition_id = c.edition_id;
    END IF;
  END LOOP;
  IF v >= 1 THEN
    INSERT INTO aquaterra_wallets (account) VALUES (who) ON CONFLICT DO NOTHING;
    PERFORM aquaterra_move('treasury', who, v, 'income', NULL, 'NFT buildings income', who);
    INSERT INTO aquaterra_cdc_log (email, kind, tide) VALUES (who, 'collect', v);
  END IF;
  RETURN v;
END $fn$;

-- A copy whose holder on Crypto.com is no longer the linked profile of the resident who claimed it is let go.
CREATE OR REPLACE FUNCTION aquaterra_cdc_release_lost() RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE c aquaterra_cdc_claims; n int := 0;
BEGIN
  FOR c IN SELECT cl.* FROM aquaterra_cdc_claims cl JOIN aquaterra_cdc_editions e ON e.id = cl.edition_id
    LEFT JOIN aquaterra_cdc_links l ON l.email = cl.email
    WHERE l.username IS NULL OR e.owner IS DISTINCT FROM l.username FOR UPDATE OF cl
  LOOP
    DELETE FROM aquaterra_cdc_claims WHERE edition_id = c.edition_id;
    INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (c.email, 'lost', c.edition_id);
    n := n + 1;
  END LOOP;
  RETURN n;
END $fn$;

-- Copies held by the linked profile and not yet claimed by this resident are claimed. Returns how many.
CREATE OR REPLACE FUNCTION aquaterra_cdc_claim_all(who text) RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE u text; n int := 0; e record;
BEGIN
  SELECT username INTO u FROM aquaterra_cdc_links WHERE email = who;
  IF u IS NULL THEN RETURN 0; END IF;
  PERFORM aquaterra_cdc_release_lost();
  FOR e IN SELECT ed.id FROM aquaterra_cdc_editions ed JOIN aquaterra_cdc_assets a ON a.id = ed.asset_id
    JOIN aquaterra_cdc_collections co ON co.id = a.collection_id AND co.enabled
    WHERE ed.owner = u AND NOT EXISTS (SELECT 1 FROM aquaterra_cdc_claims c WHERE c.edition_id = ed.id)
  LOOP
    INSERT INTO aquaterra_cdc_claims (edition_id, email) VALUES (e.id, who) ON CONFLICT DO NOTHING;
    IF FOUND THEN
      n := n + 1;
      INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (who, 'claim', e.id);
    END IF;
  END LOOP;
  RETURN n;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_cdc_card(a aquaterra_cdc_assets) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', a.id, 'name', a.name, 'copies', a.copies, 'cover', a.cover, 'video', a.video,
    'kind', aquaterra_cdc_kind(a), 'guess', a.kind, 'rate', aquaterra_cdc_rate(aquaterra_cdc_kind(a), a.copies),
    'inWorld', (SELECT count(*) FROM aquaterra_cdc_claims c JOIN aquaterra_cdc_editions e ON e.id = c.edition_id
      WHERE e.asset_id = a.id AND c.plot_id IS NOT NULL))
$fn$;

-- Buildings standing on the map, for everyone: [plot, asset, kind, name, copies, cover, owner name].
CREATE OR REPLACE FUNCTION aquaterra_cdc_map() RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(jsonb_agg(jsonb_build_object('plotId', c.plot_id, 'edition', c.edition_id, 'asset', a.id, 'kind', aquaterra_cdc_kind(a),
      'name', a.name, 'copies', a.copies, 'index', e.idx, 'cover', a.cover, 'owner', aquaterra_name(c.email)) ORDER BY c.plot_id, c.edition_id), '[]'::jsonb)
  FROM aquaterra_cdc_claims c JOIN aquaterra_cdc_editions e ON e.id = c.edition_id JOIN aquaterra_cdc_assets a ON a.id = e.asset_id
  WHERE c.plot_id IS NOT NULL AND aquaterra_cdc_kind(a) IN ('home', 'business', 'landmark')
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_cdc_view(me text, my_role text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE res jsonb; u text;
BEGIN
  res := jsonb_build_object(
    'collections', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', co.id, 'name', co.name, 'enabled', co.enabled,
        'syncedAt', floor(extract(epoch FROM co.synced_at)),
        'items', (SELECT count(*) FROM aquaterra_cdc_assets a WHERE a.collection_id = co.id),
        'copies', (SELECT COALESCE(sum(copies), 0) FROM aquaterra_cdc_assets a WHERE a.collection_id = co.id)) ORDER BY co.name)
      FROM aquaterra_cdc_collections co), '[]'::jsonb),
    'assets', COALESCE((SELECT jsonb_agg(aquaterra_cdc_card(a) ORDER BY a.name, a.id) FROM aquaterra_cdc_assets a
      JOIN aquaterra_cdc_collections co ON co.id = a.collection_id AND co.enabled), '[]'::jsonb),
    'map', aquaterra_cdc_map(),
    'rules', jsonb_build_object('home', aquaterra_cdc_param('income_home'), 'business', aquaterra_cdc_param('income_business'),
      'landmark', aquaterra_cdc_param('income_landmark'), 'uniqueMult', aquaterra_cdc_param('unique_mult'),
      'capDays', aquaterra_cdc_param('cap_days'), 'codeMinutes', aquaterra_cdc_param('code_minutes'),
      'decorPerPlot', aquaterra_cdc_param('decor_per_plot')),
    'admin', my_role = 'founder',
    'now', floor(extract(epoch FROM now())));
  IF me IS NULL THEN RETURN res || jsonb_build_object('me', NULL); END IF;
  SELECT username INTO u FROM aquaterra_cdc_links WHERE email = me;
  RETURN res || jsonb_build_object('me', jsonb_build_object(
    'name', aquaterra_name(me),
    'username', u,
    'code', (SELECT jsonb_build_object('username', username, 'code', code, 'expires', floor(extract(epoch FROM expires_at)))
      FROM aquaterra_cdc_codes WHERE email = me AND expires_at > now()),
    'owned', COALESCE((SELECT jsonb_agg(jsonb_build_object('edition', c.edition_id, 'asset', a.id, 'index', e.idx, 'name', a.name,
        'kind', aquaterra_cdc_kind(a), 'copies', a.copies, 'cover', a.cover, 'video', a.video, 'plotId', c.plot_id,
        'rate', aquaterra_cdc_rate(aquaterra_cdc_kind(a), a.copies), 'pending', aquaterra_cdc_pending_one(c)) ORDER BY a.name, e.idx)
      FROM aquaterra_cdc_claims c JOIN aquaterra_cdc_editions e ON e.id = c.edition_id JOIN aquaterra_cdc_assets a ON a.id = e.asset_id
      WHERE c.email = me), '[]'::jsonb),
    'pending', COALESCE((SELECT sum(aquaterra_cdc_pending_one(c)) FROM aquaterra_cdc_claims c WHERE c.email = me), 0),
    'plots', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', p.id, 'address', p.address, 'district', p.district,
        'built', EXISTS (SELECT 1 FROM aquaterra_buildings b WHERE b.plot_id = p.id AND b.kind <> 'empty'),
        'nft', (SELECT c.edition_id FROM aquaterra_cdc_claims c JOIN aquaterra_cdc_editions e ON e.id = c.edition_id
          JOIN aquaterra_cdc_assets a ON a.id = e.asset_id
          WHERE c.plot_id = p.id AND aquaterra_cdc_kind(a) IN ('home', 'business', 'landmark') LIMIT 1)) ORDER BY p.id)
      FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = me), '[]'::jsonb),
    'log', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', kind, 'what', what, 'tide', tide, 'at', floor(extract(epoch FROM at))) ORDER BY id DESC)
      FROM (SELECT * FROM aquaterra_cdc_log WHERE email = me ORDER BY id DESC LIMIT 20) x), '[]'::jsonb)));
END $fn$;

-- A GraphQL body that reads the holder of each copy (aliases e0, e1 ...), at most 60 copies.
CREATE OR REPLACE FUNCTION aquaterra_cdc_q_editions(ids text[]) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $fn$
  SELECT jsonb_build_object('query', '{ public { ' || string_agg(format('e%s: edition(id: "%s") { id index owner { username } }', k - 1, x), ' ') || ' } }')
  FROM unnest(ids[1:60]) WITH ORDINALITY AS t(x, k)
$fn$;

-- ------------------------------------------------------------------ public API

CREATE OR REPLACE FUNCTION aquaterra_cdc(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  me text; my_role text; res jsonb := '{}'::jsonb; v_err text;
  u text; v_code text; c aquaterra_cdc_claims; a aquaterra_cdc_assets; v_kind text; pid int; v bigint; ids text[];
BEGIN
  IF COALESCE(req->>'session', '') <> '' THEN
    SELECT p.email, p.role INTO me, my_role
    FROM aquaterra_sessions s JOIN aquaterra_players p ON p.email = s.email
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act NOT IN ('nft', 'nftmap') AND me IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401);
  END IF;

  BEGIN
    IF me IS NOT NULL THEN PERFORM aquaterra_cdc_tidy(me); END IF;

    IF act = 'nftmap' THEN
      RETURN jsonb_build_object('ok', true, 'map', aquaterra_cdc_map(), 'now', floor(extract(epoch FROM now())));

    ELSIF act = 'nft' THEN
      NULL;

    ELSIF act IN ('nftlink', 'nftverify', 'nftrefresh') THEN
      -- every call here reaches Crypto.com: a few an hour per resident
      IF (SELECT count(*) FROM aquaterra_cdc_log WHERE kind = 'check' AND email = me AND at > now() - interval '1 hour')
         >= aquaterra_cdc_param('checks_per_hour') THEN RAISE EXCEPTION 'too_many'; END IF;

      IF act = 'nftlink' THEN
        u := lower(COALESCE(req->>'username', ''));
        IF u ~ '[^a-z0-9_.-]' OR length(u) NOT BETWEEN 2 AND 40 THEN RAISE EXCEPTION 'username'; END IF;
        IF EXISTS (SELECT 1 FROM aquaterra_cdc_links WHERE username = u AND email <> me) THEN RAISE EXCEPTION 'taken'; END IF;
        v_code := 'AQUA-' || upper(substr(encode(sha256(convert_to(me || u || clock_timestamp()::text || random()::text, 'UTF8')), 'hex'), 1, 6));
        INSERT INTO aquaterra_cdc_codes (email, username, code, expires_at)
        VALUES (me, u, v_code, now() + make_interval(mins => aquaterra_cdc_param('code_minutes')::int))
        ON CONFLICT (email) DO UPDATE SET username = EXCLUDED.username, code = EXCLUDED.code, expires_at = EXCLUDED.expires_at;

      ELSIF act = 'nftverify' THEN
        SELECT username INTO u FROM aquaterra_cdc_codes WHERE email = me AND expires_at > now();
        IF u IS NULL THEN RAISE EXCEPTION 'no_code'; END IF;
        INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (me, 'check', 'bio');
        RETURN jsonb_build_object('ok', true, 'check', jsonb_build_object('step', 'bio',
          'body', jsonb_build_object('query', 'query($u: ID!) { public { user(id: $u) { username bio } } }', 'variables', jsonb_build_object('u', u))));

      ELSE -- nftrefresh: read the holders of my copies again, live
        SELECT username INTO u FROM aquaterra_cdc_links WHERE email = me;
        IF u IS NULL THEN RAISE EXCEPTION 'not_linked'; END IF;
        SELECT array_agg(id ORDER BY id) INTO ids FROM (
          SELECT e.id FROM aquaterra_cdc_editions e WHERE e.owner = u
          UNION SELECT cl.edition_id FROM aquaterra_cdc_claims cl WHERE cl.email = me) z;
        IF ids IS NULL THEN
          res := jsonb_build_object('claimed', aquaterra_cdc_claim_all(me));
        ELSE
          INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (me, 'check', 'copies');
          RETURN jsonb_build_object('ok', true, 'check', jsonb_build_object('step', 'copies',
            'body', aquaterra_cdc_q_editions(ids)));
        END IF;
      END IF;

    ELSIF act = 'nftunlink' THEN
      PERFORM aquaterra_cdc_settle(me);
      DELETE FROM aquaterra_cdc_claims WHERE email = me;
      DELETE FROM aquaterra_cdc_links WHERE email = me;
      DELETE FROM aquaterra_cdc_codes WHERE email = me;
      INSERT INTO aquaterra_cdc_log (email, kind) VALUES (me, 'unlink');

    ELSIF act IN ('nftplace', 'nftremove') THEN
      SELECT * INTO c FROM aquaterra_cdc_claims WHERE edition_id = req->>'edition' AND email = me FOR UPDATE;
      IF c.edition_id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      SELECT a2.* INTO a FROM aquaterra_cdc_editions e JOIN aquaterra_cdc_assets a2 ON a2.id = e.asset_id WHERE e.id = c.edition_id;
      v_kind := aquaterra_cdc_kind(a);
      IF act = 'nftremove' THEN
        IF c.plot_id IS NULL THEN RAISE EXCEPTION 'nothing'; END IF;
        PERFORM aquaterra_cdc_settle(me);
        UPDATE aquaterra_cdc_claims SET plot_id = NULL, placed_at = NULL, income_from = NULL WHERE edition_id = c.edition_id;
        INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (me, 'remove', a.name);
      ELSE
        IF v_kind NOT IN ('home', 'business', 'landmark', 'decor') THEN RAISE EXCEPTION 'kind'; END IF;
        pid := NULLIF(req->>'plotId', '')::int;
        IF pid IS NULL OR NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me) THEN RAISE EXCEPTION 'not_owner'; END IF;
        IF c.plot_id = pid THEN RAISE EXCEPTION 'placed'; END IF;
        IF v_kind = 'decor' THEN
          IF (SELECT count(*) FROM aquaterra_cdc_claims c2 JOIN aquaterra_cdc_editions e ON e.id = c2.edition_id
              JOIN aquaterra_cdc_assets a2 ON a2.id = e.asset_id WHERE c2.plot_id = pid AND aquaterra_cdc_kind(a2) = 'decor')
             >= aquaterra_cdc_param('decor_per_plot') THEN RAISE EXCEPTION 'full'; END IF;
        ELSE
          IF NOT COALESCE((SELECT buildable FROM aquaterra_build_sites WHERE plot_id = pid), false) THEN RAISE EXCEPTION 'site'; END IF;
          IF EXISTS (SELECT 1 FROM aquaterra_buildings b WHERE b.plot_id = pid AND b.kind <> 'empty') THEN RAISE EXCEPTION 'built'; END IF;
          IF EXISTS (SELECT 1 FROM aquaterra_cdc_claims c2 JOIN aquaterra_cdc_editions e ON e.id = c2.edition_id
              JOIN aquaterra_cdc_assets a2 ON a2.id = e.asset_id
              WHERE c2.plot_id = pid AND aquaterra_cdc_kind(a2) IN ('home', 'business', 'landmark')) THEN RAISE EXCEPTION 'full'; END IF;
        END IF;
        PERFORM aquaterra_cdc_settle(me);
        UPDATE aquaterra_cdc_claims SET plot_id = pid, placed_at = now(),
          income_from = CASE WHEN v_kind = 'decor' THEN NULL ELSE now() END WHERE edition_id = c.edition_id;
        INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (me, 'place', a.name);
      END IF;

    ELSIF act = 'nftcollect' THEN
      v := aquaterra_cdc_settle(me);
      IF v < 1 THEN RAISE EXCEPTION 'nothing'; END IF;
      res := jsonb_build_object('collected', v);

    ELSIF act = 'nftkind' THEN
      IF my_role IS DISTINCT FROM 'founder' THEN RAISE EXCEPTION 'forbidden'; END IF;
      v_kind := req->>'kind';
      IF v_kind IS NOT NULL AND v_kind NOT IN ('home', 'business', 'landmark', 'vehicle', 'boat', 'decor', 'keepsake') THEN RAISE EXCEPTION 'kind'; END IF;
      UPDATE aquaterra_cdc_assets SET kind_set = NULLIF(v_kind, kind) WHERE id = req->>'asset' RETURNING * INTO a;
      IF a.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (me, 'kind', a.name || ' -> ' || aquaterra_cdc_kind(a));
      -- things that may no longer stand where they are go back to the storeroom
      UPDATE aquaterra_cdc_claims cl SET plot_id = NULL, placed_at = NULL, income_from = NULL
      FROM aquaterra_cdc_editions e WHERE e.id = cl.edition_id AND e.asset_id = a.id AND cl.plot_id IS NOT NULL;

    ELSE
      RAISE EXCEPTION 'action';
    END IF;
  EXCEPTION WHEN OTHERS THEN
    v_err := SQLERRM;
    IF v_err NOT IN ('username', 'taken', 'no_code', 'not_linked', 'too_many', 'not_found', 'nothing', 'kind', 'not_owner', 'placed',
        'full', 'site', 'built', 'forbidden', 'treasury_empty', 'action') THEN
      RAISE;
    END IF;
    RETURN jsonb_build_object('ok', false, 'error', v_err, 'status', CASE WHEN v_err = 'forbidden' THEN 403 ELSE 400 END);
  END;
  RETURN jsonb_build_object('ok', true) || aquaterra_cdc_view(me, my_role) || res;
END $fn$;

-- ------------------------------------------------------------------ for n8n only

-- step bio:    { step, session, data } the Crypto.com answer to the profile query
-- step copies: { step, session, data } the answer to aquaterra_cdc_q_editions
-- step assets: { step, collection, data: { public: { assets: [...] } } } one page of the catalog (sync)
-- step editions: { step, data: { public: { a0: { editions: [...] }, ... } }, assets: [ids in alias order] } (sync)
-- step done:   { step, collection } the sync of a collection finished: copies that changed hands are let go
CREATE OR REPLACE FUNCTION aquaterra_cdc_internal(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  st text := req->>'step'; me text; my_role text; u text; v_code text; bio text; x jsonb; k int; n int := 0; aid text; v_claimed int;
BEGIN
  IF st IN ('bio', 'copies') THEN
    SELECT p.email, p.role INTO me, my_role FROM aquaterra_sessions s JOIN aquaterra_players p ON p.email = s.email
    WHERE s.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
    IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
    IF req->'data' IS NULL OR jsonb_typeof(req->'data') <> 'object' THEN
      RETURN jsonb_build_object('ok', false, 'error', 'cdc_down', 'status', 502);
    END IF;
  END IF;

  IF st = 'bio' THEN
    SELECT username, code INTO u, v_code FROM aquaterra_cdc_codes WHERE email = me AND expires_at > now();
    IF u IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'no_code', 'status', 400); END IF;
    x := req->'data'->'public'->'user';
    IF x IS NULL OR jsonb_typeof(x) <> 'object' OR lower(x->>'username') IS DISTINCT FROM u THEN
      RETURN jsonb_build_object('ok', false, 'error', 'no_profile', 'status', 400);
    END IF;
    bio := upper(COALESCE(x->>'bio', ''));
    IF position(v_code IN bio) = 0 THEN RETURN jsonb_build_object('ok', false, 'error', 'no_match', 'status', 400); END IF;
    IF EXISTS (SELECT 1 FROM aquaterra_cdc_links WHERE username = u AND email <> me) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'taken', 'status', 400);
    END IF;
    PERFORM aquaterra_cdc_settle(me);
    DELETE FROM aquaterra_cdc_claims WHERE email = me;
    INSERT INTO aquaterra_cdc_links (email, username) VALUES (me, u)
    ON CONFLICT (email) DO UPDATE SET username = EXCLUDED.username, linked_at = now();
    DELETE FROM aquaterra_cdc_codes WHERE email = me;
    INSERT INTO aquaterra_cdc_log (email, kind, what) VALUES (me, 'link', u);
    v_claimed := aquaterra_cdc_claim_all(me);
    RETURN jsonb_build_object('ok', true, 'linked', u, 'claimed', v_claimed) || aquaterra_cdc_view(me, my_role);

  ELSIF st = 'copies' THEN
    FOR x IN SELECT value FROM jsonb_each(COALESCE(req->'data'->'public', '{}'::jsonb)) LOOP
      IF jsonb_typeof(x) = 'object' AND x ? 'id' THEN
        UPDATE aquaterra_cdc_editions SET owner = lower(x->'owner'->>'username'), seen_at = now() WHERE id = x->>'id';
      END IF;
    END LOOP;
    v_claimed := aquaterra_cdc_claim_all(me);
    RETURN jsonb_build_object('ok', true, 'claimed', v_claimed) || aquaterra_cdc_view(me, my_role);

  ELSIF st = 'assets' THEN
    IF NOT EXISTS (SELECT 1 FROM aquaterra_cdc_collections WHERE id = req->>'collection') THEN RETURN jsonb_build_object('ok', false, 'error', 'collection'); END IF;
    FOR x IN SELECT value FROM jsonb_array_elements(COALESCE(req->'data'->'public'->'assets', '[]'::jsonb)) LOOP
      CONTINUE WHEN COALESCE(x->>'id', '') ~ '[^a-f0-9]' OR length(COALESCE(x->>'id', '')) NOT BETWEEN 16 AND 64;
      INSERT INTO aquaterra_cdc_assets (id, collection_id, name, description, copies, cover, video, kind, seen_at)
      VALUES (x->>'id', req->>'collection', left(COALESCE(x->>'name', '?'), 120), left(x->>'description', 2000),
        greatest(1, COALESCE((x->>'copies')::int, 1)), x->'cover'->>'url',
        CASE WHEN lower(right(x->'main'->>'url', 5)) IN ('.webm', '.mp4', '.mov') OR lower(right(x->'main'->>'url', 4)) IN ('.mp4', '.mov') THEN x->'main'->>'url' END,
        aquaterra_cdc_guess(x->>'name'), now())
      ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, copies = EXCLUDED.copies,
        cover = EXCLUDED.cover, video = EXCLUDED.video, kind = EXCLUDED.kind, seen_at = now();
      n := n + 1;
    END LOOP;
    RETURN jsonb_build_object('ok', true, 'assets', n);

  ELSIF st = 'editions' THEN
    k := 0;
    FOR aid IN SELECT value FROM jsonb_array_elements_text(COALESCE(req->'assets', '[]'::jsonb)) LOOP
      FOR x IN SELECT value FROM jsonb_array_elements(COALESCE(req->'data'->'public'->('a' || k)->'editions', '[]'::jsonb)) LOOP
        IF COALESCE(x->>'id', '') !~ '[^a-f0-9]' AND length(COALESCE(x->>'id', '')) BETWEEN 16 AND 64 AND EXISTS (SELECT 1 FROM aquaterra_cdc_assets WHERE id = aid) THEN
          INSERT INTO aquaterra_cdc_editions (id, asset_id, idx, owner, seen_at)
          VALUES (x->>'id', aid, COALESCE((x->>'index')::int, 0), lower(x->'owner'->>'username'), now())
          ON CONFLICT (id) DO UPDATE SET owner = EXCLUDED.owner, idx = EXCLUDED.idx, seen_at = now();
          n := n + 1;
        END IF;
      END LOOP;
      k := k + 1;
    END LOOP;
    RETURN jsonb_build_object('ok', true, 'editions', n);

  ELSIF st = 'done' THEN
    UPDATE aquaterra_cdc_collections SET synced_at = now() WHERE id = req->>'collection';
    n := aquaterra_cdc_release_lost();
    PERFORM aquaterra_cdc_tidy(NULL);
    -- residents with a linked profile get the copies they now hold
    FOR me IN SELECT email FROM aquaterra_cdc_links LOOP PERFORM aquaterra_cdc_claim_all(me); END LOOP;
    INSERT INTO aquaterra_cdc_log (kind, what) VALUES ('sync', req->>'collection');
    RETURN jsonb_build_object('ok', true, 'released', n,
      'assets', (SELECT count(*) FROM aquaterra_cdc_assets), 'editions', (SELECT count(*) FROM aquaterra_cdc_editions));

  ELSIF st = 'plan' THEN
    -- what the sync should read: enabled collections and their known assets
    RETURN jsonb_build_object('ok', true, 'collections', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id,
      'assets', COALESCE((SELECT jsonb_agg(a.id ORDER BY a.id) FROM aquaterra_cdc_assets a WHERE a.collection_id = co.id), '[]'::jsonb)))
      FROM aquaterra_cdc_collections co WHERE enabled), '[]'::jsonb));
  END IF;
  RETURN jsonb_build_object('ok', false, 'error', 'step');
END $fn$;
