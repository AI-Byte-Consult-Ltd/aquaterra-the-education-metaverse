-- AquaTerra 1.7.3: Tide from app store packs can be spent on everything the world itself sells (2026-12-22).
-- One-off migration, safe to run again. Run after msstore.sql and every file that defines the functions below
-- (build, piers, levels, farm, growth, industry, tech, craft, career, decor, garage, sea, season, storm, storage, roads,
-- travel, nobility). After a new run of any of them run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text, no apostrophes in comments.
--
-- The bug: Store Tide may not be sent, sold or withdrawn, so it counts as locked (aquaterra_locked). Homes, boats, vehicles,
-- decor, roads and the rest asked for unlocked Tide too, so a resident who bought a pack could pay for land and nothing else,
-- while the shop says the Tide is spent in the world.
--
-- The rule now: what goes to the Reserve or the State for good may be paid with Store Tide. Those places look at
-- aquaterra_locked_base (welcome and swap coins only: they stay for land and travel, as before). Everything where Tide can
-- reach another resident or come back to the wallet keeps the full lock: transfers, the Tide market, the bridge, the
-- bank, bonds, auctions, the Harvest Market, First Light Realty, copies of Atelier designs, guild funds, arcade pools,
-- hunts, freight and the caravan.

-- Store Tide not yet spent. Before, all welcome coins were taken as spent first, even while they were still in the
-- wallet; now only the welcome and swap coins that are really used are taken off the spending.
CREATE OR REPLACE FUNCTION aquaterra_store_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  WITH s AS (SELECT COALESCE(sum(amount), 0) AS bought FROM aquaterra_ledger WHERE kind = 'store_purchase' AND to_account = acct)
  SELECT CASE WHEN s.bought = 0 THEN 0 ELSE greatest(0, s.bought - greatest(0,
    COALESCE((SELECT sum(l.amount) FROM aquaterra_ledger l
              WHERE l.from_account = acct
                AND l.to_account NOT IN ('market:escrow', 'bridge:cronos')
                AND NOT EXISTS (SELECT 1 FROM aquaterra_players p WHERE p.email = l.to_account)), 0)
    - greatest(0, COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE to_account = acct AND kind IN ('welcome', 'nft_swap_tide')), 0)
                  - aquaterra_locked_base(acct))))
  END::bigint FROM s
$fn$;

-- What a resident may pay to the world itself.
CREATE OR REPLACE FUNCTION aquaterra_world_free(who text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0) - aquaterra_locked_base(who))::bigint
$fn$;

DO $do$
DECLARE def text; r record; n int;
BEGIN
  -- everything these functions sell is paid to the Reserve or the State
  FOR r IN SELECT p.oid::regprocedure AS fn FROM pg_proc p WHERE p.pronamespace = 'public'::regnamespace AND p.proname IN (
    'aquaterra_build', 'aquaterra_pier', 'aquaterra_estates', 'aquaterra_tech', 'aquaterra_tech_tree', 'aquaterra_craft',
    'aquaterra_career', 'aquaterra_career_view', 'aquaterra_nobility', 'aquaterra_nobility_view', 'aquaterra_roads', 'aquaterra_road_check',
    'aquaterra_travel', 'aquaterra_storage', 'aquaterra_storage_tick',
    'aquaterra_decor_free', 'aquaterra_garage_free', 'aquaterra_sea_free', 'aquaterra_season_free', 'aquaterra_storm_free')
  LOOP
    def := pg_get_functiondef(r.fn);
    IF position('aquaterra_locked(' IN def) > 0 THEN EXECUTE replace(def, 'aquaterra_locked(', 'aquaterra_locked_base('); END IF;
  END LOOP;

  -- functions that sell both ways: only these lines
  FOR r IN SELECT * FROM (VALUES
    -- a copy of a design pays its creator: keeps the full lock
    (1, 'aquaterra_decor(jsonb)', 'IF aquaterra_decor_free(me) < ds.price THEN', 'IF aquaterra_arc_free(me) < ds.price THEN'),
    (2, 'aquaterra_farm(jsonb)', 'IF aquaterra_arc_free(me) < v_seed THEN', 'IF aquaterra_world_free(me) < v_seed THEN'),
    (3, 'aquaterra_farm_plus(jsonb)', 'v_free := aquaterra_arc_free(me);', 'v_free := aquaterra_world_free(me);'),
    (4, 'aquaterra_industry(jsonb)', 'IF aquaterra_arc_free(me) < t.cost + v_fee THEN', 'IF aquaterra_world_free(me) < t.cost + v_fee THEN'),
    -- what the pages show as money for seeds and works
    (5, 'aquaterra_farm(jsonb)', '''free'', aquaterra_arc_free(me));', '''free'', aquaterra_world_free(me));'),
    (6, 'aquaterra_industry(jsonb)', '''free'', aquaterra_arc_free(me));', '''free'', aquaterra_world_free(me));')
  ) AS x(i, fn, a, b) ORDER BY i LOOP
    CONTINUE WHEN to_regprocedure(r.fn) IS NULL;
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.b IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'spend: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
