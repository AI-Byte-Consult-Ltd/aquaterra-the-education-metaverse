-- AquaTerra World: the Starter Pack inside the Google Play app (2026-12-19).
-- One-off migration, safe to run again. Run after server/funnel/funnel.sql, then run server/play/play.sql again.
-- Uses $fn$ / $do$ quoting (n8n eats a bare double dollar).
--
-- The Starter Pack (2,500 Tide, one per resident) was on the website only (exchange pack 4).
-- In the Android app it is the Play product tide_starter (managed product, 2.49 EUR, like the website).
-- One per resident across all ways to pay: a credited website Starter Pack blocks the Play one and the other way round.
-- Packs now say which store sells them (store NULL = every store), so the Microsoft Store app never sees
-- tide_starter (there is no such add-on there and its claims are credited before Microsoft confirms them).

ALTER TABLE aquaterra_store_packs ADD COLUMN IF NOT EXISTS store text;
ALTER TABLE aquaterra_store_packs ADD COLUMN IF NOT EXISTS starter boolean NOT NULL DEFAULT false;
INSERT INTO aquaterra_store_packs (sku, tide, label, sort, active, store, starter)
VALUES ('tide_starter', 2500, 'Starter Pack', 0, true, 'play', true)
ON CONFLICT (sku) DO NOTHING;

-- Same rule as in funnel.sql, plus a Starter Pack bought in the app (kept in step with funnel.sql).
CREATE OR REPLACE FUNCTION aquaterra_starter_open(acct text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT aquaterra_xp('starter_enabled') = 1 AND NOT EXISTS (
    SELECT 1 FROM aquaterra_tide_orders WHERE account = acct AND pack = 4
      AND (status = 'credited' OR (status = 'pending' AND method <> 'card' AND expires_at > now())))
  AND NOT EXISTS (
    SELECT 1 FROM aquaterra_store_purchases sp JOIN aquaterra_store_packs pk ON pk.sku = sp.sku
    WHERE sp.account = acct AND pk.starter AND sp.status <> 'rejected')
$fn$;

-- Microsoft Store: list and accept only packs for every store or for msstore. Patched in place.
DO $do$
DECLARE d text;
BEGIN
  d := pg_get_functiondef('aquaterra_store(jsonb)'::regprocedure);
  IF position($r$coalesce(store, 'msstore')$r$ IN d) = 0 THEN
    IF position($r$FROM aquaterra_store_packs WHERE active)$r$ IN d) = 0
       OR position($r$WHERE sku = req->>'sku' AND active;$r$ IN d) = 0 THEN
      RAISE EXCEPTION 'aquaterra_store changed: pack filters not found';
    END IF;
    d := replace(d, $r$FROM aquaterra_store_packs WHERE active)$r$,
                    $r$FROM aquaterra_store_packs WHERE active AND coalesce(store, 'msstore') = 'msstore')$r$);
    d := replace(d, $r$WHERE sku = req->>'sku' AND active;$r$,
                    $r$WHERE sku = req->>'sku' AND active AND coalesce(store, 'msstore') = 'msstore';$r$);
    EXECUTE d;
  END IF;
END $do$;
