-- AquaTerra: a vote changes the game by itself. One-off migration, 2026-12-22, for a database that already runs the game.
-- Same text as functions.sql and tax-laws.sql. Safe to run again. Run as one query (one transaction).

CREATE OR REPLACE FUNCTION aquaterra_gov_nics_ai(pid int) RETURNS TABLE (choice text, reason text)
LANGUAGE plpgsql STABLE AS $fn$
DECLARE p aquaterra_gov_proposals; v numeric; n numeric; cap numeric; waiting int; prev jsonb;
BEGIN
  SELECT * INTO p FROM aquaterra_gov_proposals WHERE id = pid;
  IF p.kind = 'charter' AND (p.title || ' ' || p.body) ~* '(permanent|seat [123]\M|founder|nics ai|city mind)'
     AND (p.title || ' ' || p.body) ~* '(remov|abolish|replac|strip|expel|revok|end the|dissolv)' THEN
    RETURN QUERY SELECT 'no', 'Rule C1: Article 1 of the Tide Charter is entrenched. The three permanent seats cannot be changed.'; RETURN;
  END IF;
  IF p.kind = 'set_param' THEN
    v := aquaterra_gov_param(p.payload->>'key'); n := (p.payload->>'value')::numeric;
    IF p.payload->>'key' ~ '(_tax_pct|_tax_step_pct|_duty_pct|permit_pct|_fee_pct)\Z' AND abs(n - v) > 2 THEN
      RETURN QUERY SELECT 'no', format('Rule E1: taxes move at most 2 points at a time (now %s%%, asked %s%%). Propose a smaller step.', v, n); RETURN;
    END IF;
    -- rates in basis points: the transfer fee moves 2 points at most, the weekly land tax a tenth of a point
    cap := CASE p.payload->>'key' WHEN 'transfer_fee_bp' THEN 200 WHEN 'land_tax_week_bp' THEN 10 END;
    IF cap IS NOT NULL AND abs(n - v) > cap THEN
      RETURN QUERY SELECT 'no', format('Rule E1: this rate moves at most %s basis points at a time (now %s, asked %s). Propose a smaller step.', cap, v, n); RETURN;
    END IF;
  END IF;
  IF p.kind = 'budget' THEN
    cap := floor(aquaterra_gov_treasury() * aquaterra_gov_param('budget_reserve_pct') / 100);
    IF (p.payload->>'amount')::numeric > cap THEN
      RETURN QUERY SELECT 'no', format('Rule E2: one budget law may use at most %s%% of the treasury, now %s TIDE.', aquaterra_gov_param('budget_reserve_pct'), cap); RETURN;
    END IF;
  END IF;
  IF p.kind IN ('skyscraper') THEN
    SELECT r INTO prev FROM jsonb_array_elements(p.results) r WHERE r->>'body' = 'district' LIMIT 1;
    IF prev IS NOT NULL AND (prev->>'skipped')::boolean THEN
      RETURN QUERY SELECT 'no', 'Rule W1: nobody lives in that district yet, so no resident could agree to the tower.'; RETURN;
    END IF;
  END IF;
  IF p.kind = 'new_district' THEN
    SELECT count(*) INTO waiting FROM aquaterra_gov_projects WHERE kind = 'new_district' AND status = 'approved';
    IF waiting >= 3 THEN
      RETURN QUERY SELECT 'no', format('Rule W2: %s approved districts are still waiting to be built. Build them first.', waiting); RETURN;
    END IF;
  END IF;
  IF p.kind IN ('district_merge', 'district_split') AND EXISTS (
       SELECT 1 FROM aquaterra_districts WHERE capital AND id IN (aquaterra_gov_admin((p.payload->>'district')::int), aquaterra_gov_admin(NULLIF(p.payload->>'into', '')::int))) THEN
    RETURN QUERY SELECT 'no', 'Rule W3: First Light City stays a district of its own.'; RETURN;
  END IF;
  RETURN QUERY SELECT 'yes', 'Rule G1: the citizens'' bodies approved it and it breaks no rule of the Charter.';
END $fn$;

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
