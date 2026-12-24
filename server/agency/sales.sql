-- AquaTerra 1.8.2: residents sell as much as they like. One-off migration (never per request). Safe to run again.
-- Run after agency.sql, decor.sql and handover.sql (what stands on a plot goes with the plot).
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * No cap on open listings and bundles any more (it was 30 and 5): the two laws stay, far out of reach.
--  * A plot with a crop on it can be sold. This was what stopped most sellers: a farmer has a crop on nearly every
--    plot, and planting after listing closed the listing. The crop goes to the buyer with the land.
--    Pledged plots and plots at a land auction still wait: the bank or the court has a say in them.
--  * The state still buys a plot only without a crop, else the harvest would be lost.

UPDATE aquaterra_gov_params SET value = 100000, max_value = 100000 WHERE key = 'agency_max_listings' AND value < 100000;
UPDATE aquaterra_decor_params SET value = 100000 WHERE key = 'bundle_max_open' AND value < 100000;

CREATE OR REPLACE FUNCTION aquaterra_agency_plot_block(pid int) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM aquaterra_bank_loans WHERE collateral_plot = pid AND status = 'open') THEN 'pledged'
    WHEN EXISTS (SELECT 1 FROM aquaterra_land_auctions WHERE plot_id = pid AND status = 'open') THEN 'auction'
  END
$fn$;

DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_state_appraise(int, text)'::regprocedure);
  a text := 'IF blk IS NULL AND held < ';
BEGIN
  IF position('aquaterra_farm_fields' IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'sales: hook not found once'; END IF;
  EXECUTE replace(def, a, 'IF blk IS NULL AND EXISTS (SELECT 1 FROM aquaterra_farm_fields WHERE plot_id = pid) THEN blk := ''field''; END IF;' || chr(10) || '  ' || a);
END $do$;
