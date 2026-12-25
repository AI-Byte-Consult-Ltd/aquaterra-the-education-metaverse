-- AquaTerra 1.9.2: what a resident does in the game, for the staff only (/admin). One-off migration (never per request). Safe to run again.
-- playercard {text}: up to 12 residents whose name, @handle or email holds the text.
-- playercard {handle}: joined, last seen, land, purse, what happened in 30 days by kind and the last moves of the ledger.
CREATE OR REPLACE FUNCTION aquaterra_playercard(req jsonb) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE me text; my_role text; w aquaterra_players; q text;
BEGIN
  SELECT p.email, p.role INTO me, my_role FROM aquaterra_sessions s JOIN aquaterra_players p ON p.email = s.email
   WHERE s.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF COALESCE(my_role, '') NOT IN ('founder', 'admin') THEN RETURN jsonb_build_object('ok', false, 'error', 'forbidden', 'status', 403); END IF;
  q := lower(btrim(replace(left(COALESCE(req->>'text', ''), 60), '@', '')));
  IF q <> '' THEN
    RETURN jsonb_build_object('ok', true, 'found', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', z.display_name, 'handle', z.handle, 'joined', z.created_at) ORDER BY z.k, z.created_at DESC) FROM (
      SELECT p.display_name, p.handle, p.created_at, CASE WHEN q IN (p.handle, lower(p.display_name)) THEN 0 WHEN starts_with(p.handle, q) OR starts_with(lower(p.display_name), q) THEN 1 ELSE 2 END k
      FROM aquaterra_players p WHERE p.handle IS NOT NULL AND p.email NOT LIKE '%@deleted.invalid'
        AND (position(q IN p.handle) > 0 OR position(q IN lower(COALESCE(p.display_name, ''))) > 0 OR position(q IN lower(p.email)) > 0) ORDER BY 4, 3 DESC LIMIT 12) z), '[]'::jsonb));
  END IF;
  SELECT * INTO w FROM aquaterra_players WHERE handle = lower(COALESCE(req->>'handle', ''));
  IF w.email IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found'); END IF;
  RETURN jsonb_build_object('ok', true, 'card', jsonb_build_object(
    'name', w.display_name, 'handle', w.handle, 'joined', w.created_at, 'lastLogin', w.last_login_at,
    'lastSeen', (SELECT max(last_seen) FROM aquaterra_sessions WHERE email = w.email),
    'activeDays', (SELECT count(*) FROM aquaterra_active_days WHERE email = w.email AND day > current_date - 30),
    'district', (SELECT d.name FROM aquaterra_locations l JOIN aquaterra_districts d ON d.id = l.district_id WHERE l.email = w.email),
    'trips', COALESCE((SELECT trips FROM aquaterra_locations WHERE email = w.email), 0),
    'balance', COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = w.email), 0),
    'plots', (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = w.email),
    'buildings', (SELECT count(*) FROM aquaterra_plot_owners o JOIN aquaterra_buildings b ON b.plot_id = o.plot_id WHERE o.owner = w.email),
    'chat', (SELECT count(*) FROM aquaterra_chat WHERE email = w.email),
    'ideas', (SELECT count(*) FROM aquaterra_nics_ideas WHERE email = w.email),
    'purchases', (SELECT count(*) FROM aquaterra_store_purchases WHERE account = w.email AND status = 'verified'),
    'kinds', COALESCE((SELECT jsonb_agg(k ORDER BY k.n DESC, k.kind) FROM (
      SELECT kind, count(*) n, sum(CASE WHEN to_account = w.email THEN amount ELSE 0 END) got, sum(CASE WHEN from_account = w.email THEN amount ELSE 0 END) spent
      FROM aquaterra_ledger WHERE (from_account = w.email OR to_account = w.email) AND at > now() - interval '30 days' GROUP BY kind ORDER BY 2 DESC LIMIT 20) k), '[]'::jsonb),
    'last', COALESCE((SELECT jsonb_agg(jsonb_build_object('at', m.at, 'kind', m.kind, 'memo', m.memo, 'tide', CASE WHEN m.to_account = w.email THEN m.amount ELSE -m.amount END) ORDER BY m.id DESC) FROM (
      SELECT * FROM (SELECT * FROM aquaterra_ledger WHERE from_account = w.email ORDER BY id DESC LIMIT 30) a
      UNION SELECT * FROM (SELECT * FROM aquaterra_ledger WHERE to_account = w.email ORDER BY id DESC LIMIT 30) b
      ORDER BY id DESC LIMIT 30) m), '[]'::jsonb)));
END $fn$;

-- Routes of 1.9.2 on the farm webhook: chatfind (social/mentions.sql), landprices (agency/land_prices.sql), playercard.
DO $do$
DECLARE src text; anchor text := 'IF act = ''retention'' THEN RETURN aquaterra_retention(req); END IF;';
BEGIN
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_playercard(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'playercard route: anchor not found'; END IF;
  src := replace(src, anchor, anchor || E'\n  IF act = ''playercard'' THEN RETURN aquaterra_playercard(req); END IF;\n  IF act = ''chatfind'' THEN RETURN aquaterra_chatfind(req); END IF;\n  IF act = ''landprices'' THEN RETURN aquaterra_land_prices(); END IF;');
  EXECUTE src;
END $do$;
