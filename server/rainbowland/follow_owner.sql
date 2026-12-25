-- AquaTerra 1.9.2: plots of Rainbowland and Prism Hills can be sold like any plot. One-off migration (never per request). Safe to run again.
-- The maps of the two continents keep the holder of a cell themselves: when the plot changes hands, the cell follows.
CREATE OR REPLACE FUNCTION aquaterra_cells_follow_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  UPDATE aquaterra_rainbow_cells SET email = NEW.owner WHERE plot_id = NEW.plot_id AND email IS DISTINCT FROM NEW.owner;
  UPDATE aquaterra_prism_cells SET email = NEW.owner WHERE plot_id = NEW.plot_id AND email IS DISTINCT FROM NEW.owner;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_cells_follow ON aquaterra_plot_owners;
CREATE TRIGGER aquaterra_cells_follow AFTER UPDATE OF owner ON aquaterra_plot_owners
  FOR EACH ROW WHEN (NEW.plot_id >= 1000000 AND OLD.owner IS DISTINCT FROM NEW.owner) EXECUTE FUNCTION aquaterra_cells_follow_tg();
