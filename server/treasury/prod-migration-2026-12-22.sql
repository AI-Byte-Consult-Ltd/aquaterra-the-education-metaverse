-- AquaTerra: economy and governance fixes, 2026-12-22. One-off migration for a database that already runs the game.

-- Built from the files next to it (heritage, governance, treasury, industry, build, economy): same text, only the changed parts.

-- Safe to run again. n8n runs this text: no double dollar quotes, no positional parameters. Changes no player data.

-- All or nothing: run it as one query (one transaction).



DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'aquaterra_land_auctions'::regclass AND conname = 'aquaterra_land_auctions_status_check'
                 AND pg_get_constraintdef(oid) LIKE '%cancelled%') THEN
    ALTER TABLE aquaterra_land_auctions DROP CONSTRAINT IF EXISTS aquaterra_land_auctions_status_check;
    ALTER TABLE aquaterra_land_auctions ADD CONSTRAINT aquaterra_land_auctions_status_check CHECK (status IN ('open', 'sold', 'reserve', 'cancelled'));
  END IF;
END $do$;

CREATE OR REPLACE FUNCTION aquaterra_welcome_used(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(sum(amount), 0)::bigint FROM aquaterra_ledger
  WHERE from_account = acct AND (kind IN ('plot_purchase', 'fare', 'project', 'land_tax', 'fine')
    OR (kind = 'duty' AND ref LIKE 'duty:%') OR (kind = 'tax' AND ref = 'tax:travel'))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_swap_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  WITH t AS (SELECT
    COALESCE(sum(amount) FILTER (WHERE kind = 'welcome' AND to_account = acct), 0) AS w,
    COALESCE(sum(amount) FILTER (WHERE kind = 'nft_swap_tide' AND to_account = acct), 0) AS c,
    aquaterra_welcome_used(acct) AS p,
    COALESCE(sum(amount) FILTER (WHERE kind = 'nft_swap_fee' AND from_account = acct), 0)
      - COALESCE(sum(amount) FILTER (WHERE kind = 'nft_swap_refund' AND to_account = acct), 0) AS f
    FROM aquaterra_ledger WHERE (to_account = acct OR from_account = acct)
      AND kind IN ('welcome', 'nft_swap_tide', 'nft_swap_fee', 'nft_swap_refund'))
  SELECT greatest(0, c - greatest(0, p - greatest(0, w - f)))::bigint FROM t
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_locked_base(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT (greatest(0,
    COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE kind = 'welcome' AND to_account = acct), 0)
    - aquaterra_welcome_used(acct)
    - COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE kind = 'nft_swap_fee' AND from_account = acct), 0)
    + COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE kind = 'nft_swap_refund' AND to_account = acct), 0))
    + aquaterra_swap_locked(acct))::bigint
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_seat_winner(p aquaterra_gov_proposals, e text) RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE days numeric; s int;
BEGIN
  IF p.payload->>'office' = 'deputy' THEN
    days := aquaterra_gov_param('deputy_term_days');
    UPDATE aquaterra_gov_seats SET holder_email = e, term_ends = now() + days * interval '1 day' WHERE id = (p.payload->>'seat')::int;
  ELSIF p.payload->>'office' = 'mayor' THEN
    days := aquaterra_gov_param('mayor_term_days');
    UPDATE aquaterra_districts SET mayor_email = e, mayor_term_ends = now() + days * interval '1 day' WHERE id = (p.payload->>'district')::int;
  ELSE
    days := aquaterra_gov_param('council_term_days');
    -- An election opens 7 days before terms end and can close earlier (unopposed after the nominations), so a seat
    -- whose term is about to end counts as free, the same as in aquaterra_gov_tick. Own seat first, then empty ones.
    SELECT g FROM generate_series(4, 11) g LEFT JOIN aquaterra_council c ON c.seat = g AND c.email IS NOT NULL
      WHERE c.seat IS NULL OR c.term_ends <= now() + interval '7 days'
      ORDER BY (c.email = e) DESC NULLS LAST, c.term_ends NULLS FIRST, g LIMIT 1 INTO s;
    IF s IS NULL THEN RETURN; END IF;
    INSERT INTO aquaterra_council (seat, name, title, kind, email, joined_at, term_ends)
      VALUES (s, aquaterra_gov_name(e), 'Elected Councillor', 'human', e, now(), now() + days * interval '1 day')
      ON CONFLICT (seat) DO UPDATE SET name = EXCLUDED.name, title = EXCLUDED.title, kind = 'human', email = EXCLUDED.email,
        joined_at = EXCLUDED.joined_at, term_ends = EXCLUDED.term_ends;
  END IF;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_execute(pid int) RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE p aquaterra_gov_proposals; line int; amount bigint; d int; into_d int; e text; days numeric; s int;
BEGIN
  SELECT * INTO p FROM aquaterra_gov_proposals WHERE id = pid;
  CASE p.kind
  WHEN 'resolution', 'charter' THEN
    INSERT INTO aquaterra_gov_laws (proposal_id, kind, title, body) VALUES (pid, p.kind, p.title, p.body);
    RETURN CASE p.kind WHEN 'charter' THEN 'The Tide Charter is amended.' ELSE 'The law is in force.' END;
  WHEN 'strategy' THEN
    UPDATE aquaterra_gov_laws SET in_force = false, ended_at = now() WHERE kind = 'strategy' AND in_force;
    INSERT INTO aquaterra_gov_laws (proposal_id, kind, title, body) VALUES (pid, p.kind, p.title, p.body);
    RETURN 'This is now the Strategic Plan of the Commonwealth.';
  WHEN 'repeal' THEN
    RETURN aquaterra_gov_repeal((p.payload->>'law')::int, format('repealed by "%s"', p.title));
  WHEN 'set_param' THEN
    UPDATE aquaterra_gov_params SET value = LEAST(max_value, GREATEST(min_value, (p.payload->>'value')::numeric)), updated_at = now(), proposal_id = pid
      WHERE key = p.payload->>'key';
    INSERT INTO aquaterra_gov_laws (proposal_id, kind, title, body) VALUES (pid, p.kind, p.title, p.body);
    RETURN format('%s is now %s.', (SELECT label FROM aquaterra_gov_params WHERE key = p.payload->>'key'), aquaterra_gov_param(p.payload->>'key'));
  WHEN 'budget' THEN
    amount := (p.payload->>'amount')::bigint;
    INSERT INTO aquaterra_gov_budget (proposal_id, purpose, district_id, allocated)
      VALUES (pid, p.title, NULLIF(p.payload->>'district', '')::int, 0) RETURNING id INTO line;
    INSERT INTO aquaterra_gov_laws (proposal_id, kind, title, body) VALUES (pid, p.kind, p.title, p.body);
    IF to_regprocedure('aquaterra_tide_transfer(text,text,bigint,text,text)') IS NULL THEN
      RETURN format('Budget line %s opened, but the TIDE ledger is not live yet, so nothing was moved.', line);
    END IF;
    BEGIN
      PERFORM aquaterra_gov_pay('state:treasury', 'state:budget:' || line, amount, 'Budget law: ' || p.title, 'gov:budget:' || pid);
      UPDATE aquaterra_gov_budget SET allocated = amount WHERE id = line;
      RETURN format('%s TIDE moved from the State Treasury to budget line %s.', amount, line);
    EXCEPTION WHEN OTHERS THEN
      RETURN format('Budget line %s opened but not funded: the State Treasury could not pay %s TIDE (%s).', line, amount, SQLERRM);
    END;
  WHEN 'building', 'skyscraper', 'new_district' THEN
    INSERT INTO aquaterra_gov_projects (proposal_id, kind, title, payload) VALUES (pid, p.kind, p.title, p.payload);
    RETURN CASE p.kind WHEN 'new_district' THEN 'Approved. The district is queued for the builders of the world map.'
      ELSE 'Building permit issued.' END;
  WHEN 'district_merge' THEN
    d := (p.payload->>'district')::int; into_d := aquaterra_gov_admin((p.payload->>'into')::int);
    -- another merger passed while this one was voted on: never merge a district into itself
    IF into_d IS NULL OR into_d = aquaterra_gov_admin(d) THEN RETURN 'Nothing changed: these districts are already governed together.'; END IF;
    UPDATE aquaterra_districts SET merged_into = into_d, mayor_email = NULL, mayor_term_ends = NULL WHERE id = d OR merged_into = d;
    IF COALESCE(p.payload->>'name', '') <> '' THEN UPDATE aquaterra_districts SET admin_name = p.payload->>'name' WHERE id = into_d; END IF;
    RETURN format('%s is now governed together with %s.', (SELECT name FROM aquaterra_districts WHERE id = d), aquaterra_gov_admin_name(into_d));
  WHEN 'district_split' THEN
    d := (p.payload->>'district')::int;
    UPDATE aquaterra_districts SET merged_into = NULL WHERE id = d;
    RETURN format('%s governs itself again and will elect its own Mayor.', (SELECT name FROM aquaterra_districts WHERE id = d));
  WHEN 'appoint_director' THEN
    e := p.payload->>'email';
    days := aquaterra_gov_param('director_term_days');
    UPDATE aquaterra_gov_directorate SET holder_email = e, appointed_at = now(), term_ends = now() + days * interval '1 day' WHERE post = p.payload->>'post';
    RETURN format('%s is %s until %s.', aquaterra_gov_name(e), (SELECT title FROM aquaterra_gov_directorate WHERE post = p.payload->>'post'),
      to_char(now() + days * interval '1 day', 'YYYY-MM-DD'));
  WHEN 'dismiss' THEN
    CASE p.payload->>'office'
    WHEN 'director' THEN UPDATE aquaterra_gov_directorate SET holder_email = NULL, term_ends = NULL WHERE post = p.payload->>'post';
    WHEN 'deputy' THEN UPDATE aquaterra_gov_seats SET holder_email = NULL, term_ends = NULL WHERE id = (p.payload->>'seat')::int;
    WHEN 'mayor' THEN UPDATE aquaterra_districts SET mayor_email = NULL, mayor_term_ends = NULL WHERE id = (p.payload->>'district')::int;
    WHEN 'councillor' THEN
      s := (p.payload->>'seat')::int;
      IF s > 2 THEN DELETE FROM aquaterra_council WHERE seat = s; END IF;
    END CASE;
    RETURN 'The office is vacant. A new holder will be chosen.';
  ELSE RETURN 'Recorded.';
  END CASE;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_auction_owed(a aquaterra_land_auctions) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(CASE a.reason
    WHEN 'loan' THEN (SELECT outstanding FROM aquaterra_bank_loans WHERE id = a.loan_id AND status = 'open')
    ELSE (SELECT amount - paid FROM aquaterra_debts WHERE id = a.debt_id AND status IN ('open', 'auction')) END, 0)::bigint
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_auction_cancel(aid int) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE a aquaterra_land_auctions; addr text;
BEGIN
  SELECT * INTO a FROM aquaterra_land_auctions WHERE id = aid AND status = 'open' FOR UPDATE;
  IF a.id IS NULL THEN RETURN; END IF;
  SELECT address INTO addr FROM aquaterra_plots WHERE id = a.plot_id;
  UPDATE aquaterra_land_auctions SET status = 'cancelled', settled_at = now() WHERE id = aid;
  IF a.best_bidder IS NOT NULL THEN
    PERFORM aquaterra_fisc_move('state:escrow', a.best_bidder, a.best_bid + a.best_duty, 'auction_refund', a.plot_id, 'Auction cancelled', NULL, 'auction:' || a.id || ':refund');
    PERFORM aquaterra_notice(a.best_bidder, 'auction', format('The auction of %s was cancelled. Your %s TIDE are back in your wallet.', addr, a.best_bid + a.best_duty));
  END IF;
  PERFORM aquaterra_gov_log_add('auction', NULL, format('Land auction cancelled: %s.', addr));
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_auction_house(plot int) RETURNS bigint LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF to_regclass('aquaterra_buildings') IS NULL THEN RETURN 0; END IF;
  RETURN COALESCE((SELECT floor(COALESCE(invested, 0) * aquaterra_build_param('sell_back_pct') / 100.0)::bigint
    FROM aquaterra_buildings WHERE plot_id = plot AND kind <> 'empty'), 0);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_auction_open(plot int, why text, did bigint, lid int, owed bigint) RETURNS int
LANGUAGE plpgsql AS $fn$
DECLARE o aquaterra_plot_owners; aid int; p aquaterra_plots; half bigint;
BEGIN
  SELECT * INTO o FROM aquaterra_plot_owners WHERE plot_id = plot;
  IF o.plot_id IS NULL OR EXISTS (SELECT 1 FROM aquaterra_land_auctions WHERE plot_id = plot AND status = 'open') THEN RETURN NULL; END IF;
  SELECT * INTO p FROM aquaterra_plots WHERE id = plot;
  half := greatest(round((p.price + aquaterra_auction_house(plot)) * 0.5)::bigint, 1);   -- land and what stands on it
  INSERT INTO aquaterra_land_auctions (plot_id, seller, reason, debt_id, loan_id, owed, min_bid, ends_at)
  VALUES (plot, o.owner, why, did, lid, owed, CASE why WHEN 'loan' THEN half ELSE greatest(owed, half) END, now() + make_interval(hours => aquaterra_fisc('auction_hours')::int))
  RETURNING id INTO aid;
  PERFORM aquaterra_notice(o.owner, 'auction', format('%s is now at a land auction (%s). The state keeps %s TIDE from the price; the rest is yours.',
    p.address, CASE why WHEN 'loan' THEN 'unpaid bank loan' ELSE 'land tax unpaid for 30 days' END, owed));
  PERFORM aquaterra_gov_log_add('auction', NULL, format('Land auction: %s, %s. Starting bid %s TIDE.', p.address,
    CASE why WHEN 'loan' THEN 'loan not repaid' ELSE 'land tax unpaid for 30 days' END,
    (SELECT min_bid FROM aquaterra_land_auctions WHERE id = aid)));
  RETURN aid;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_auction_settle(aid int) RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE a aquaterra_land_auctions; p aquaterra_plots; price bigint; src text; take bigint; rest bigint; house bigint := 0;
BEGIN
  SELECT * INTO a FROM aquaterra_land_auctions WHERE id = aid AND status = 'open' FOR UPDATE;
  IF a.id IS NULL THEN RETURN; END IF;
  SELECT * INTO p FROM aquaterra_plots WHERE id = a.plot_id;
  -- income earned up to this moment belongs to the seller (and may repay part of the loan)
  IF to_regprocedure('aquaterra_agency_settle_plot(integer,text)') IS NOT NULL THEN PERFORM aquaterra_agency_settle_plot(a.plot_id, a.seller); END IF;
  a.owed := aquaterra_auction_owed(a);
  IF a.owed <= 0 OR NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = a.plot_id AND owner = a.seller) THEN
    PERFORM aquaterra_auction_cancel(aid); RETURN;
  END IF;
  IF a.best_bidder IS NOT NULL THEN
    price := a.best_bid; src := 'state:escrow';
    -- land income is a share of price_paid: never more than the registry price, as in every other resale
    UPDATE aquaterra_plot_owners SET owner = a.best_bidder, price_paid = least(a.best_bid, p.price), bought_at = now(), income_from = now() WHERE plot_id = a.plot_id;
    IF to_regclass('aquaterra_buildings') IS NOT NULL THEN UPDATE aquaterra_buildings SET income_from = now() WHERE plot_id = a.plot_id; END IF;
    UPDATE aquaterra_land_auctions SET status = 'sold', settled_at = now(), owed = a.owed WHERE id = aid;
    PERFORM aquaterra_fisc_move('state:escrow', 'state:treasury', a.best_duty, 'duty', a.plot_id, 'Deal duty: auction of ' || p.address, NULL, 'auction:' || a.id || ':duty');
    PERFORM aquaterra_notice(a.best_bidder, 'auction', format('You won the auction: %s is yours for %s TIDE.', p.address, a.best_bid));
  ELSE
    house := aquaterra_auction_house(a.plot_id);
    price := p.price + house; src := 'treasury';
    IF to_regclass('aquaterra_buildings') IS NOT NULL THEN
      IF EXISTS (SELECT 1 FROM aquaterra_buildings WHERE plot_id = a.plot_id AND kind <> 'empty') THEN
        IF to_regprocedure('aquaterra_industry_salvage(text,integer,text,boolean)') IS NOT NULL THEN PERFORM aquaterra_industry_salvage(a.seller, a.plot_id, 'sell', false); END IF;
        UPDATE aquaterra_buildings SET kind = 'empty', level = 0, design = 0, invested = 0, ready_at = now(), income_from = now(), built_by = NULL, updated_at = now() WHERE plot_id = a.plot_id;
        INSERT INTO aquaterra_build_log (plot_id, actor, action, cost) VALUES (a.plot_id, a.seller, 'sell', house);
      END IF;
    END IF;
    DELETE FROM aquaterra_plot_owners WHERE plot_id = a.plot_id;
    UPDATE aquaterra_land_auctions SET status = 'reserve', settled_at = now(), owed = a.owed WHERE id = aid;
  END IF;
  take := least(price, a.owed); rest := price - take;
  IF a.reason = 'loan' THEN
    PERFORM aquaterra_fisc_move(src, 'bank:first-light', take, 'loan_repay', a.plot_id, 'Pledged plot sold: ' || p.address, NULL, 'auction:' || a.id || ':bank');
    UPDATE aquaterra_bank_loans SET outstanding = 0, repaid = repaid + take, status = 'defaulted', closed_at = now() WHERE id = a.loan_id;
  ELSE
    PERFORM aquaterra_fisc_move(src, 'state:treasury', take, 'land_tax', a.plot_id, 'Land tax debt from auction: ' || p.address, NULL, 'auction:' || a.id || ':tax');
    UPDATE aquaterra_debts SET paid = amount, status = 'settled', closed_at = now() WHERE id = a.debt_id;
  END IF;
  PERFORM aquaterra_fisc_move(src, a.seller, rest, 'auction_proceeds', a.plot_id, 'Auction of ' || p.address || ', after the debt', NULL, 'auction:' || a.id || ':seller');
  PERFORM aquaterra_notice(a.seller, 'auction', format('%s was sold for %s TIDE. %s TIDE paid your debt, %s TIDE came to your wallet.', p.address, price, take, rest));
  PERFORM aquaterra_gov_log_add('auction', NULL, format('Auction closed: %s %s for %s TIDE.', p.address,
    CASE WHEN a.best_bidder IS NOT NULL THEN 'sold to ' || aquaterra_name(a.best_bidder) ELSE 'bought back by the Reserve' END, price));
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_debt_collect(did bigint) RETURNS bigint
LANGUAGE plpgsql AS $fn$
DECLARE d aquaterra_debts; part bigint;
BEGIN
  SELECT * INTO d FROM aquaterra_debts WHERE id = did AND status IN ('open', 'auction') FOR UPDATE;
  IF d.id IS NULL THEN RETURN 0; END IF;
  part := least(d.amount - d.paid, aquaterra_balance(d.email));
  IF part <= 0 THEN RETURN 0; END IF;
  PERFORM aquaterra_fisc_move(d.email, 'state:treasury', part, CASE d.kind WHEN 'fine' THEN 'fine' ELSE 'land_tax' END, NULL,
    CASE d.kind WHEN 'fine' THEN 'Fine: ' ELSE 'Land tax: ' END || d.reason, NULL, 'debt:' || d.id);
  UPDATE aquaterra_debts SET paid = paid + part,
    status = CASE WHEN paid + part >= amount THEN 'paid' ELSE status END,
    closed_at = CASE WHEN paid + part >= amount THEN now() END WHERE id = did;
  IF d.paid + part >= d.amount AND d.status = 'auction' THEN
    PERFORM aquaterra_auction_cancel(id) FROM aquaterra_land_auctions WHERE debt_id = did AND status = 'open';
  END IF;
  IF d.paid + part >= d.amount AND d.created_at < now() - interval '1 minute' THEN
    PERFORM aquaterra_notice(d.email, 'debt', format('Paid in full: %s (%s TIDE). You owe the state nothing for it now.', d.reason, d.amount));
  END IF;
  RETURN part;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_fisc_debts() RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE r aquaterra_debts; age int; plot int; pen bigint;
BEGIN
  -- a debt whose plot is at auction is still collected: paid in full, it stops the auction
  FOR r IN SELECT * FROM aquaterra_debts WHERE status IN ('open', 'auction') ORDER BY id LOOP
    PERFORM aquaterra_debt_collect(r.id);
    SELECT * INTO r FROM aquaterra_debts WHERE id = r.id;
    CONTINUE WHEN r.status <> 'open';
    age := floor(extract(epoch FROM now() - r.created_at) / 86400);
    IF NOT r.penalized AND age >= aquaterra_fisc('debt_grace_days') AND aquaterra_fisc('debt_penalty_pct') > 0 THEN
      pen := greatest(1, round((r.amount - r.paid) * aquaterra_fisc('debt_penalty_pct') / 100.0));
      UPDATE aquaterra_debts SET amount = amount + pen, penalized = true WHERE id = r.id;
      PERFORM aquaterra_notice(r.email, 'debt', format('%s: %s days have passed, a penalty of %s TIDE was added. Still owed: %s TIDE.', r.reason, age, pen, r.amount - r.paid + pen));
    ELSIF age IN (7, 13, 21, 28) AND r.reminded_day < age THEN
      UPDATE aquaterra_debts SET reminded_day = age WHERE id = r.id;
      PERFORM aquaterra_notice(r.email, 'debt', format('Reminder: you owe %s TIDE (%s).%s', r.amount - r.paid, r.reason,
        CASE WHEN r.kind = 'land_tax' THEN format(' After %s days a plot goes to auction.', aquaterra_fisc('debt_auction_days')) ELSE '' END));
    END IF;
    IF r.kind = 'land_tax' AND age >= aquaterra_fisc('debt_auction_days') THEN
      SELECT o.plot_id INTO plot FROM aquaterra_plot_owners o
      WHERE o.owner = r.email AND NOT EXISTS (SELECT 1 FROM aquaterra_land_auctions a WHERE a.plot_id = o.plot_id AND a.status = 'open')
        AND NOT EXISTS (SELECT 1 FROM aquaterra_bank_loans l WHERE l.collateral_plot = o.plot_id AND l.status = 'open')
      ORDER BY o.price_paid DESC, o.plot_id LIMIT 1;
      IF plot IS NOT NULL AND aquaterra_auction_open(plot, 'land_tax', r.id, NULL, (SELECT amount - paid FROM aquaterra_debts WHERE id = r.id)) IS NOT NULL THEN
        UPDATE aquaterra_debts SET status = 'auction' WHERE id = r.id;
      END IF;
    END IF;
  END LOOP;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_bank(req jsonb) RETURNS jsonb
LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action';
  me text; my_role text; amt bigint; v_free bigint; l aquaterra_bank_loans; a aquaterra_land_auctions; o aquaterra_plot_owners;
  who text; did bigint; days int; lid int; got bigint; res jsonb := '{}'::jsonb;
BEGIN
  IF act = 'overview' THEN RETURN aquaterra_bank_overview(); END IF;
  me := aquaterra_gov_session(req->>'session');
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  SELECT role INTO my_role FROM aquaterra_players WHERE email = me;

  BEGIN
    amt := (req->>'amount')::bigint;
    IF act = 'me' THEN RETURN aquaterra_bank_me(me);

    ELSIF act = 'deposit' THEN
      IF amt IS NULL OR amt < 1 THEN RAISE EXCEPTION 'amount'; END IF;
      IF greatest(0, aquaterra_balance(me) - aquaterra_locked(me)) < amt THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_fisc_move(me, 'bank:first-light', amt, 'deposit', NULL, 'Deposit', me, NULL);
      INSERT INTO aquaterra_bank_deposits (email, principal) VALUES (me, amt)
      ON CONFLICT (email) DO UPDATE SET principal = aquaterra_bank_deposits.principal + amt, updated_at = now();

    ELSIF act = 'withdraw' THEN
      IF amt IS NULL OR amt < 1 THEN RAISE EXCEPTION 'amount'; END IF;
      IF COALESCE((SELECT principal FROM aquaterra_bank_deposits WHERE email = me FOR UPDATE), 0) < amt THEN RAISE EXCEPTION 'insufficient'; END IF;
      UPDATE aquaterra_bank_deposits SET principal = principal - amt, updated_at = now() WHERE email = me;
      PERFORM aquaterra_fisc_move('bank:first-light', me, amt, 'withdraw', NULL, 'Withdrawal', me, NULL);

    ELSIF act = 'borrow' THEN
      SELECT * INTO o FROM aquaterra_plot_owners WHERE plot_id = (req->>'plotId')::int AND owner = me;
      IF o.plot_id IS NULL THEN RAISE EXCEPTION 'not_owner'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_bank_loans WHERE collateral_plot = o.plot_id AND status = 'open') THEN RAISE EXCEPTION 'pledged'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_land_auctions WHERE plot_id = o.plot_id AND status = 'open') THEN RAISE EXCEPTION 'auction'; END IF;
      IF EXISTS (SELECT 1 FROM aquaterra_debts WHERE email = me AND status IN ('open', 'auction')) THEN RAISE EXCEPTION 'debt'; END IF;
      IF amt IS NULL OR amt < 1 OR amt > floor(o.price_paid * aquaterra_fisc('loan_ltv_pct') / 100) THEN RAISE EXCEPTION 'too_much'; END IF;
      days := COALESCE((req->>'days')::int, 90);
      IF days < 7 OR days > aquaterra_fisc('loan_max_days') THEN RAISE EXCEPTION 'days'; END IF;
      lid := aquaterra_bank_lend(me, 'pledge', amt, o.plot_id, days, aquaterra_fisc('loan_rate_pct'), aquaterra_fisc('loan_repay_pct'),
        'pledge ' || (SELECT address FROM aquaterra_plots WHERE id = o.plot_id), NULL);
      res := jsonb_build_object('loanId', lid);

    ELSIF act = 'repay' THEN
      SELECT * INTO l FROM aquaterra_bank_loans WHERE id = (req->>'loanId')::int AND email = me AND status = 'open' FOR UPDATE;
      IF l.id IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
      amt := least(COALESCE(amt, l.outstanding), l.outstanding);
      IF amt < 1 THEN RAISE EXCEPTION 'amount'; END IF;
      IF greatest(0, aquaterra_balance(me) - aquaterra_locked(me)) < amt THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_fisc_move(me, 'bank:first-light', amt, 'loan_repay', NULL, 'Loan #' || l.id || ': repayment', me, 'loan:' || l.id || ':manual');
      UPDATE aquaterra_bank_loans SET outstanding = outstanding - amt, repaid = repaid + amt,
        status = CASE WHEN outstanding - amt = 0 THEN 'repaid' ELSE status END, closed_at = CASE WHEN outstanding - amt = 0 THEN now() END WHERE id = l.id;
      IF l.outstanding = amt THEN   -- repaid before the hammer: the pledged plot stays
        PERFORM aquaterra_auction_cancel(id) FROM aquaterra_land_auctions WHERE loan_id = l.id AND status = 'open';
      END IF;
      IF l.kind = 'founder' AND l.outstanding = amt THEN PERFORM aquaterra_gov_log_add('loan', NULL, format('Loan #%s: the Founder repaid the bank in full.', l.id)); END IF;

    ELSIF act = 'pay_debts' THEN
      got := 0;
      FOR did IN SELECT id FROM aquaterra_debts WHERE email = me AND status IN ('open', 'auction') ORDER BY (status = 'auction') DESC, id LOOP
        got := got + aquaterra_debt_collect(did);
      END LOOP;
      IF got = 0 THEN RAISE EXCEPTION 'insufficient'; END IF;
      res := jsonb_build_object('paid', got);

    ELSIF act = 'bid' THEN
      SELECT * INTO a FROM aquaterra_land_auctions WHERE id = (req->>'auctionId')::int AND status = 'open' FOR UPDATE;
      IF a.id IS NULL OR a.ends_at < now() THEN RAISE EXCEPTION 'closed'; END IF;
      IF a.seller = me THEN RAISE EXCEPTION 'self'; END IF;
      IF amt IS NULL OR amt < greatest(a.min_bid, COALESCE(a.best_bid + greatest(1, ceil(a.best_bid * 0.01)::bigint), 0)) THEN RAISE EXCEPTION 'low_bid'; END IF;
      IF (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = me) >= aquaterra_limit_for(me, 'max_plots_per_citizen', aquaterra_param('max_plots_per_citizen')) THEN RAISE EXCEPTION 'plot_limit'; END IF;
      -- the bid and its duty are held by the state; an outbid citizen gets both back at once
      got := CASE WHEN aquaterra_fisc('deal_duty_pct') > 0 THEN greatest(1, round(amt * aquaterra_fisc('deal_duty_pct') / 100.0))::bigint ELSE 0 END;
      IF greatest(0, aquaterra_balance(me) - aquaterra_locked(me)) < amt + got THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_fisc_move(me, 'state:escrow', amt + got, 'auction_bid', a.plot_id, 'Bid at the auction of plot #' || a.plot_id || ' (with duty)', me, 'auction:' || a.id || ':bid');
      IF a.best_bidder IS NOT NULL THEN
        PERFORM aquaterra_fisc_move('state:escrow', a.best_bidder, a.best_bid + a.best_duty, 'auction_refund', a.plot_id, 'Outbid at the auction of plot #' || a.plot_id, NULL, 'auction:' || a.id || ':refund');
        PERFORM aquaterra_notice(a.best_bidder, 'auction', format('You were outbid at the auction of plot #%s. Your %s TIDE are back in your wallet.', a.plot_id, a.best_bid + a.best_duty));
      END IF;
      UPDATE aquaterra_land_auctions SET best_bid = amt, best_duty = got, best_bidder = me, bids = bids + 1,
        ends_at = greatest(ends_at, now() + interval '10 minutes') WHERE id = a.id;

    ELSIF act = 'read_notices' THEN
      UPDATE aquaterra_notices SET read_at = now() WHERE email = me AND read_at IS NULL;

    ELSIF act = 'fine' THEN
      IF NOT (my_role IN ('founder', 'admin') OR aquaterra_gov_can_act(me, 'civic')) THEN RAISE EXCEPTION 'forbidden'; END IF;
      who := aquaterra_gov_find(req->>'to');
      IF who IS NULL THEN RAISE EXCEPTION 'no_citizen'; END IF;
      IF who = me THEN RAISE EXCEPTION 'self'; END IF;
      IF amt IS NULL OR amt < 1 OR amt > aquaterra_fisc('fine_max') THEN RAISE EXCEPTION 'amount'; END IF;
      IF length(btrim(COALESCE(req->>'reason', ''))) < 5 THEN RAISE EXCEPTION 'reason'; END IF;
      INSERT INTO aquaterra_debts (email, kind, amount, reason, actor) VALUES (who, 'fine', amt, left(btrim(req->>'reason'), 120), me) RETURNING id INTO did;
      PERFORM aquaterra_notice(who, 'fine', format('Fine of %s TIDE: %s. It is taken from your wallet as soon as you have the TIDE.', amt, left(btrim(req->>'reason'), 120)));
      got := aquaterra_debt_collect(did);
      PERFORM aquaterra_gov_log_add('fine', NULL, format('Fine of %s TIDE for %s: %s.', amt, aquaterra_name(who), left(btrim(req->>'reason'), 120)));
      res := jsonb_build_object('paid', got);

    ELSIF act = 'admin' THEN
      IF my_role NOT IN ('founder', 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
      res := jsonb_build_object(
        'debts', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'citizen', aquaterra_name(email), 'kind', kind, 'amount', amount, 'paid', paid,
          'reason', reason, 'createdAt', created_at, 'status', status) ORDER BY id DESC) FROM aquaterra_debts WHERE status IN ('open', 'auction')), '[]'::jsonb),
        'loans', COALESCE((SELECT jsonb_agg(aquaterra_loan_json(x) ORDER BY x.id DESC) FROM aquaterra_bank_loans x WHERE x.status = 'open'), '[]'::jsonb),
        'officials', COALESCE((SELECT jsonb_agg(jsonb_build_object('citizen', aquaterra_name(e), 'office', (aquaterra_fisc_office(e)).office,
          'salary', (aquaterra_fisc_office(e)).salary) ORDER BY e) FROM (
            SELECT email e FROM aquaterra_council WHERE email IS NOT NULL UNION SELECT holder_email FROM aquaterra_gov_directorate WHERE holder_email IS NOT NULL
            UNION SELECT holder_email FROM aquaterra_gov_seats WHERE holder_email IS NOT NULL UNION SELECT mayor_email FROM aquaterra_districts WHERE mayor_email IS NOT NULL) x
          WHERE (aquaterra_fisc_office(e)).office IS NOT NULL), '[]'::jsonb));
    ELSE
      RAISE EXCEPTION 'action';
    END IF;
    RETURN jsonb_build_object('ok', true) || res || jsonb_build_object('me', aquaterra_bank_me(me) - 'ok');
  EXCEPTION
    WHEN invalid_text_representation OR numeric_value_out_of_range THEN
      RETURN jsonb_build_object('ok', false, 'error', 'amount', 'status', 400);
    WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM,
        'status', CASE SQLERRM WHEN 'forbidden' THEN 403 WHEN 'not_found' THEN 404 ELSE 400 END);
  END;
END $fn$;

DO $do$
DECLARE src text := pg_get_functiondef('aquaterra_build(jsonb)'::regprocedure); a text; b text;
BEGIN
  IF position('aquaterra_land_auctions' IN src) > 0 THEN RETURN; END IF;
  a := '        IF act = ''build'' AND NOT COALESCE((req->>''replace'')::boolean, false) THEN RAISE EXCEPTION ''occupied''; END IF;
';
  b := '        IF act = ''build'' AND NOT COALESCE((req->>''replace'')::boolean, false) THEN RAISE EXCEPTION ''occupied''; END IF;
        -- bidders at a land auction bid for the plot with its building
        IF to_regclass(''aquaterra_land_auctions'') IS NOT NULL THEN
          IF EXISTS (SELECT 1 FROM aquaterra_land_auctions WHERE plot_id = pid AND status = ''open'') THEN RAISE EXCEPTION ''auction''; END IF;
        END IF;
';
  IF (length(src) - length(replace(src, a, ''))) <> length(a) THEN RAISE EXCEPTION 'build patch: anchor not found exactly once'; END IF;
  src := replace(src, a, b);
  EXECUTE src;
END $do$;

DO $do$
DECLARE src text := pg_get_functiondef('aquaterra_gov(jsonb)'::regprocedure); a text; b text;
BEGIN
  IF position('nobody pays budget money' IN src) > 0 THEN RETURN; END IF;
  a := '    e := aquaterra_gov_find(req->>''to'');
    IF e IS NULL THEN RETURN aquaterra_gov_err(''citizen''); END IF;
';
  b := '    e := aquaterra_gov_find(req->>''to'');
    IF e IS NULL THEN RETURN aquaterra_gov_err(''citizen''); END IF;
    -- nobody pays budget money to themselves: another official (or the Founder) has to do it
    IF e = me AND NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = me AND role = ''founder'') THEN RETURN aquaterra_gov_err(''forbidden''); END IF;
';
  IF (length(src) - length(replace(src, a, ''))) <> length(a) THEN RAISE EXCEPTION 'gov patch: anchor not found exactly once'; END IF;
  src := replace(src, a, b);
  EXECUTE src;
END $do$;

DO $do$
DECLARE src text := pg_get_functiondef('aquaterra_economy(jsonb)'::regprocedure); a text; b text;
BEGIN
  IF position('Only the whole TIDE paid' IN src) > 0 THEN RETURN; END IF;
  a := '      UPDATE aquaterra_plot_owners SET income_from = now() WHERE owner = me;
';
  b := '      -- Only the whole TIDE paid is taken off the clock: the fraction of a plot keeps growing (it used to be lost
      -- on every claim, so claiming often paid less). Time over the cap is not kept.
      UPDATE aquaterra_plot_owners SET income_from = CASE
          WHEN price_paid * aquaterra_param(''income_bp_per_day'') <= 0 THEN now()
          ELSE least(now(), greatest(income_from, now() - make_interval(days => aquaterra_param(''income_cap_days'')::int))
            + make_interval(secs => (aquaterra_pending(price_paid, income_from) * 10000.0 * 86400 / (price_paid * aquaterra_param(''income_bp_per_day'')))::double precision)) END
        WHERE owner = me;
';
  IF (length(src) - length(replace(src, a, ''))) <> length(a) THEN RAISE EXCEPTION 'economy patch: anchor not found exactly once'; END IF;
  src := replace(src, a, b);
  EXECUTE src;
END $do$;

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

-- Account deletion (server/account/delete_account.sql): owners of land could not delete their account.
-- Land belongs to a wallet. When the wallet gets its anonymous id, the land must follow, or an owner of land
-- cannot delete the account at all.
DO $do$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'aquaterra_plot_owners'::regclass
                 AND conname = 'aquaterra_plot_owners_owner_fkey' AND confupdtype = 'c') THEN
    ALTER TABLE aquaterra_plot_owners DROP CONSTRAINT IF EXISTS aquaterra_plot_owners_owner_fkey;
    ALTER TABLE aquaterra_plot_owners ADD CONSTRAINT aquaterra_plot_owners_owner_fkey
      FOREIGN KEY (owner) REFERENCES aquaterra_wallets(account) ON UPDATE CASCADE;
  END IF;
END $do$;

CREATE OR REPLACE FUNCTION aquaterra_delete_account(p_session text, p_confirm text, p_via text DEFAULT 'app')
RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  me text; anon text; pat text; r record;
BEGIN
  IF coalesce(p_confirm, '') <> 'DELETE' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'confirm', 'status', 400);
  END IF;
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(p_session, ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF (SELECT role FROM aquaterra_players WHERE email = me) = 'founder' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'founder', 'status', 403);
  END IF;

  pat := '(^|[^A-Za-z0-9._%+@-])' || regexp_replace(me, '([.+*?^$(){}|\[\]\\])', '\\\1', 'g') || '($|[^A-Za-z0-9._%+@-])';
  anon := 'former-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16) || '@deleted.invalid';

  -- 1. Personal data that the world does not need: delete.
  DELETE FROM aquaterra_sessions WHERE email = me;
  DELETE FROM aquaterra_login_codes WHERE email = me;
  DELETE FROM aquaterra_wallet_links WHERE email = me;
  DELETE FROM aquaterra_wallet_challenges WHERE email = me;
  DELETE FROM aquaterra_nics_dialogs WHERE resident = me;
  DELETE FROM aquaterra_nics_consent WHERE email = me;
  DELETE FROM aquaterra_nics_idea_support WHERE email = me;
  DELETE FROM aquaterra_nics_ideas WHERE email = me;
  DELETE FROM aquaterra_notices WHERE email = me;
  DELETE FROM aquaterra_presence WHERE email = me;
  DELETE FROM aquaterra_council WHERE email = me AND kind = 'human';

  -- 2. The anonymous record that keeps the world consistent (no name, no handle, no avatar).
  INSERT INTO aquaterra_players
  SELECT (jsonb_populate_record(NULL::aquaterra_players,
            to_jsonb(p) || jsonb_build_object('email', anon, 'display_name', NULL, 'handle', NULL, 'avatar', NULL, 'role', 'citizen', 'on_map', false))).*
  FROM aquaterra_players p WHERE p.email = me;

  -- The wallet goes first: land points to it, and the plots follow by themselves (ON UPDATE CASCADE).
  UPDATE aquaterra_wallets SET account = anon WHERE account = me;

  -- 3. Every other AquaTerra column that holds the email (owner, seller, ledger account, memo text...): swap in the id.
  FOR r IN
    SELECT c.table_name, c.column_name, c.data_type
    FROM information_schema.columns c
    JOIN information_schema.tables t ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
    WHERE c.table_schema = 'public' AND c.table_name LIKE 'aquaterra%'
      AND c.table_name NOT IN ('aquaterra_players', 'aquaterra_account_deletions')
      AND c.data_type IN ('text', 'character varying', 'jsonb')
  LOOP
    -- Exact value, or the email as a whole word inside free text (never part of a longer email).
    IF r.data_type = 'jsonb' THEN
      EXECUTE format('UPDATE %I SET %I = replace(%I::text, $1, $2)::jsonb WHERE strpos(%I::text, $1) > 0',
                     r.table_name, r.column_name, r.column_name, r.column_name) USING to_jsonb(me)::text, to_jsonb(anon)::text;
    ELSE
      EXECUTE format('UPDATE %I SET %I = CASE WHEN %I = $1 THEN $2 ELSE regexp_replace(%I, $3, ''\1'' || $2 || ''\2'', ''g'') END WHERE %I = $1 OR %I ~ $3',
                     r.table_name, r.column_name, r.column_name, r.column_name, r.column_name, r.column_name) USING me, anon, pat;
    END IF;
  END LOOP;

  -- 4. The account itself.
  DELETE FROM aquaterra_players WHERE email = me;
  INSERT INTO aquaterra_account_deletions (anon_id, via) VALUES (anon, CASE WHEN p_via = 'web' THEN 'web' ELSE 'app' END);

  RETURN jsonb_build_object('ok', true, 'status', 200, 'deleted', true);
END $fn$;
