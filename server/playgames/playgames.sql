-- AquaTerra achievements for Google Play Games (2026-12-30). One-off migration, safe to run again.
-- Run after economy, farm, build, travel, arcade, quests, sea, forage, garage, freight, craft, guilds, city,
-- governance, projects (streaks) and levels.
-- Only counts what a resident has already done: nothing is written, no Tide and no goods are given.
-- The Android app hands these numbers to Google Play Games, which keeps the achievements.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters, no apostrophes in comments.

CREATE OR REPLACE FUNCTION aquaterra_playgames_progress(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
WITH farm AS (
  SELECT count(*) FILTER (WHERE kind = 'plant') AS plant, count(*) FILTER (WHERE kind = 'harvest') AS harvest
  FROM aquaterra_farm_log WHERE email = me
), trips AS (
  SELECT count(*) AS n, count(DISTINCT to_district) AS places FROM aquaterra_trips WHERE email = me
), mine AS (
  SELECT count(*) AS plots,
    count(*) FILTER (WHERE b.kind IN ('cottage', 'tower') AND b.ready_at <= now()) AS homes,
    count(*) FILTER (WHERE b.kind = 'tower' AND b.ready_at <= now()) AS towers,
    COALESCE(max(aquaterra_building_level(b)), 0) AS level
  FROM aquaterra_plot_owners o LEFT JOIN aquaterra_buildings b ON b.plot_id = o.plot_id WHERE o.owner = me
), arc AS (
  SELECT count(*) AS n, count(*) FILTER (WHERE won) AS won FROM aquaterra_arcade_runs WHERE player = me AND status = 'done'
), sea AS (SELECT count(*) AS n FROM aquaterra_sea_trips WHERE email = me AND hauled_at IS NOT NULL
), forage AS (SELECT count(*) AS n FROM aquaterra_forage_taken WHERE email = me
), quests AS (SELECT count(*) AS n FROM aquaterra_quest_claims WHERE player = me
), streak AS (SELECT COALESCE(max(best), 0) AS n FROM aquaterra_streaks WHERE email = me
), civic AS (
  SELECT (SELECT count(*) FROM aquaterra_gov_signatures WHERE email = me) + (SELECT count(*) FROM aquaterra_gov_votes WHERE voter = me) AS n
), craft AS (SELECT count(*) AS n FROM aquaterra_craft_log WHERE email = me AND plot_id IS NULL
), freight AS (SELECT count(*) AS n FROM aquaterra_freight_shipments WHERE email = me AND done_at IS NOT NULL
), city AS (SELECT count(*) AS n FROM aquaterra_city_deliveries WHERE email = me
), guild AS (SELECT count(*) AS n FROM aquaterra_guild_members WHERE email = me
), visits AS (SELECT count(*) AS n FROM aquaterra_plot_visits WHERE guest = me
), cars AS (SELECT count(*) AS n FROM aquaterra_vehicles WHERE email = me)
SELECT jsonb_build_object(
  'resident', 1, 'plant', farm.plant, 'harvest', farm.harvest, 'trips', trips.n, 'places', trips.places,
  'plots', mine.plots, 'homes', mine.homes, 'towers', mine.towers, 'level', mine.level,
  'arcade', arc.n, 'arcade_won', arc.won, 'sea', sea.n, 'forage', forage.n, 'quests', quests.n, 'streak', streak.n,
  'civic', civic.n, 'craft', craft.n, 'freight', freight.n, 'city', city.n, 'guild', guild.n, 'visits', visits.n, 'vehicles', cars.n)
FROM farm, trips, mine, arc, sea, forage, quests, streak, civic, craft, freight, city, guild, visits, cars
$fn$;

-- Public step, from the webhook: my own numbers only.
CREATE OR REPLACE FUNCTION aquaterra_playgames(req jsonb) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE me text := aquaterra_session_email(req->>'session');
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF COALESCE(req->>'action', '') <> 'progress' THEN RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400); END IF;
  RETURN jsonb_build_object('ok', true, 'status', 200, 'progress', aquaterra_playgames_progress(me));
END $fn$;
