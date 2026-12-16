-- 2026-12-16 prod migration (sell any old NFT for Tide): the changed statements of heritage.sql,
-- rainbowland.sql and prism.sql, extracted so the rest of those files is not rerun.
BEGIN;
INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('nft_sell_tide', 1000, 0, 1000000, 'Heritage Port: Tide for one old NFT sold to the state instead of swapped')
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_h_sell_tide(c_id int, tok text) RETURNS bigint LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  RETURN COALESCE(
    (SELECT nullif(i.tide, 0) FROM aquaterra_heritage_items i WHERE i.collection_id = c_id AND i.token_id = tok),
    (SELECT nullif(c.swap_tide, 0) FROM aquaterra_nft_collections c WHERE c.id = c_id),
    aquaterra_hlaw('nft_sell_tide'));
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_heritage(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action';
  me text; my_role text; my_name text;
  res jsonb := '{}'::jsonb;
  addr text; ch aquaterra_wallet_challenges; col aquaterra_nft_collections; s aquaterra_nft_swaps;
  v_tok text; v_choice text; v_fee bigint; tok text; v_n bigint; tw aquaterra_towers; ap aquaterra_apartments; v_tax bigint;
BEGIN
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT p.email, p.role, p.display_name INTO me, my_role, my_name
    FROM aquaterra_sessions s2 JOIN aquaterra_players p ON p.email = s2.email
    WHERE s2.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s2.expires_at > now();
  END IF;
  IF act NOT IN ('info', 'login_challenge', 'wallet_login', 'tower') AND me IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401);
  END IF;

  BEGIN
    addr := lower(btrim(coalesce(req->>'address', '')));
    IF addr <> '' AND addr !~ '^0x[0-9a-f]{40}' OR length(addr) NOT IN (0, 42) THEN RAISE EXCEPTION 'address'; END IF;

    IF act IN ('info', 'me') THEN
      res := jsonb_build_object(
        'open', aquaterra_hlaw('nft_swap_enabled') = 1,
        'fee', aquaterra_hlaw('nft_swap_fee'),
        'vault', aquaterra_hs('vault_address'),
        'district', aquaterra_hs('heritage_district'),
        'reserve', (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = 'heritage:reserve'),
        'swapped', (SELECT count(*) FROM aquaterra_nft_swaps WHERE status = 'done'),
        'chains', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'name', name, 'family', family, 'chainId', chain_id,
            'explorer', explorer, 'enabled', enabled) ORDER BY sort) FROM aquaterra_nft_chains), '[]'::jsonb),
        'collections', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'chain', chain, 'contract', contract, 'name', name,
            'kind', kind, 'swapTide', swap_tide, 'sellTide', COALESCE(nullif(swap_tide, 0), aquaterra_hlaw('nft_sell_tide')),
            'allowPlot', allow_plot, 'note', note, 'listed', listed,
            'items', CASE WHEN listed THEN aquaterra_h_items_json(id) END) ORDER BY chain, id)
          FROM aquaterra_nft_collections WHERE enabled), '[]'::jsonb));
      IF act = 'me' THEN
        res := res || jsonb_build_object(
          'wallets', COALESCE((SELECT jsonb_agg(jsonb_build_object('family', chain_family, 'address', address, 'linkedAt', linked_at) ORDER BY linked_at)
            FROM aquaterra_wallet_links WHERE email = me), '[]'::jsonb),
          'swaps', COALESCE((SELECT jsonb_agg(aquaterra_h_swap_json(x) ORDER BY x.id DESC) FROM aquaterra_nft_swaps x
            WHERE x.email = me AND x.status <> 'checking'), '[]'::jsonb),
          'apartments', COALESCE((SELECT jsonb_agg(aquaterra_apt_json(a) ORDER BY a.tower, a.floor, a.number) FROM aquaterra_apartments a WHERE a.owner = me), '[]'::jsonb),
          'companions', aquaterra_companions_json(me),
          'balance', aquaterra_balance(me),
          'feeFree', greatest(0, aquaterra_balance(me) - aquaterra_swap_locked(me)));
      END IF;

    ELSIF act IN ('link_challenge', 'login_challenge') THEN
      IF addr = '' THEN RAISE EXCEPTION 'address'; END IF;
      IF act = 'login_challenge' AND NOT EXISTS (SELECT 1 FROM aquaterra_wallet_links WHERE chain_family = 'evm' AND address = addr) THEN
        RAISE EXCEPTION 'not_linked';
      END IF;
      IF act = 'link_challenge' AND EXISTS (SELECT 1 FROM aquaterra_wallet_links WHERE chain_family = 'evm' AND address = addr) THEN
        IF (SELECT email FROM aquaterra_wallet_links WHERE chain_family = 'evm' AND address = addr) = me THEN RAISE EXCEPTION 'already_mine'; END IF;
        RAISE EXCEPTION 'linked_elsewhere';
      END IF;
      IF (SELECT count(*) FROM aquaterra_wallet_challenges WHERE address = addr AND expires_at > now() - interval '1 hour') > 20 THEN
        RAISE EXCEPTION 'too_many';
      END IF;
      res := aquaterra_h_challenge(CASE act WHEN 'link_challenge' THEN 'link' ELSE 'login' END, me, addr, my_name, req->>'checksum');

    ELSIF act = 'link' THEN
      ch := aquaterra_h_redeem(req, 'link');
      IF ch.email <> me THEN RAISE EXCEPTION 'signature'; END IF;
      -- The vault keeps swapped NFTs: linking it would let its tokens be swapped again with a self transfer.
      IF ch.address = lower(coalesce(aquaterra_hs('vault_address'), '-')) THEN RAISE EXCEPTION 'vault_wallet'; END IF;
      IF (SELECT count(*) FROM aquaterra_wallet_links WHERE email = me) >= 10 THEN RAISE EXCEPTION 'wallet_limit'; END IF;
      INSERT INTO aquaterra_wallet_links (chain_family, address, email) VALUES ('evm', ch.address, me) ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN RAISE EXCEPTION 'linked_elsewhere'; END IF;
      res := jsonb_build_object('address', ch.address);

    ELSIF act = 'unlink' THEN
      IF addr = '' THEN RAISE EXCEPTION 'address'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_nft_swaps WHERE email = me AND owner_address = addr AND status = 'open') THEN RAISE EXCEPTION 'swap_open'; END IF;
      DELETE FROM aquaterra_wallet_links WHERE email = me AND address = addr;
      res := jsonb_build_object('address', addr);

    ELSIF act = 'wallet_login' THEN
      ch := aquaterra_h_redeem(req, 'login');
      SELECT email INTO me FROM aquaterra_wallet_links WHERE chain_family = 'evm' AND address = ch.address;
      IF me IS NULL THEN RAISE EXCEPTION 'not_linked'; END IF;
      tok := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
      INSERT INTO aquaterra_sessions (token_hash, email, expires_at)
      VALUES (encode(sha256(convert_to(tok, 'UTF8')), 'hex'), me, now() + interval '180 days');
      res := jsonb_build_object('session', tok);

    ELSIF act = 'swap' THEN
      IF aquaterra_hlaw('nft_swap_enabled') <> 1 THEN RAISE EXCEPTION 'closed'; END IF;
      IF coalesce(aquaterra_hs('vault_address'), '') = '' THEN RAISE EXCEPTION 'closed'; END IF;
      SELECT * INTO col FROM aquaterra_nft_collections WHERE id = (req->>'collectionId')::int AND enabled;
      IF col.id IS NULL THEN RAISE EXCEPTION 'collection'; END IF;
      IF (SELECT family FROM aquaterra_nft_chains WHERE id = col.chain) <> 'evm' OR NOT (SELECT enabled FROM aquaterra_nft_chains WHERE id = col.chain) THEN
        RAISE EXCEPTION 'chain_soon';
      END IF;
      v_tok := btrim(coalesce(req->>'tokenId', ''));
      IF v_tok !~ '^[0-9]{1,78}' OR length(v_tok) > 78 OR v_tok ~ '[^0-9]' THEN RAISE EXCEPTION 'token'; END IF;
      v_tok := ltrim(v_tok, '0'); IF v_tok = '' THEN v_tok := '0'; END IF;
      v_choice := CASE WHEN col.listed THEN 'item' WHEN col.kind = 'tower' THEN 'apartment' WHEN col.kind = 'planet' THEN 'planet' WHEN req->>'choice' = 'plot' AND col.allow_plot THEN 'plot' ELSE 'tide' END;
      -- The token must be one this collection swaps (and not taken yet) whatever the resident picks.
      IF v_choice = 'apartment' THEN
        IF length(v_tok) > 9 THEN RAISE EXCEPTION 'token'; END IF;
        SELECT a.* INTO ap FROM aquaterra_apartments a JOIN aquaterra_towers t2 ON t2.id = a.tower
        WHERE t2.collection_id = col.id AND a.token_id = v_tok::int;
        IF ap.tower IS NULL THEN RAISE EXCEPTION 'token'; END IF;
        IF ap.owner IS NOT NULL THEN RAISE EXCEPTION 'swapped'; END IF;
      END IF;
      IF v_choice = 'item' THEN
        -- Listed collections: only the token ids in aquaterra_heritage_items swap, each to its own item.
        IF NOT EXISTS (SELECT 1 FROM aquaterra_heritage_items WHERE collection_id = col.id AND token_id = v_tok) THEN RAISE EXCEPTION 'token'; END IF;
        IF EXISTS (SELECT 1 FROM aquaterra_heritage_items WHERE collection_id = col.id AND token_id = v_tok AND email IS NOT NULL) THEN RAISE EXCEPTION 'swapped'; END IF;
      END IF;
      IF v_choice = 'planet' THEN
        -- Milky Way Marvels: token N becomes Orbit claim N (server/orbit/orbit.sql).
        IF length(v_tok) > 6 OR NOT EXISTS (SELECT 1 FROM aquaterra_planets WHERE token_id = v_tok::int) THEN RAISE EXCEPTION 'token'; END IF;
        IF EXISTS (SELECT 1 FROM aquaterra_planets WHERE token_id = v_tok::int AND owner IS NOT NULL) THEN RAISE EXCEPTION 'swapped'; END IF;
      END IF;
      -- Sold to the state for Tide instead: any collection (aquaterra_h_sell_tide). Its own word,
      -- 'sell': older pages send 'tide' for towers and planets and still mean the apartment or claim.
      IF req->>'choice' = 'sell' THEN v_choice := 'tide'; END IF;
      IF v_choice = 'tide' AND aquaterra_h_sell_tide(col.id, v_tok) <= 0 THEN RAISE EXCEPTION 'choice'; END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_wallet_links WHERE email = me AND chain_family = 'evm') THEN RAISE EXCEPTION 'no_wallet'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_nft_swaps WHERE collection_id = col.id AND token_id = v_tok AND status = 'done') THEN RAISE EXCEPTION 'swapped'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_nft_swaps WHERE collection_id = col.id AND token_id = v_tok AND status = 'open' AND email = me) THEN RAISE EXCEPTION 'swap_open'; END IF;
      IF v_choice = 'plot' THEN
        IF NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE owner = 'heritage:reserve') THEN RAISE EXCEPTION 'reserve_empty'; END IF;
        IF (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = me)
           + (SELECT count(*) FROM aquaterra_nft_swaps WHERE email = me AND status = 'open' AND choice = 'plot') >= aquaterra_limit_for(me, 'max_plots_per_citizen', aquaterra_param('max_plots_per_citizen')) THEN
          RAISE EXCEPTION 'plot_limit';
        END IF;
      END IF;
      v_fee := aquaterra_hlaw('nft_swap_fee');
      IF aquaterra_balance(me) - aquaterra_swap_locked(me) < v_fee THEN RAISE EXCEPTION 'insufficient'; END IF;
      DELETE FROM aquaterra_nft_swaps WHERE email = me AND status = 'checking' AND created_at < now() - interval '5 minutes';
      IF (SELECT count(*) FROM aquaterra_nft_swaps WHERE email = me AND created_at > now() - interval '1 hour') > 300 THEN RAISE EXCEPTION 'too_many'; END IF;
      INSERT INTO aquaterra_nft_swaps (email, collection_id, token_id, choice) VALUES (me, col.id, v_tok, v_choice) RETURNING * INTO s;
      res := jsonb_build_object('check', aquaterra_h_check(s, 'open'));

    ELSIF act = 'confirm' THEN
      SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = (req->>'swapId')::bigint AND email = me;
      IF s.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF s.status <> 'open' THEN RAISE EXCEPTION 'not_open'; END IF;
      res := jsonb_build_object('check', aquaterra_h_check(s, 'confirm'));

    ELSIF act = 'tower' THEN
      -- One tower, apartments as compact rows: [token, floor, number, type, view, area, bedrooms, owner name or null, mine].
      SELECT * INTO tw FROM aquaterra_towers WHERE id = coalesce(req->>'tower', 'first-light');
      IF tw.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      res := jsonb_build_object('tower', jsonb_build_object('id', tw.id, 'name', tw.name, 'plotId', tw.plot_id,
          'contract', (SELECT contract FROM aquaterra_nft_collections WHERE id = tw.collection_id), 'collectionId', tw.collection_id,
          'floors', (SELECT max(floor) FROM aquaterra_apartments WHERE tower = tw.id),
          'lowest', (SELECT min(floor) FROM aquaterra_apartments WHERE tower = tw.id),
          'owned', (SELECT count(*) FROM aquaterra_apartments WHERE tower = tw.id AND owner IS NOT NULL),
          'income', aquaterra_hlaw('apartment_income')),
        'apartments', COALESCE((SELECT jsonb_agg(jsonb_build_array(a.token_id, a.floor, a.number, a.apt_type, a.view, a.area, a.bedrooms,
            CASE WHEN a.owner IS NOT NULL THEN aquaterra_name(a.owner) END, me IS NOT NULL AND a.owner = me) ORDER BY a.floor, a.number)
          FROM aquaterra_apartments a WHERE a.tower = tw.id), '[]'::jsonb));

    ELSIF act = 'apt_collect' THEN
      -- Collect what all my apartments earned, minus income tax to the State Treasury.
      v_n := 0; v_tax := 0;
      FOR ap IN SELECT * FROM aquaterra_apartments WHERE owner = me FOR UPDATE LOOP
        v_fee := aquaterra_apt_pending(ap);
        IF v_fee >= 1 THEN
          v_n := v_n + v_fee;
          UPDATE aquaterra_apartments SET income_from = now() WHERE tower = ap.tower AND token_id = ap.token_id;
        END IF;
      END LOOP;
      IF v_n < 1 THEN RAISE EXCEPTION 'nothing'; END IF;
      v_tax := round(v_n * greatest(0, least(50, aquaterra_hlaw('income_tax_pct'))) / 100.0);
      PERFORM aquaterra_move('treasury', me, v_n - v_tax, 'apartment_income', NULL, 'Apartment income', me);
      IF v_tax > 0 THEN PERFORM aquaterra_move('treasury', 'state:treasury', v_tax, 'tax', NULL, 'Income tax, apartments', me); END IF;
      res := jsonb_build_object('gross', v_n, 'tax', v_tax, 'net', v_n - v_tax, 'balance', aquaterra_balance(me));

    ELSIF act = 'cancel' THEN
      SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = (req->>'swapId')::bigint AND email = me FOR UPDATE;
      IF s.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      IF s.status <> 'open' THEN RAISE EXCEPTION 'not_open'; END IF;
      PERFORM aquaterra_h_refund(s, 'cancelled by the resident');
      SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = s.id;
      res := jsonb_build_object('swap', aquaterra_h_swap_json(s));

    ELSIF act LIKE 'admin%' THEN
      IF my_role NOT IN ('founder', 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
      IF act <> 'admin' AND my_role <> 'founder' THEN RAISE EXCEPTION 'forbidden'; END IF;
      IF act = 'admin_collection' THEN
        IF req->>'chain' NOT IN (SELECT id FROM aquaterra_nft_chains) THEN RAISE EXCEPTION 'chain'; END IF;
        v_tok := lower(btrim(coalesce(req->>'contract', '')));
        IF (SELECT family FROM aquaterra_nft_chains WHERE id = req->>'chain') = 'evm' AND (v_tok !~ '^0x[0-9a-f]{40}' OR length(v_tok) <> 42) THEN RAISE EXCEPTION 'address'; END IF;
        IF v_tok = '' OR length(v_tok) > 120 THEN RAISE EXCEPTION 'address'; END IF;
        IF coalesce(req->>'kind', 'asset') NOT IN ('land', 'house', 'car', 'asset') THEN RAISE EXCEPTION 'kind'; END IF;
        INSERT INTO aquaterra_nft_collections (chain, contract, name, kind, swap_tide, allow_plot, enabled, note)
        VALUES (req->>'chain', v_tok, left(coalesce(nullif(btrim(req->>'name'), ''), v_tok), 80), coalesce(req->>'kind', 'asset'),
          greatest(0, least(1000000, coalesce((req->>'swapTide')::bigint, 0))), coalesce((req->>'allowPlot')::boolean, true),
          coalesce((req->>'enabled')::boolean, false), left(req->>'note', 200))
        ON CONFLICT (chain, contract) DO UPDATE SET name = EXCLUDED.name, kind = EXCLUDED.kind, swap_tide = EXCLUDED.swap_tide,
          allow_plot = EXCLUDED.allow_plot, enabled = EXCLUDED.enabled, note = COALESCE(EXCLUDED.note, aquaterra_nft_collections.note);
      ELSIF act = 'admin_setting' THEN
        IF req->>'key' = 'vault_address' THEN
          IF addr = '' THEN RAISE EXCEPTION 'address'; END IF;
          INSERT INTO aquaterra_heritage_settings (key, value) VALUES ('vault_address', addr)
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
        ELSIF req->>'key' = 'heritage_district' THEN
          IF NOT EXISTS (SELECT 1 FROM aquaterra_plots WHERE district = req->>'value') THEN RAISE EXCEPTION 'district'; END IF;
          INSERT INTO aquaterra_heritage_settings (key, value) VALUES ('heritage_district', req->>'value')
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
        ELSE RAISE EXCEPTION 'key'; END IF;
      ELSIF act = 'admin_reserve' THEN
        -- Keeps every free plot of the Heritage district for swaps.
        INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid)
        SELECT p.id, 'heritage:reserve', 0 FROM aquaterra_plots p
        WHERE p.district = aquaterra_hs('heritage_district') AND p.address NOT ILIKE '%water%'
          AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = p.id)
        ON CONFLICT DO NOTHING;
      ELSIF act <> 'admin' THEN RAISE EXCEPTION 'action'; END IF;
      res := jsonb_build_object(
        'vault', aquaterra_hs('vault_address'), 'district', aquaterra_hs('heritage_district'),
        'fee', aquaterra_hlaw('nft_swap_fee'), 'open', aquaterra_hlaw('nft_swap_enabled') = 1,
        'reserve', (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = 'heritage:reserve'),
        'wallets', (SELECT count(*) FROM aquaterra_wallet_links),
        'chains', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'name', name, 'family', family, 'enabled', enabled) ORDER BY sort) FROM aquaterra_nft_chains), '[]'::jsonb),
        'collections', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'chain', chain, 'contract', contract, 'name', name, 'kind', kind,
            'swapTide', swap_tide, 'allowPlot', allow_plot, 'enabled', enabled, 'note', note,
            'swapped', (SELECT count(*) FROM aquaterra_nft_swaps x WHERE x.collection_id = c.id AND x.status = 'done')) ORDER BY chain, id)
          FROM aquaterra_nft_collections c), '[]'::jsonb),
        'swaps', COALESCE((SELECT jsonb_agg(aquaterra_h_swap_json(x) || jsonb_build_object('resident', aquaterra_name(x.email)) ORDER BY x.id DESC)
          FROM (SELECT * FROM aquaterra_nft_swaps WHERE status <> 'checking' ORDER BY id DESC LIMIT 50) x), '[]'::jsonb));
    ELSE
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res;
  EXCEPTION
    WHEN invalid_text_representation OR numeric_value_out_of_range THEN
      RETURN jsonb_build_object('ok', false, 'error', 'amount', 'status', 400);
    WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM,
        'status', CASE SQLERRM WHEN 'not_found' THEN 404 WHEN 'forbidden' THEN 403 ELSE 400 END);
  END;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_heritage_internal(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  s aquaterra_nft_swaps; o aquaterra_nft_swaps; col aquaterra_nft_collections;
  own text := lower(coalesce(req->>'owner', '')); v_plot int; v_price bigint; v_ref text;
BEGIN
  IF req->>'action' <> 'owner' THEN RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400); END IF;
  SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = (req->>'swapId')::bigint FOR UPDATE;
  IF s.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404); END IF;
  SELECT * INTO col FROM aquaterra_nft_collections WHERE id = s.collection_id;
  BEGIN
    IF req->>'step' = 'open' AND s.status = 'checking' THEN
      IF own = '' THEN
        DELETE FROM aquaterra_nft_swaps WHERE id = s.id;
        RETURN jsonb_build_object('ok', false, 'error', 'chain', 'status', 400);
      END IF;
      -- A token the vault already holds has been swapped (or belongs to the vault): never again.
      IF own = lower(coalesce(aquaterra_hs('vault_address'), '-')) THEN
        UPDATE aquaterra_nft_swaps SET status = 'rejected', reason = 'already in the vault' WHERE id = s.id;
        RETURN jsonb_build_object('ok', false, 'error', 'in_vault', 'status', 400);
      END IF;
      SELECT address INTO s.owner_address FROM aquaterra_wallet_links WHERE email = s.email AND chain_family = 'evm' AND address = own;
      IF s.owner_address IS NULL THEN
        UPDATE aquaterra_nft_swaps SET status = 'rejected', reason = 'not in a linked wallet' WHERE id = s.id;
        RETURN jsonb_build_object('ok', false, 'error', 'not_owner', 'status', 400);
      END IF;
      -- The token changed hands: older open swaps of it by others are cancelled, fee back.
      FOR o IN SELECT * FROM aquaterra_nft_swaps WHERE collection_id = s.collection_id AND token_id = s.token_id
               AND status = 'open' AND email <> s.email FOR UPDATE LOOP
        PERFORM aquaterra_h_refund(o, 'the token moved to another resident');
      END LOOP;
      s.fee := aquaterra_hlaw('nft_swap_fee');
      IF aquaterra_balance(s.email) - aquaterra_swap_locked(s.email) < s.fee THEN
        DELETE FROM aquaterra_nft_swaps WHERE id = s.id;
        RETURN jsonb_build_object('ok', false, 'error', 'insufficient', 'status', 400);
      END IF;
      IF s.fee > 0 THEN
        PERFORM aquaterra_move(s.email, 'state:treasury', s.fee, 'nft_swap_fee', NULL, 'Heritage Port: ' || col.name || ' #' || s.token_id, s.email);
      END IF;
      UPDATE aquaterra_nft_swaps SET status = 'open', owner_address = s.owner_address, fee = s.fee, opened_at = now() WHERE id = s.id;

    ELSIF req->>'step' = 'confirm' AND s.status = 'open' THEN
      IF own = '' THEN RAISE EXCEPTION 'chain'; END IF;
      IF own <> coalesce(aquaterra_hs('vault_address'), '-') THEN RAISE EXCEPTION 'not_received'; END IF;
      IF s.owner_address = own THEN RAISE EXCEPTION 'in_vault'; END IF;
      IF s.choice = 'planet' THEN
        IF NOT aquaterra_orbit_give(s.token_id, s.email) THEN RAISE EXCEPTION 'swapped'; END IF;
        UPDATE aquaterra_nft_swaps SET status = 'done', done_at = now() WHERE id = s.id;
        SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = s.id;
        RETURN jsonb_build_object('ok', true, 'swap', aquaterra_h_swap_json(s));
      END IF;
      IF s.choice = 'item' THEN
        PERFORM aquaterra_h_item_give(s);
        SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = s.id;
        RETURN jsonb_build_object('ok', true, 'swap', aquaterra_h_swap_json(s));
      END IF;
      IF s.choice = 'apartment' THEN
        UPDATE aquaterra_apartments a SET owner = s.email, owned_at = now(), income_from = now()
        FROM aquaterra_towers t2 WHERE t2.id = a.tower AND t2.collection_id = s.collection_id AND a.token_id::text = s.token_id AND a.owner IS NULL;
        IF NOT FOUND THEN RAISE EXCEPTION 'swapped'; END IF;
        UPDATE aquaterra_nft_swaps SET status = 'done', done_at = now() WHERE id = s.id;
        SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = s.id;
        RETURN jsonb_build_object('ok', true, 'swap', aquaterra_h_swap_json(s));
      END IF;
      IF s.choice = 'plot' THEN
        SELECT o2.plot_id, p.price INTO v_plot, v_price FROM aquaterra_plot_owners o2 JOIN aquaterra_plots p ON p.id = o2.plot_id
        WHERE o2.owner = 'heritage:reserve' ORDER BY p.price DESC, o2.plot_id LIMIT 1 FOR UPDATE OF o2;
      END IF;
      IF v_plot IS NOT NULL THEN
        UPDATE aquaterra_plot_owners SET owner = s.email, price_paid = v_price, bought_at = now(), income_from = now() WHERE plot_id = v_plot;
        UPDATE aquaterra_nft_swaps SET status = 'done', plot_id = v_plot, done_at = now() WHERE id = s.id;
      ELSE
        -- Plot chosen but the reserve ran out: Tide instead.
        -- Sold for Tide (or a plot chosen but the reserve ran out). A trigger (Rainbowland, Prism
        -- Hills) may still turn a plot swap into its own plot: then no Tide is paid.
        v_price := aquaterra_h_sell_tide(col.id, s.token_id);
        UPDATE aquaterra_nft_swaps SET status = 'done', choice = 'tide', tide = v_price, done_at = now(),
          reason = CASE WHEN s.choice = 'plot' THEN 'the Heritage Reserve had no plot left' ELSE 'sold to the state' END WHERE id = s.id;
        SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = s.id;
        IF s.choice = 'tide' AND s.tide > 0 THEN
          PERFORM aquaterra_move('treasury', s.email, s.tide, 'nft_swap_tide', NULL, 'Heritage Port: ' || col.name || ' #' || s.token_id, NULL);
        END IF;
      END IF;
    END IF;
    SELECT * INTO s FROM aquaterra_nft_swaps WHERE id = s.id;
    RETURN jsonb_build_object('ok', true, 'swap', aquaterra_h_swap_json(s));
  EXCEPTION
    WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 400);
  END;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_rainbow_on_swap() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE col aquaterra_nft_collections; t int;
BEGIN
  IF NOT (OLD.status = 'open' AND NEW.status = 'done') THEN RETURN NEW; END IF;
  SELECT * INTO col FROM aquaterra_nft_collections WHERE id = NEW.collection_id;
  IF col.chain <> 'cronos' OR col.contract <> aquaterra_hs('rainbow_contract') THEN RETURN NEW; END IF;
  -- Sold for Tide by choice: the swap code pays it, no plot. (A plot swap that found the Heritage
  -- Reserve empty also reaches here as tide, but its OLD.choice is still plot: it gets the plot.)
  IF OLD.choice = 'tide' THEN RETURN NEW; END IF;
  IF NEW.token_id = '' OR length(NEW.token_id) > 6 OR NEW.token_id ~ '[^0-9]' THEN RAISE EXCEPTION 'token'; END IF;
  t := NEW.token_id::int;
  IF t >= 55524 THEN RAISE EXCEPTION 'token'; END IF;
  IF NEW.plot_id IS NOT NULL AND NEW.plot_id < 1000000 THEN
    UPDATE aquaterra_plot_owners SET owner = 'heritage:reserve', price_paid = 0
    WHERE plot_id = NEW.plot_id AND owner = NEW.email;
  END IF;
  NEW.plot_id := aquaterra_rainbow_grant(NEW.email, t, NEW.id);
  NEW.choice := 'plot';
  NEW.tide := 0;
  NEW.reason := 'Rainbowland';
  RETURN NEW;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_prism_on_swap() RETURNS trigger LANGUAGE plpgsql AS $fn$
DECLARE col aquaterra_nft_collections; t int;
BEGIN
  IF NOT (OLD.status = 'open' AND NEW.status = 'done') THEN RETURN NEW; END IF;
  SELECT * INTO col FROM aquaterra_nft_collections WHERE id = NEW.collection_id;
  IF col.chain <> 'polygon' OR col.contract <> aquaterra_hs('prism_contract') THEN RETURN NEW; END IF;
  -- Sold to the state for Tide by choice: the swap code pays it, no plot.
  IF OLD.choice = 'tide' THEN RETURN NEW; END IF;
  IF NEW.token_id = '' OR length(NEW.token_id) > 6 OR NEW.token_id ~ '[^0-9]' THEN RAISE EXCEPTION 'token'; END IF;
  t := NEW.token_id::int;
  IF t < 1 OR t > 90000 THEN RAISE EXCEPTION 'token'; END IF;
  IF NEW.plot_id IS NOT NULL AND NEW.plot_id < 1000000 THEN
    UPDATE aquaterra_plot_owners SET owner = 'heritage:reserve', price_paid = 0
    WHERE plot_id = NEW.plot_id AND owner = NEW.email;
  END IF;
  NEW.plot_id := aquaterra_prism_grant(NEW.email, t, NEW.id);
  NEW.choice := 'plot';
  NEW.tide := 0;
  NEW.reason := 'Prism Hills';
  RETURN NEW;
END $fn$;
COMMIT;
