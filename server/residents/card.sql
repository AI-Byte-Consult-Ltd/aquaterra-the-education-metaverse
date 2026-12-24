-- AquaTerra 1.8.2: the card of a resident and private offers. One-off migration (never per request). Safe to run again.
-- Run after agency.sql, resale.sql, decor.sql, bank, build, roads, orbit and heritage. After a new run of farm.sql run it again.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * resident {handle}: who it is, status, wealth and assets of a resident, for signed-in residents. Never an email. Wealth is
--    counted as on the public rich list (richlist.sql). Presence only for residents who show themselves on the map.
--  * dealmake: an offer to one resident. Each side gives one asset (plot, road, apartment, planet, companion), and one
--    side may add TIDE: buy theirs, sell them mine, or swap with a top-up. Works for assets that are not on sale.
--  * TIDE of the maker (and the deal duty when the maker gets land) waits in escrow. It goes back in full when the offer is
--    declined, withdrawn, out of date (deal_days) or when an asset is no longer there.
--  * dealaccept moves everything at once, by the rules of First Light Realty: the side that receives TIDE pays the commission
--    and the sales tax, whoever gets land pays the deal duty (a swap of land counts the registry price), and the limits of
--    plots and roads per resident hold. Land earns on the lower of the price and the registry price; after a swap the
--    land keeps the price it was bought for.
--  * Escrow sits with market:escrow: the laws of locked TIDE (msstore.sql, resale.sql) already know that account, so TIDE that
--    must stay in the world is not freed by an offer that comes back.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('deal_days', 3, 1, 30, 'Private offers: days an offer stays open'),
  ('deal_max_open', 20, 1, 200, 'Private offers: open offers a resident may have sent'),
  ('deal_max_to_one', 3, 1, 50, 'Private offers: open offers to the same resident')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_deals (
  id bigserial PRIMARY KEY,
  maker text NOT NULL,
  taker text NOT NULL,
  give_kind text CHECK (give_kind IN ('plot', 'road', 'apartment', 'planet', 'companion')),
  give_ref text,
  give_title text,
  give_tide bigint NOT NULL DEFAULT 0 CHECK (give_tide >= 0),
  want_kind text CHECK (want_kind IN ('plot', 'road', 'apartment', 'planet', 'companion')),
  want_ref text,
  want_title text,
  want_tide bigint NOT NULL DEFAULT 0 CHECK (want_tide >= 0),
  duty bigint NOT NULL DEFAULT 0,        -- deal duty of the maker, in escrow too
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done', 'declined', 'withdrawn', 'expired', 'gone')),
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  closed_at timestamptz,
  CHECK (give_kind IS NOT NULL OR want_kind IS NOT NULL),
  CHECK (give_tide = 0 OR want_tide = 0),
  CHECK (give_kind IS NOT NULL OR give_tide > 0),
  CHECK (want_kind IS NOT NULL OR want_tide > 0)
);
CREATE INDEX IF NOT EXISTS aquaterra_deals_maker ON aquaterra_deals (maker, id DESC);
CREATE INDEX IF NOT EXISTS aquaterra_deals_taker ON aquaterra_deals (taker, id DESC);
CREATE INDEX IF NOT EXISTS aquaterra_deals_open ON aquaterra_deals (expires_at) WHERE status = 'open';

-- Closes an open offer without a deal and gives the escrow back.
CREATE OR REPLACE FUNCTION aquaterra_deal_close(did bigint, st text) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE d aquaterra_deals;
BEGIN
  SELECT * INTO d FROM aquaterra_deals WHERE id = did FOR UPDATE;
  IF d.id IS NULL OR d.status <> 'open' THEN RETURN false; END IF;
  UPDATE aquaterra_deals SET status = st, closed_at = now() WHERE id = did;
  PERFORM aquaterra_arc_pay('market:escrow', d.maker, d.give_tide + d.duty, 'market_return', NULL, 'Offer #' || did || ' returned', d.maker, 'deal:' || did || ':back');
  IF st IN ('declined', 'expired', 'gone') THEN
    PERFORM aquaterra_notice(d.maker, 'deal', format('Your offer to %s for %s is closed (%s).%s', aquaterra_name(d.taker), COALESCE(d.want_title, d.give_title),
      CASE st WHEN 'declined' THEN 'declined' WHEN 'expired' THEN 'no answer in time' ELSE 'the asset changed hands' END,
      CASE WHEN d.give_tide + d.duty > 0 THEN format(' %s TIDE came back to your wallet.', d.give_tide + d.duty) ELSE '' END));
  END IF;
  RETURN true;
END $fn$;

-- Out of date, or one side deleted the account.
CREATE OR REPLACE FUNCTION aquaterra_deals_tick() RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE r record;
BEGIN
  FOR r IN SELECT id FROM aquaterra_deals WHERE status = 'open'
      AND (expires_at <= now() OR maker LIKE '%@deleted.invalid' OR taker LIKE '%@deleted.invalid') ORDER BY expires_at LIMIT 50 FOR UPDATE SKIP LOCKED LOOP
    PERFORM aquaterra_deal_close(r.id, 'expired');
  END LOOP;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_deal_duty(price bigint) RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT CASE WHEN aquaterra_fisc('deal_duty_pct') > 0 THEN greatest(1, round(price * aquaterra_fisc('deal_duty_pct') / 100.0))::bigint ELSE 0 END $fn$;

-- The duty of the side that gets this asset: on the TIDE paid for it, or on the registry price in a swap.
-- Step by step on purpose: a reference is a number for plots only, and SQL may cast it too early.
CREATE OR REPLACE FUNCTION aquaterra_deal_duty_of(k text, r text, swap boolean, tide bigint) RETURNS bigint LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF k IS DISTINCT FROM 'plot' THEN RETURN 0; END IF;
  IF swap THEN tide := (SELECT price FROM aquaterra_plots WHERE id = r::int); END IF;
  RETURN aquaterra_deal_duty(tide);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_deal_block(k text, r text) RETURNS text LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF k IS DISTINCT FROM 'plot' THEN RETURN NULL; END IF;
  RETURN aquaterra_agency_plot_block(r::int);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_deal_card(d aquaterra_deals, me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', d.id, 'mine', d.maker = me, 'status', d.status, 'at', d.created_at, 'expiresAt', d.expires_at,
    'with', (SELECT jsonb_build_object('name', COALESCE(p.display_name, 'Citizen'), 'handle', p.handle, 'style', p.avatar, 'hue', p.avatar_hue)
      FROM aquaterra_players p WHERE p.email = CASE WHEN d.maker = me THEN d.taker ELSE d.maker END),
    'give', CASE WHEN d.give_kind IS NOT NULL THEN jsonb_build_object('kind', d.give_kind, 'ref', d.give_ref, 'title', d.give_title, 'place', (SELECT x.place FROM aquaterra_agency_describe(d.give_kind, d.give_ref) x)) END,
    'giveTide', d.give_tide,
    'want', CASE WHEN d.want_kind IS NOT NULL THEN jsonb_build_object('kind', d.want_kind, 'ref', d.want_ref, 'title', d.want_title, 'place', (SELECT x.place FROM aquaterra_agency_describe(d.want_kind, d.want_ref) x)) END,
    'wantTide', d.want_tide,
    'makerDuty', d.duty, 'takerDuty', aquaterra_deal_duty_of(d.give_kind, d.give_ref, d.want_kind IS NOT NULL, d.want_tide),
    -- what the side that receives TIDE pays from it
    'cut', round((d.give_tide + d.want_tide) * aquaterra_agency_law('agency_fee_pct') / 100.0) + round((d.give_tide + d.want_tide) * aquaterra_sales_tax_pct() / 100.0))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_deals_view(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('free', aquaterra_arc_free(me),
    'laws', jsonb_build_object('days', aquaterra_agency_law('deal_days'), 'feePct', aquaterra_agency_law('agency_fee_pct'), 'salesTaxPct', aquaterra_sales_tax_pct(), 'dutyPct', aquaterra_fisc('deal_duty_pct')),
    'deals', COALESCE((SELECT jsonb_agg(aquaterra_deal_card(x, me) ORDER BY (x.status = 'open') DESC, x.id DESC) FROM (
      (SELECT * FROM aquaterra_deals WHERE status = 'open' AND me IN (maker, taker) ORDER BY id DESC LIMIT 100)
      UNION (SELECT * FROM aquaterra_deals WHERE status <> 'open' AND me IN (maker, taker) ORDER BY id DESC LIMIT 15)) x), '[]'::jsonb))
$fn$;

-- What a resident is worth, by the formula of the rich list.
CREATE OR REPLACE FUNCTION aquaterra_worth(who text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE v_tide bigint; v_land bigint; v_build bigint; v_move bigint := 0; v_dep bigint; v_debt bigint; v bigint;
BEGIN
  v_tide := COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = who), 0);
  v_land := COALESCE((SELECT sum(price_paid) FROM aquaterra_plot_owners WHERE owner = who), 0);
  v_build := COALESCE((SELECT sum(b.invested) FROM aquaterra_buildings b JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id WHERE o.owner = who), 0);
  v_dep := COALESCE((SELECT sum(principal) FROM aquaterra_bank_deposits WHERE email = who), 0);
  v_debt := COALESCE((SELECT sum(outstanding) FROM aquaterra_bank_loans WHERE email = who AND status = 'open'), 0);
  IF to_regclass('aquaterra_travel_hubs') IS NOT NULL THEN
    SELECT COALESCE(sum(price), 0) INTO v FROM aquaterra_travel_hubs WHERE owner = who; v_move := v_move + v;
  END IF;
  IF to_regclass('aquaterra_roads') IS NOT NULL THEN
    SELECT COALESCE(sum(price), 0) INTO v FROM aquaterra_roads WHERE owner = who; v_move := v_move + v;
  END IF;
  RETURN jsonb_build_object('worth', v_tide + v_land + v_build + v_move + v_dep - v_debt, 'tide', v_tide);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_resident_card(who text, me text) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE p aquaterra_players; j jsonb; seen timestamptz; v_rank int; v_color text;
BEGIN
  SELECT * INTO p FROM aquaterra_players WHERE email = who;
  j := to_jsonb(p);
  IF to_regprocedure('aquaterra_career_rank(text)') IS NOT NULL THEN v_rank := aquaterra_career_rank(who); END IF;
  IF to_regprocedure('aquaterra_plus_color(text)') IS NOT NULL THEN v_color := aquaterra_plus_color(who); END IF;
  SELECT greatest(x.seen_at, p.last_login_at) INTO seen FROM (SELECT (SELECT seen_at FROM aquaterra_presence WHERE email = who)) x(seen_at);
  RETURN jsonb_build_object('name', COALESCE(p.display_name, 'Citizen'), 'handle', p.handle, 'mine', who = me,
    'style', p.avatar, 'hue', p.avatar_hue, 'color', v_color, 'rank', v_rank, 'companion', aquaterra_companion_of(who),
    'since', (j->>'created_at')::timestamptz::date,
    'founder', p.role = 'founder', 'office', (SELECT office FROM aquaterra_fisc_office(who)),
    'online', CASE WHEN p.on_map OR who = me THEN COALESCE(seen > now() - interval '5 minutes', false) END,
    'district', (SELECT d.name FROM aquaterra_residents r JOIN aquaterra_districts d ON d.id = r.district_id WHERE r.email = who))
    || aquaterra_worth(who)
    || jsonb_build_object('assets', COALESCE((SELECT jsonb_agg(
        (a - 'pricePaid' - 'block' - 'piece' - 'listing') || jsonb_build_object('busy', COALESCE(a->>'block', '') <> '',
          'price', (SELECT l.price FROM aquaterra_agency_listings l WHERE l.id = (a->>'listing')::bigint)))
      FROM jsonb_array_elements(aquaterra_agency_assets(who)) a WHERE a->>'kind' <> 'decor'), '[]'::jsonb));
END $fn$;

-- resident {handle} | deals | dealmake {handle, giveKind, giveRef, giveTide, wantKind, wantRef, wantTide} | dealaccept, dealdecline, dealcancel {id}
CREATE OR REPLACE FUNCTION aquaterra_people(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE act text := coalesce(req->>'action', ''); me text; who text; d aquaterra_deals; res jsonb := '{}'::jsonb; did bigint; x record;
  gk text := nullif(req->>'giveKind', ''); gr text := left(coalesce(req->>'giveRef', ''), 80); gt bigint; wk text := nullif(req->>'wantKind', ''); wr text := left(coalesce(req->>'wantRef', ''), 80); wt bigint;
  v_swap boolean; v_tide bigint; v_payer text; v_payee text; v_fee bigint; v_tax bigint; v_duty bigint; v_err text; pg bigint; pw bigint;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  PERFORM aquaterra_deals_tick();
  BEGIN
    IF act IN ('resident', 'dealmake') THEN
      SELECT email INTO who FROM aquaterra_players WHERE handle = lower(ltrim(btrim(coalesce(req->>'handle', '')), '@')) AND email NOT LIKE '%@deleted.invalid';
      IF who IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
    ELSIF act IN ('dealaccept', 'dealdecline', 'dealcancel') THEN
      IF coalesce(req->>'id', '') ~ '[^0-9]' OR length(coalesce(req->>'id', '')) NOT BETWEEN 1 AND 15 THEN RAISE EXCEPTION 'not_found'; END IF;
      did := (req->>'id')::bigint;
    END IF;

    IF act = 'resident' THEN
      res := jsonb_build_object('resident', aquaterra_resident_card(who, me));

    ELSIF act = 'dealmake' THEN
      IF who = me THEN RAISE EXCEPTION 'self'; END IF;
      IF coalesce(req->>'giveTide', '0') ~ '[^0-9]' OR length(coalesce(req->>'giveTide', '0')) NOT BETWEEN 1 AND 10
        OR coalesce(req->>'wantTide', '0') ~ '[^0-9]' OR length(coalesce(req->>'wantTide', '0')) NOT BETWEEN 1 AND 10 THEN RAISE EXCEPTION 'price'; END IF;
      gt := coalesce(req->>'giveTide', '0')::bigint; wt := coalesce(req->>'wantTide', '0')::bigint;
      IF greatest(gt, wt) > 1000000000 OR (gt > 0 AND wt > 0) OR (gk IS NULL AND gt = 0) OR (wk IS NULL AND wt = 0) THEN RAISE EXCEPTION 'price'; END IF;
      IF gk IS NULL AND wk IS NULL OR coalesce(gk, 'plot') NOT IN ('plot', 'road', 'apartment', 'planet', 'companion') OR coalesce(wk, 'plot') NOT IN ('plot', 'road', 'apartment', 'planet', 'companion') THEN
        RAISE EXCEPTION 'kind';
      END IF;
      -- one request of a resident at a time
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      IF gk IS NOT NULL AND aquaterra_agency_owner(gk, gr) IS DISTINCT FROM me THEN RAISE EXCEPTION 'not_owner'; END IF;
      IF wk IS NOT NULL AND aquaterra_agency_owner(wk, wr) IS DISTINCT FROM who THEN RAISE EXCEPTION 'gone'; END IF;
      v_err := aquaterra_deal_block(gk, gr);
      IF v_err IS NOT NULL THEN RAISE EXCEPTION '%', v_err; END IF;
      IF (SELECT count(*) FROM aquaterra_deals WHERE maker = me AND status = 'open') >= aquaterra_agency_law('deal_max_open')
        OR (SELECT count(*) FROM aquaterra_deals WHERE maker = me AND taker = who AND status = 'open') >= aquaterra_agency_law('deal_max_to_one') THEN RAISE EXCEPTION 'too_many'; END IF;
      v_duty := aquaterra_deal_duty_of(wk, wr, gk IS NOT NULL, gt);
      IF aquaterra_arc_free(me) < gt + v_duty THEN RAISE EXCEPTION 'insufficient'; END IF;
      INSERT INTO aquaterra_deals (maker, taker, give_kind, give_ref, give_title, give_tide, want_kind, want_ref, want_title, want_tide, duty, expires_at)
      VALUES (me, who, gk, CASE WHEN gk IS NOT NULL THEN gr END, CASE WHEN gk IS NOT NULL THEN (SELECT title FROM aquaterra_agency_describe(gk, gr)) END, gt,
        wk, CASE WHEN wk IS NOT NULL THEN wr END, CASE WHEN wk IS NOT NULL THEN (SELECT title FROM aquaterra_agency_describe(wk, wr)) END, wt, v_duty,
        now() + make_interval(hours => (aquaterra_agency_law('deal_days') * 24)::int)) RETURNING * INTO d;
      PERFORM aquaterra_arc_pay(me, 'market:escrow', gt + v_duty, 'market_escrow', NULL, 'Offer #' || d.id || ' to ' || aquaterra_name(who), me, 'deal:' || d.id || ':hold');
      PERFORM aquaterra_notice(who, 'deal', format('%s offers you %s for %s. Tap their card to answer.', aquaterra_name(me),
        concat_ws(' and ', d.give_title, CASE WHEN gt > 0 THEN gt || ' TIDE' END), concat_ws(' and ', d.want_title, CASE WHEN wt > 0 THEN wt || ' TIDE' END)));
      res := jsonb_build_object('made', d.id);

    ELSIF act IN ('dealdecline', 'dealcancel') THEN
      IF NOT EXISTS (SELECT 1 FROM aquaterra_deals WHERE id = did AND status = 'open' AND me = CASE WHEN act = 'dealcancel' THEN maker ELSE taker END)
        OR NOT aquaterra_deal_close(did, CASE WHEN act = 'dealcancel' THEN 'withdrawn' ELSE 'declined' END) THEN RAISE EXCEPTION 'not_found'; END IF;
      res := jsonb_build_object('closed', did);

    ELSIF act = 'dealaccept' THEN
      SELECT * INTO d FROM aquaterra_deals WHERE id = did AND taker = me AND status = 'open' FOR UPDATE;
      IF d.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account IN (me, d.maker) ORDER BY account FOR UPDATE;
      PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id::text IN (CASE WHEN d.give_kind = 'plot' THEN d.give_ref END, CASE WHEN d.want_kind = 'plot' THEN d.want_ref END) ORDER BY plot_id FOR UPDATE;
      IF (d.give_kind IS NOT NULL AND aquaterra_agency_owner(d.give_kind, d.give_ref) IS DISTINCT FROM d.maker)
        OR (d.want_kind IS NOT NULL AND aquaterra_agency_owner(d.want_kind, d.want_ref) IS DISTINCT FROM me) THEN
        PERFORM aquaterra_deal_close(did, 'gone');
        RETURN jsonb_build_object('ok', false, 'error', 'gone', 'status', 409);
      END IF;
      -- pledged, at auction or with a crop on it: the offer stays, the owner clears the plot first
      v_err := COALESCE(aquaterra_deal_block(d.want_kind, d.want_ref), CASE WHEN aquaterra_deal_block(d.give_kind, d.give_ref) IS NOT NULL THEN 'theirs_busy' END);
      IF v_err IS NOT NULL THEN RAISE EXCEPTION '%', v_err; END IF;
      FOR x IN SELECT * FROM (VALUES (d.maker, d.want_kind, d.give_kind), (me, d.give_kind, d.want_kind)) q(who_, gets, loses) LOOP
        IF x.gets = 'plot' AND x.loses IS DISTINCT FROM 'plot' AND (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = x.who_) >= aquaterra_limit_for(x.who_, 'max_plots_per_citizen', aquaterra_param('max_plots_per_citizen')) THEN
          RAISE EXCEPTION '%', CASE WHEN x.who_ = me THEN 'plot_limit' ELSE 'theirs_limit' END;
        END IF;
        IF x.gets = 'road' AND x.loses IS DISTINCT FROM 'road' AND (SELECT count(*) FROM aquaterra_roads WHERE owner = x.who_) >= aquaterra_limit_for(x.who_, 'road_max_per_citizen', aquaterra_agency_law('road_max_per_citizen')) THEN
          RAISE EXCEPTION '%', CASE WHEN x.who_ = me THEN 'road_limit' ELSE 'theirs_limit' END;
        END IF;
      END LOOP;
      v_swap := d.give_kind IS NOT NULL AND d.want_kind IS NOT NULL;
      v_duty := aquaterra_deal_duty_of(d.give_kind, d.give_ref, v_swap, d.want_tide);
      IF aquaterra_arc_free(me) < d.want_tide + v_duty THEN RAISE EXCEPTION 'insufficient'; END IF;
      -- waiting income goes to the old owners, and land keeps its own price in a swap
      IF d.give_kind = 'plot' THEN PERFORM aquaterra_agency_settle_plot(d.give_ref::int, d.maker); pg := (SELECT price_paid FROM aquaterra_plot_owners WHERE plot_id = d.give_ref::int); END IF;
      IF d.want_kind = 'plot' THEN PERFORM aquaterra_agency_settle_plot(d.want_ref::int, me); pw := (SELECT price_paid FROM aquaterra_plot_owners WHERE plot_id = d.want_ref::int); END IF;
      v_tide := d.give_tide + d.want_tide;
      IF d.give_tide > 0 THEN v_payer := 'market:escrow'; v_payee := me; ELSE v_payer := me; v_payee := d.maker; END IF;
      v_fee := round(v_tide * aquaterra_agency_law('agency_fee_pct') / 100.0)::bigint;
      v_tax := round(v_tide * aquaterra_sales_tax_pct() / 100.0)::bigint;
      PERFORM aquaterra_arc_pay(v_payer, v_payee, v_tide, 'agency_sale', NULL, 'Offer #' || did || ': ' || COALESCE(d.want_title, d.give_title), me, 'deal:' || did || ':price');
      PERFORM aquaterra_arc_pay(v_payee, 'state:agency', v_fee, 'agency_fee', NULL, 'Agency commission: offer #' || did, me, 'deal:' || did || ':fee');
      PERFORM aquaterra_arc_pay(v_payee, 'state:treasury', v_tax, 'tax', NULL, 'Sales tax: offer #' || did, me, 'deal:' || did || ':tax');
      PERFORM aquaterra_arc_pay('market:escrow', 'state:treasury', d.duty, 'duty', NULL, 'Deal duty: offer #' || did, d.maker, 'deal:' || did || ':duty1');
      PERFORM aquaterra_arc_pay(me, 'state:treasury', v_duty, 'duty', NULL, 'Deal duty: offer #' || did, me, 'deal:' || did || ':duty2');
      IF d.give_kind IS NOT NULL THEN PERFORM aquaterra_agency_give(d.give_kind, d.give_ref, me, CASE WHEN v_swap THEN COALESCE(pg, 0) ELSE d.want_tide END); END IF;
      IF d.want_kind IS NOT NULL THEN PERFORM aquaterra_agency_give(d.want_kind, d.want_ref, d.maker, CASE WHEN v_swap THEN COALESCE(pw, 0) ELSE d.give_tide END); END IF;
      IF to_regprocedure('aquaterra_decor_tidy()') IS NOT NULL THEN PERFORM aquaterra_decor_tidy(); END IF;
      UPDATE aquaterra_deals SET status = 'done', closed_at = now() WHERE id = did;
      -- what was on sale or offered elsewhere is not any more
      UPDATE aquaterra_agency_listings SET status = 'gone', closed_at = now() WHERE status = 'open' AND ((kind = d.give_kind AND ref = d.give_ref) OR (kind = d.want_kind AND ref = d.want_ref));
      FOR x IN SELECT id FROM aquaterra_deals o WHERE o.status = 'open' AND ((o.give_kind = d.give_kind AND o.give_ref = d.give_ref) OR (o.give_kind = d.want_kind AND o.give_ref = d.want_ref)
          OR (o.want_kind = d.give_kind AND o.want_ref = d.give_ref) OR (o.want_kind = d.want_kind AND o.want_ref = d.want_ref)) ORDER BY id LOOP
        PERFORM aquaterra_deal_close(x.id, 'gone');
      END LOOP;
      PERFORM aquaterra_notice(d.maker, 'deal', format('%s accepted your offer: %s for %s.', aquaterra_name(me),
        concat_ws(' and ', d.give_title, CASE WHEN d.give_tide > 0 THEN d.give_tide || ' TIDE' END), concat_ws(' and ', d.want_title, CASE WHEN d.want_tide > 0 THEN d.want_tide || ' TIDE' END)));
      res := jsonb_build_object('accepted', did);

    ELSIF act <> 'deals' THEN
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || aquaterra_deals_view(me) || res;
  EXCEPTION WHEN raise_exception OR check_violation THEN
    RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', CASE SQLERRM WHEN 'not_found' THEN 404 ELSE 400 END);
  END;
END $fn$;

DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure); a text := '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN';
BEGIN
  IF position('aquaterra_people(req)' IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'card: hook not found once'; END IF;
  EXECUTE replace(def, a, '  -- The card of a resident and private offers: server/residents/card.sql, same webhook.' || chr(10)
    || '  IF act IN (''resident'', ''deals'', ''dealmake'', ''dealaccept'', ''dealdecline'', ''dealcancel'') THEN RETURN aquaterra_people(req); END IF;' || chr(10) || a);
END $do$;
