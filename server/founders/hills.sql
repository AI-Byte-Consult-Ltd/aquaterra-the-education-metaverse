-- AquaTerra: Expo Hills on sale, sixteen monuments, one of each in the whole world (Alexander, 2026-12-28).
-- One-off migration, safe to run again. Run after monuments.sql; after a new run of monuments.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * The same rules as in Expo Park: one owner each, the name on the plate, held while somebody pays, a late payment
--    waits for a refund. Beauty only: no income, no votes.
--  * Packs 21..36 on the site, products mon_* in Google Play for apps that know the island (v >= 194).
--  * The answer of founders lists them apart, under hills: apps from before the island cannot show them and break on
--    an id they do not know.
--  * hills_enabled is 0 until the version with the island is out. 1 opens the sale.

INSERT INTO aquaterra_monuments (id, pack, sku, label) VALUES
  ('redgate', 21, 'mon_redgate', 'Red Gate on the Water'),
  ('turtle', 22, 'mon_turtle', 'Turtle Tower of the Lake'),
  ('windmill', 23, 'mon_windmill', 'Windmill of the Green Hill'),
  ('pillar', 24, 'mon_pillar', 'Lotus on One Pillar'),
  ('aqueduct', 25, 'mon_aqueduct', 'Old Stone Aqueduct'),
  ('bridge', 26, 'mon_bridge', 'Bridge of a Hundred Lanterns'),
  ('pagoda', 27, 'mon_pagoda', 'Pagoda of Nine Winds'),
  ('citadel', 28, 'mon_citadel', 'Citadel in the Mist'),
  ('noongate', 29, 'mon_noongate', 'Imperial Noon Gate'),
  ('columns', 30, 'mon_columns', 'Temple of White Columns'),
  ('fivelotus', 31, 'mon_fivelotus', 'Temple of the Five Lotuses'),
  ('rose', 32, 'mon_rose', 'Rose Rock Gate'),
  ('gardens', 33, 'mon_gardens', 'Hanging Gardens'),
  ('greatwall', 34, 'mon_greatwall', 'Great Wall of the Hills'),
  ('castle', 35, 'mon_castle', 'Castle above the Clouds'),
  ('colossus', 36, 'mon_colossus', 'Colossus of the Harbour')
ON CONFLICT (id) DO NOTHING;

-- As in Expo Park: 100 Tide a euro, and 1.10 USDT a euro.
INSERT INTO aquaterra_exchange_params (key, value, note)
SELECT 'pack_' || p || '_' || k, CASE k WHEN 'tide' THEN eur + 1 WHEN 'eur_cents' THEN eur ELSE (eur + 1) * 11000 END, 'Expo Hills: ' || m.label || ', ' || k
FROM (VALUES (21, 499), (22, 599), (23, 999), (24, 1299), (25, 1499), (26, 1799), (27, 1999), (28, 2999), (29, 3499), (30, 3999),
             (31, 4499), (32, 4999), (33, 6999), (34, 7999), (35, 8999), (36, 9999)) AS v(p, eur)
JOIN aquaterra_monuments m ON m.pack = v.p CROSS JOIN (VALUES ('tide'), ('eur_cents'), ('usdt_micro')) AS x(k)
ON CONFLICT (key) DO NOTHING;
INSERT INTO aquaterra_exchange_params (key, value, note) VALUES ('hills_enabled', 0, 'Expo Hills monuments on sale (1) or not (0)')
ON CONFLICT (key) DO NOTHING;
INSERT INTO aquaterra_store_packs (sku, tide, label, sort, active, store, starter)
SELECT m.sku, aquaterra_xp('pack_' || m.pack || '_tide'), m.label, 49 + m.pack, true, 'play', false FROM aquaterra_monuments m WHERE m.pack >= 21
ON CONFLICT (sku) DO NOTHING;

-- Is the place of this pack open for sale?
CREATE OR REPLACE FUNCTION aquaterra_monument_place_on(p int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(aquaterra_xp('monuments_enabled'), 0) = 1 AND (p < 21 OR COALESCE(aquaterra_xp('hills_enabled'), 0) = 1)
$fn$;

-- As in monuments.sql, with the switch of the island.
CREATE OR REPLACE FUNCTION aquaterra_monument_open(acct text, p int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_monument_place_on(p) AND EXISTS (SELECT 1 FROM aquaterra_monuments m WHERE m.pack = p AND m.sold_at IS NULL
      AND NOT aquaterra_one_held(acct, p, m.sku))
    AND NOT EXISTS (SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack = p AND status = 'pending' AND method <> 'card' AND expires_at > now())
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_monuments_list(acct text, lo int, hi int) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(jsonb_agg(jsonb_build_object('id', m.id, 'pack', m.pack, 'sku', m.sku,
    'tide', aquaterra_xp('pack_' || m.pack || '_tide'), 'eurCents', aquaterra_xp('pack_' || m.pack || '_eur_cents'),
    'usdtMicro', aquaterra_xp('pack_' || m.pack || '_usdt_micro'),
    'croMicro', CASE WHEN aquaterra_xp('cro_rate_at') > extract(epoch FROM now()) - 3600 AND aquaterra_xp('cro_usd_micro') > 0
                     THEN ceil(aquaterra_xp('pack_' || m.pack || '_usdt_micro')::numeric * 1000000 / aquaterra_xp('cro_usd_micro'))::bigint END,
    'sold', m.sold_at IS NOT NULL, 'mine', m.owner IS NOT NULL AND m.owner = acct,
    'name', CASE WHEN m.sold_at IS NOT NULL THEN COALESCE(p.display_name, 'Citizen') END, 'handle', p.handle,
    'held', m.sold_at IS NULL AND aquaterra_one_held(acct, m.pack, m.sku),
    'open', aquaterra_monument_place_on(m.pack) AND m.sold_at IS NULL AND (acct IS NULL OR aquaterra_monument_open(acct, m.pack))) ORDER BY m.pack), '[]'::jsonb)
  FROM aquaterra_monuments m LEFT JOIN aquaterra_players p ON p.email = m.owner WHERE m.pack BETWEEN lo AND hi
$fn$;
CREATE OR REPLACE FUNCTION aquaterra_monuments_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS
$fn$ SELECT aquaterra_monuments_list(acct, 11, 20) $fn$;
-- Nothing before the sale opens, so the card of a monument says that it is not on sale yet.
CREATE OR REPLACE FUNCTION aquaterra_hills_json(acct text) RETURNS jsonb LANGUAGE sql STABLE AS
$fn$ SELECT CASE WHEN COALESCE(aquaterra_xp('hills_enabled'), 0) = 1 OR EXISTS (SELECT 1 FROM aquaterra_monuments WHERE pack >= 21 AND sold_at IS NOT NULL)
  THEN aquaterra_monuments_list(acct, 21, 36) ELSE '[]'::jsonb END $fn$;

-- Hooks into the live functions. Each line must be found exactly the given number of times.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_exchange(jsonb)', 2, 'v_pack NOT BETWEEN 1 AND 20 ', 'v_pack NOT BETWEEN 1 AND 36 ', 'BETWEEN 1 AND 36'),
    (2, 'aquaterra_exchange(jsonb)', 1, ' || '' in Expo Park, AquaTerra World (with ''',
      ' || CASE WHEN o.pack >= 21 THEN '' on Expo Hills'' ELSE '' in Expo Park'' END || '', AquaTerra World (with ''', 'on Expo Hills'),
    (3, 'aquaterra_play(jsonb)', 1, 'AND (aquaterra_monument_pack(sku) IS NULL OR (coalesce((req->>''v'')::int, 0) >= 192',
      'AND (aquaterra_monument_pack(sku) IS NULL OR (coalesce((req->>''v'')::int, 0) >= CASE WHEN aquaterra_monument_pack(sku) >= 21 THEN 194 ELSE 192 END'
      || ' AND aquaterra_monument_place_on(aquaterra_monument_pack(sku))', 'aquaterra_monument_place_on'),
    (4, 'aquaterra_founders(jsonb)', 1, '''monuments'', aquaterra_monuments_json(me),',
      '''monuments'', aquaterra_monuments_json(me), ''hills'', aquaterra_hills_json(me),', 'aquaterra_hills_json')
  ) AS x(i, fn, times, a, b, done) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> r.times THEN RAISE EXCEPTION 'hills: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
