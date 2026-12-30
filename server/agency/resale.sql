-- AquaTerra 1.8.0: residents sell decorations, and a plot together with the decorations on it (approved by Alexander, 2026-12-23).
-- Then run server/funnel/gifts.sql again: it adds gift Tide to aquaterra_locked.
-- One-off migration, safe to run again. Run after agency.sql, decor.sql, landdrive.sql, msstore.sql, packs.sql and spend.sql.
-- After a new run of agency.sql or msstore.sql run this file again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * list_add {kind: plot, ref, price, decor: true}: the decorations standing on the plot now are part of the sale. The
--    listing keeps their ids. If one of them is gone when somebody buys, the listing closes and nobody pays.
--    Without it nothing changes: decorations go back to the storeroom of the seller.
--  * kind decor (ref: id of the piece): one decoration, from the storeroom or from a plot. Same commission and sales tax as
--    any asset of First Light Realty, no deal duty.
--  * Prizes of New Year Land and the gift of the second day are not sold (aquaterra_decor_items.resale).
--  * Tide from decorations stays in the world: it buys everything the world sells, but it cannot be sent, sold or
--    withdrawn (like Store Tide). Otherwise a pack or Store Tide could be turned into free Tide through a decoration.
--    For a plot with decorations this is the shop price of the decorations, never more than the price of the lot.

ALTER TABLE aquaterra_agency_listings ADD COLUMN IF NOT EXISTS decor_ids bigint[];
ALTER TABLE aquaterra_agency_listings DROP CONSTRAINT IF EXISTS aquaterra_agency_listings_kind_check;
ALTER TABLE aquaterra_agency_listings ADD CONSTRAINT aquaterra_agency_listings_kind_check
  CHECK (kind IN ('plot', 'road', 'apartment', 'planet', 'companion', 'decor'));

ALTER TABLE aquaterra_decor_items ADD COLUMN IF NOT EXISTS resale boolean NOT NULL DEFAULT true;
UPDATE aquaterra_decor_items SET resale = false WHERE key IN ('snowman', 'icerink', 'newyeartree', 'fireflytree') AND resale;

-- ------------------------------------------------------------------ Tide from decorations

CREATE INDEX IF NOT EXISTS aquaterra_ledger_decor_sale ON aquaterra_ledger (to_account, id) WHERE kind = 'decor_sale';

-- Not yet spent in the world: every such sale adds, every payment to the world after it takes off, never below zero
-- (so what was spent before a sale does not free the Tide of that sale). Store Tide is counted in the same row, so one
-- payment never frees both; aquaterra_locked already has the Store Tide, only the rest is added.
CREATE OR REPLACE FUNCTION aquaterra_sale_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  WITH f AS (SELECT min(id) AS id FROM aquaterra_ledger WHERE to_account = acct AND kind IN ('decor_sale', 'store_purchase')
      AND EXISTS (SELECT 1 FROM aquaterra_ledger x WHERE x.kind = 'decor_sale' AND x.to_account = acct)),
  m AS (
    SELECT l.id, l.amount AS d FROM aquaterra_ledger l, f WHERE f.id IS NOT NULL AND l.kind IN ('decor_sale', 'store_purchase') AND l.to_account = acct
    UNION ALL
    SELECT l.id, -l.amount FROM aquaterra_ledger l, f WHERE l.from_account = acct AND l.id > f.id
      AND l.to_account NOT IN ('market:escrow', 'bridge:cronos')
      AND NOT EXISTS (SELECT 1 FROM aquaterra_players p WHERE p.email = l.to_account)),
  r AS (SELECT id, sum(d) OVER (ORDER BY id) AS s FROM m)
  SELECT greatest(0, COALESCE((SELECT s FROM r ORDER BY id DESC LIMIT 1) - least(0, (SELECT min(s) FROM r)), 0) - aquaterra_store_locked(acct))::bigint
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT (aquaterra_locked_base(acct) + aquaterra_store_locked(acct) + aquaterra_sale_locked(acct))::bigint
$fn$;

-- ------------------------------------------------------------------ helpers

-- The decorations of a listing that can still change hands: all of them on the plot, all of the seller.
CREATE OR REPLACE FUNCTION aquaterra_agency_decor_ok(l aquaterra_agency_listings) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT l.decor_ids IS NULL OR (SELECT count(*) FROM aquaterra_decor_owned d
    WHERE d.id = ANY (l.decor_ids) AND d.email = l.seller AND d.plot_id::text = l.ref) = cardinality(l.decor_ids)
$fn$;

-- Moves the decorations of a sold plot to its new owner. Everything else on the plot goes back to the seller.
CREATE OR REPLACE FUNCTION aquaterra_agency_give_decor(l aquaterra_agency_listings, dst text) RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
  IF l.decor_ids IS NULL THEN RETURN; END IF;
  UPDATE aquaterra_decor_owned SET email = dst, placed_at = now(), bought_at = now() WHERE id = ANY (l.decor_ids);
  UPDATE aquaterra_agency_listings SET status = 'gone', closed_at = now()
  WHERE kind = 'decor' AND status = 'open' AND ref = ANY (SELECT unnest(l.decor_ids)::text);
END $fn$;

-- ------------------------------------------------------------------ hooks

-- Only these lines of the live functions change; each must be found exactly once.
DO $do$
DECLARE def text; r record; n int;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    (1, 'aquaterra_agency_owner(text, text)', '  RETURN NULL;
END', '  IF k = ''decor'' THEN
    IF r ~ ''[^0-9]'' OR length(r) NOT BETWEEN 1 AND 12 THEN RETURN NULL; END IF;
    RETURN (SELECT d.email FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item WHERE d.id = r::bigint AND i.resale);
  END IF;
  RETURN NULL;
END', 'k = ''decor'''),
    (2, 'aquaterra_agency_describe(text, text)', '  ELSIF k = ''planet'' THEN', '  ELSIF k = ''decor'' THEN
    SELECT COALESCE(ds.name, initcap(d.item)), ''Decoration, +'' || i.bonus_pct || ''%'' INTO title, place
    FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item LEFT JOIN aquaterra_decor_designs ds ON ds.id = d.design_id
    WHERE d.id = r::bigint;
  ELSIF k = ''planet'' THEN', 'k = ''decor'''),
    (3, 'aquaterra_agency_give(text, text, text, bigint)', '  ELSIF k = ''planet'' THEN', '  ELSIF k = ''decor'' THEN
    UPDATE aquaterra_decor_owned SET email = dst, plot_id = NULL, placed_at = NULL, bought_at = now() WHERE id = r::bigint;
  ELSIF k = ''planet'' THEN', 'k = ''decor'''),
    (4, 'aquaterra_agency_card(aquaterra_agency_listings, text)', '''registryPrice'',', '''decor'', CASE WHEN l.decor_ids IS NOT NULL THEN (SELECT jsonb_agg(d.item ORDER BY d.id) FROM aquaterra_decor_owned d WHERE d.id = ANY (l.decor_ids)) END,
    ''piece'', CASE WHEN l.kind = ''decor'' THEN (SELECT jsonb_build_object(''item'', d.item, ''name'', ds.name, ''color'', ds.color, ''bonusPct'', i.bonus_pct)
      FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item LEFT JOIN aquaterra_decor_designs ds ON ds.id = d.design_id WHERE d.id = l.ref::bigint) END,
    ''registryPrice'',', '''piece'''),
    (5, 'aquaterra_agency(jsonb)', '''planet'', ''companion'') THEN RAISE EXCEPTION ''kind''', '''planet'', ''companion'', ''decor'') THEN RAISE EXCEPTION ''kind''', '''companion'', ''decor'')'),
    (6, 'aquaterra_agency(jsonb)', '      res := jsonb_build_object(''listingId'', v_id);', '      IF v_kind = ''plot'' AND req->>''decor'' = ''true'' THEN
        UPDATE aquaterra_agency_listings SET decor_ids = (SELECT array_agg(o.id ORDER BY o.id) FROM aquaterra_decor_owned o
          JOIN aquaterra_decor_items i ON i.key = o.item WHERE o.plot_id = v_ref::int AND o.email = me AND i.resale) WHERE id = v_id;
      END IF;
      res := jsonb_build_object(''listingId'', v_id);', 'req->>''decor'''),
    (7, 'aquaterra_agency(jsonb)', 'IF aquaterra_agency_owner(l.kind, l.ref) IS DISTINCT FROM l.seller', 'IF aquaterra_agency_owner(l.kind, l.ref) IS DISTINCT FROM l.seller OR NOT aquaterra_agency_decor_ok(l)', 'aquaterra_agency_decor_ok'),
    (8, 'aquaterra_agency(jsonb)', '  v_lim numeric;', '  v_lim numeric; v_stay bigint := 0;', 'v_stay bigint'),
    (9, 'aquaterra_agency(jsonb)', 'PERFORM aquaterra_arc_pay(me, l.seller, l.price, ''agency_sale'',', '-- Tide for decorations stays in the world: server/agency/resale.sql
      IF l.kind = ''decor'' OR l.decor_ids IS NOT NULL THEN
        PERFORM aquaterra_decor_settle(l.seller);
        PERFORM aquaterra_decor_settle(me);
        v_stay := CASE WHEN l.kind = ''decor'' THEN l.price ELSE least(l.price, COALESCE((SELECT sum(i.price) FROM aquaterra_decor_owned o
          JOIN aquaterra_decor_items i ON i.key = o.item WHERE o.id = ANY (l.decor_ids)), 0)) END;
        PERFORM aquaterra_arc_pay(me, l.seller, v_stay, ''decor_sale'', NULL, ''First Light Realty, decorations: '' || l.title, me, ''agency:'' || l.id || '':decor'');
      END IF;
      PERFORM aquaterra_arc_pay(me, l.seller, l.price - v_stay, ''agency_sale'',', 'l.price - v_stay'),
    (10, 'aquaterra_agency(jsonb)', 'PERFORM aquaterra_agency_give(l.kind, l.ref, me, l.price);', 'PERFORM aquaterra_agency_give(l.kind, l.ref, me, l.price);
      PERFORM aquaterra_agency_give_decor(l, me);
      IF l.kind = ''plot'' THEN PERFORM aquaterra_decor_tidy(); END IF;', 'aquaterra_agency_give_decor'),
    -- a plot that changed hands another way is no longer shown on sale
    (11, 'aquaterra_agency(jsonb)', 'SELECT * FROM aquaterra_agency_listings WHERE status = ''open'' AND (v_kind IS NULL', 'SELECT * FROM aquaterra_agency_listings q WHERE status = ''open''
          AND (kind NOT IN (''plot'', ''decor'') OR aquaterra_agency_owner(q.kind, q.ref) = q.seller) AND aquaterra_agency_decor_ok(q) AND (v_kind IS NULL', 'aquaterra_agency_decor_ok(q)'),
    (12, 'aquaterra_agency_assets(text)', '    UNION ALL
    SELECT 5, c.name,', '    UNION ALL
    SELECT 6, d.item || lpad(d.id::text, 12, ''0''), jsonb_build_object(''kind'', ''decor'', ''ref'', d.id::text, ''title'', x.title, ''place'', x.place, ''value'', i.price,
      ''piece'', jsonb_build_object(''item'', d.item, ''name'', ds.name, ''color'', ds.color, ''bonusPct'', i.bonus_pct),
      ''listing'', (SELECT id FROM aquaterra_agency_listings WHERE kind = ''decor'' AND ref = d.id::text AND status = ''open''))
    FROM aquaterra_decor_owned d JOIN aquaterra_decor_items i ON i.key = d.item LEFT JOIN aquaterra_decor_designs ds ON ds.id = d.design_id,
      aquaterra_agency_describe(''decor'', d.id::text) x WHERE d.email = me AND i.resale
    UNION ALL
    SELECT 5, c.name,', '''decor''')
  ) AS x(i, fn, a, b, done) ORDER BY i LOOP
    def := pg_get_functiondef(r.fn::regprocedure);
    CONTINUE WHEN position(r.done IN def) > 0;
    n := (length(def) - length(replace(def, r.a, ''))) / length(r.a);
    IF n <> 1 THEN RAISE EXCEPTION 'resale: hook % found % times in %', r.i, n, r.fn; END IF;
    EXECUTE replace(def, r.a, r.b);
  END LOOP;
END $do$;
