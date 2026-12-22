-- AquaTerra World: what stands on a plot goes with the plot.
-- One-off migration, safe to run again. Needs server/industry/industry.sql; craft lines if they are live.
-- n8n runs this text: no double dollar quotes, no positional parameters.
--
-- A plot can change hands in many places (agency, bundles, auctions, Rainbowland trades, sale to the state).
-- Companies, automatic lines and fields keep their own owner column, so before this a seller kept a working
-- company on land they no longer had, and the new owner could neither use nor clear the plot.
--   * New owner: the company, the automatic line and the field go to them. Goods made so far go to the seller.
--   * Back to the Reserve: the land is cleared, as with "dismantle".
--   * A deleted account only changes its name to an anonymous one: nothing is touched here.

CREATE OR REPLACE FUNCTION aquaterra_plot_handover_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE heir text := CASE WHEN TG_OP = 'UPDATE' THEN NEW.owner END;
BEGIN
  IF heir LIKE '%@deleted.invalid' THEN RETURN NULL; END IF;
  PERFORM aquaterra_ind_collect(OLD.plot_id, OLD.owner);
  IF heir IS NULL THEN
    DELETE FROM aquaterra_works WHERE plot_id = OLD.plot_id;
    DELETE FROM aquaterra_farm_fields WHERE plot_id = OLD.plot_id;
  ELSE
    UPDATE aquaterra_works SET owner = heir, since = now() WHERE plot_id = OLD.plot_id;
    UPDATE aquaterra_farm_fields SET owner = heir WHERE plot_id = OLD.plot_id;
  END IF;
  IF to_regclass('aquaterra_craft_lines') IS NOT NULL THEN
    IF heir IS NULL THEN DELETE FROM aquaterra_craft_lines WHERE plot_id = OLD.plot_id;
    ELSE UPDATE aquaterra_craft_lines SET email = heir, since = now() WHERE plot_id = OLD.plot_id; END IF;
  END IF;
  IF to_regclass('aquaterra_career_ventures') IS NOT NULL THEN DELETE FROM aquaterra_career_ventures WHERE plot_id = OLD.plot_id; END IF;
  RETURN NULL;
END $fn$;

DROP TRIGGER IF EXISTS aquaterra_plot_handover ON aquaterra_plot_owners;
CREATE TRIGGER aquaterra_plot_handover AFTER UPDATE OF owner ON aquaterra_plot_owners
  FOR EACH ROW WHEN (OLD.owner IS DISTINCT FROM NEW.owner) EXECUTE FUNCTION aquaterra_plot_handover_tg();
DROP TRIGGER IF EXISTS aquaterra_plot_handover_del ON aquaterra_plot_owners;
CREATE TRIGGER aquaterra_plot_handover_del AFTER DELETE ON aquaterra_plot_owners
  FOR EACH ROW EXECUTE FUNCTION aquaterra_plot_handover_tg();
