-- AquaTerra World: where a newcomer first appears (2026-11-27, decision of Alexander).
-- One-off migration, safe to run again. Run after travel.sql and boats.sql: it replaces
-- aquaterra_player_where() from travel.sql (the only other definition).
-- n8n runs this text: no double dollar quotes (use $fn$), no positional parameters.
--
--  * A newcomer appears on a random land plot of their home district, not all on one
--    tile at the town centre.
--  * No home district chosen (skipped at sign-up, or not asked yet): a random district
--    (2026-12-19, Alexander), not all in the capital. Any district on the main map that
--    governs itself, has a town on land and free-standing land plots by it; never Terra
--    Incognita (Stone Age, fog) nor Rainbowland/Prism Hills (their own maps). That district
--    also becomes the default home (chosen = false), so the first real choice is still free,
--    and the newcomer who has not travelled yet moves there at once.
--  * Only land (isle >= 0, never water), and on the same piece of land as the town centre
--    when that is known, so nobody starts on an islet and needs a boat to reach town.
--  * They stand "on" the plot (spot 'plot'), like a resident who walked there; nothing is
--    bought and the owner of the plot, if any, keeps it.
--  * If the district has no such plot (registry not synced yet), the town centre as before.
--  * Residents already placed stay where they are.

-- A random district for a newcomer's default home; the capital if none fits yet.
CREATE OR REPLACE FUNCTION aquaterra_random_home() RETURNS int LANGUAGE sql VOLATILE AS $fn$
  SELECT COALESCE(
    (SELECT d.id FROM aquaterra_districts d
      WHERE d.merged_into IS NULL AND d.id < 1000 AND d.land <> 'Terra Incognita'
        AND d.isle IS NOT NULL AND d.isle >= 0
        AND EXISTS (SELECT 1 FROM aquaterra_plots q WHERE q.district = d.name AND q.isle = d.isle
                      AND q.ax IS NOT NULL AND q.ay IS NOT NULL)
      ORDER BY random() LIMIT 1),
    (SELECT id FROM aquaterra_districts WHERE capital ORDER BY id LIMIT 1))
$fn$;

-- Every default home (chosen = false: skip at sign-up, or the governance tick) is a random
-- district, whatever district the caller passed (they pass the capital).
CREATE OR REPLACE FUNCTION aquaterra_residents_default_home() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  IF NOT NEW.chosen THEN NEW.district_id := COALESCE(aquaterra_random_home(), NEW.district_id); END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_residents_default_home ON aquaterra_residents;
CREATE TRIGGER aquaterra_residents_default_home BEFORE INSERT ON aquaterra_residents
  FOR EACH ROW EXECUTE FUNCTION aquaterra_residents_default_home();

-- The first real choice of home: a newcomer who has not travelled yet and still stands on
-- the plot they were dropped on moves to the new home (they appear there at the next look).
CREATE OR REPLACE FUNCTION aquaterra_residents_first_choice() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  IF NOT OLD.chosen AND NEW.chosen AND NEW.district_id <> OLD.district_id THEN
    DELETE FROM aquaterra_locations l
     WHERE l.email = NEW.email AND l.district_id = OLD.district_id AND COALESCE(l.trips, 0) = 0 AND l.spot IN ('plot', 'centre');
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_residents_first_choice ON aquaterra_residents;
CREATE TRIGGER aquaterra_residents_first_choice AFTER UPDATE ON aquaterra_residents
  FOR EACH ROW EXECUTE FUNCTION aquaterra_residents_first_choice();

CREATE OR REPLACE FUNCTION aquaterra_player_where(who text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE l aquaterra_locations; home int; d aquaterra_districts; p aquaterra_plots;
BEGIN
  SELECT * INTO l FROM aquaterra_locations WHERE email = who;
  IF l.email IS NULL THEN
    IF NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = who) THEN RETURN NULL; END IF;
    SELECT r.district_id INTO home FROM aquaterra_residents r WHERE r.email = who;
    IF home IS NULL AND EXISTS (SELECT 1 FROM aquaterra_players WHERE email = who AND display_name IS NOT NULL) THEN
      -- a named citizen with no home yet: a random default home (the trigger picks it), stand there
      home := aquaterra_random_home();
      IF home IS NOT NULL THEN
        INSERT INTO aquaterra_residents (email, district_id, chosen) VALUES (who, home, false)
          ON CONFLICT (email) DO NOTHING;
        SELECT r.district_id INTO home FROM aquaterra_residents r WHERE r.email = who;
      END IF;
    END IF;
    home := COALESCE(home, aquaterra_random_home(), 0);
    SELECT * INTO d FROM aquaterra_districts WHERE id = home;
    IF d.id IS NULL THEN RETURN NULL; END IF;
    SELECT * INTO p FROM aquaterra_plots q
    WHERE q.district = d.name AND q.ax IS NOT NULL AND q.ay IS NOT NULL
      AND q.isle IS NOT NULL AND q.isle >= 0
      AND (d.isle IS NULL OR d.isle < 0 OR q.isle = d.isle)
    ORDER BY random() LIMIT 1;
    IF p.id IS NOT NULL THEN
      INSERT INTO aquaterra_locations (email, district_id, spot, plot_id, x, y)
      VALUES (who, d.id, 'plot', p.id, p.ax, p.ay)
      ON CONFLICT (email) DO NOTHING;
    ELSE
      INSERT INTO aquaterra_locations (email, district_id, spot, x, y)
      VALUES (who, d.id, 'centre', COALESCE(d.cx, 0), COALESCE(d.cy, 0))
      ON CONFLICT (email) DO NOTHING;
    END IF;
    SELECT * INTO l FROM aquaterra_locations WHERE email = who;
    IF l.email IS NULL THEN RETURN NULL; END IF;
  END IF;
  RETURN aquaterra_travel_location_json(l);
END $fn$;
