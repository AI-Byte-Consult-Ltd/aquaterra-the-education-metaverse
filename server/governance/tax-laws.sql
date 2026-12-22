-- AquaTerra: every tax is a law (decision of Alexander, 2026-12-22). One-off migration, safe to run again.
-- Run after economy.sql, build.sql and the governance files. No double dollar quotes, no positional parameters.
--
-- Three charges of the state were settings of the Founder that citizens could not vote on: the transfer fee, the
-- building permit and the extra tax on tall towers. They are laws now. The game keeps reading its own settings table;
-- a trigger copies a new value there at once, in the same transaction as the law. The Founder's settings page still
-- works: a change there updates the law, so both always show the same number.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label)
SELECT x.key, x.value, x.lo, x.hi, x.label FROM (
  SELECT key, value, 0 AS lo, 1000 AS hi, 'Fee on transfers between residents, basis points (100 = 1%), to the State Treasury' AS label
    FROM aquaterra_economy_params WHERE key = 'transfer_fee_bp'
  UNION ALL SELECT key, value, 0, 50, 'Building permit, % of the construction cost, to the State Treasury'
    FROM aquaterra_build_params WHERE key = 'permit_pct'
  UNION ALL SELECT key, value, 0, 10, 'Extra income tax for every tower level above 10 floors, %'
    FROM aquaterra_build_params WHERE key = 'tower_tax_step_pct') x
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_law_to_setting_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  IF NEW.key = 'transfer_fee_bp' THEN
    UPDATE aquaterra_economy_params SET value = NEW.value WHERE key = NEW.key AND value IS DISTINCT FROM NEW.value;
  ELSE
    UPDATE aquaterra_build_params SET value = NEW.value WHERE key = NEW.key AND value IS DISTINCT FROM NEW.value;
  END IF;
  RETURN NULL;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_setting_to_law_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  UPDATE aquaterra_gov_params SET value = NEW.value, updated_at = now() WHERE key = NEW.key AND value IS DISTINCT FROM NEW.value;
  RETURN NULL;
END $fn$;

DROP TRIGGER IF EXISTS aquaterra_law_to_setting ON aquaterra_gov_params;
CREATE TRIGGER aquaterra_law_to_setting AFTER UPDATE OF value ON aquaterra_gov_params FOR EACH ROW
  WHEN (NEW.key IN ('transfer_fee_bp', 'permit_pct', 'tower_tax_step_pct') AND NEW.value IS DISTINCT FROM OLD.value)
  EXECUTE FUNCTION aquaterra_law_to_setting_tg();
DROP TRIGGER IF EXISTS aquaterra_setting_to_law ON aquaterra_economy_params;
CREATE TRIGGER aquaterra_setting_to_law AFTER UPDATE OF value ON aquaterra_economy_params FOR EACH ROW
  WHEN (NEW.key = 'transfer_fee_bp' AND NEW.value IS DISTINCT FROM OLD.value) EXECUTE FUNCTION aquaterra_setting_to_law_tg();
DROP TRIGGER IF EXISTS aquaterra_setting_to_law ON aquaterra_build_params;
CREATE TRIGGER aquaterra_setting_to_law AFTER UPDATE OF value ON aquaterra_build_params FOR EACH ROW
  WHEN (NEW.key IN ('permit_pct', 'tower_tax_step_pct') AND NEW.value IS DISTINCT FROM OLD.value) EXECUTE FUNCTION aquaterra_setting_to_law_tg();
