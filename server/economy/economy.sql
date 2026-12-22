-- The base Tide economy: wallets, ledger, plots and the functions every other server file builds on.
-- Written from the live database on 2026-12-22, because the file the tests load (ECONOMY_SQL) was lost. It is the
-- state before the other server files patch it (travel, handles, heritage, msstore, limits), so load it first and
-- only into an empty database: production already has all of this, never run it there.
-- Tests: ECONOMY_SQL=server/economy/economy.sql python3 server/<part>/test_<part>.py

CREATE SEQUENCE IF NOT EXISTS aquaterra_ledger_id_seq;
CREATE TABLE IF NOT EXISTS aquaterra_economy_params (
 key text NOT NULL,
 value bigint NOT NULL,
 note text);
CREATE TABLE IF NOT EXISTS aquaterra_wallets (
 account text NOT NULL,
 balance bigint DEFAULT 0 NOT NULL,
 created_at timestamp with time zone DEFAULT now() NOT NULL,
 welcomed_at timestamp with time zone);
CREATE TABLE IF NOT EXISTS aquaterra_ledger (
 id bigint DEFAULT nextval('aquaterra_ledger_id_seq'::regclass) NOT NULL,
 at timestamp with time zone DEFAULT now() NOT NULL,
 kind text NOT NULL,
 from_account text,
 to_account text,
 amount bigint NOT NULL,
 plot_id integer,
 memo text,
 actor text,
 ref text);
CREATE TABLE IF NOT EXISTS aquaterra_plots (
 id integer NOT NULL,
 address text NOT NULL,
 district text NOT NULL,
 tiles integer NOT NULL,
 price bigint NOT NULL,
 synced_at timestamp with time zone DEFAULT now() NOT NULL);
CREATE TABLE IF NOT EXISTS aquaterra_plot_owners (
 plot_id integer NOT NULL,
 owner text NOT NULL,
 price_paid bigint NOT NULL,
 bought_at timestamp with time zone DEFAULT now() NOT NULL,
 income_from timestamp with time zone DEFAULT now() NOT NULL);
ALTER TABLE aquaterra_economy_params ADD CONSTRAINT "aquaterra_economy_params_pkey" PRIMARY KEY (key);
ALTER TABLE aquaterra_wallets ADD CONSTRAINT "aquaterra_wallets_pkey" PRIMARY KEY (account);
ALTER TABLE aquaterra_wallets ADD CONSTRAINT "aquaterra_wallets_balance_check" CHECK ((balance >= 0));
ALTER TABLE aquaterra_ledger ADD CONSTRAINT "aquaterra_ledger_pkey" PRIMARY KEY (id);
ALTER TABLE aquaterra_ledger ADD CONSTRAINT "aquaterra_ledger_amount_check" CHECK ((amount > 0));
ALTER TABLE aquaterra_plots ADD CONSTRAINT "aquaterra_plots_pkey" PRIMARY KEY (id);
ALTER TABLE aquaterra_plots ADD CONSTRAINT "aquaterra_plots_price_check" CHECK ((price > 0));
ALTER TABLE aquaterra_plot_owners ADD CONSTRAINT "aquaterra_plot_owners_pkey" PRIMARY KEY (plot_id);
ALTER TABLE aquaterra_plot_owners ADD CONSTRAINT "aquaterra_plot_owners_plot_id_fkey" FOREIGN KEY (plot_id) REFERENCES aquaterra_plots(id);
ALTER TABLE aquaterra_plot_owners ADD CONSTRAINT "aquaterra_plot_owners_owner_fkey" FOREIGN KEY (owner) REFERENCES aquaterra_wallets(account);
CREATE INDEX IF NOT EXISTS aquaterra_ledger_from ON public.aquaterra_ledger USING btree (from_account, id DESC);
CREATE INDEX IF NOT EXISTS aquaterra_ledger_to ON public.aquaterra_ledger USING btree (to_account, id DESC);
CREATE INDEX IF NOT EXISTS aquaterra_plot_owners_owner ON public.aquaterra_plot_owners USING btree (owner);

INSERT INTO aquaterra_economy_params (key, value, note) VALUES
  ('genesis_supply', 50000000, 'TIDE minted once into the treasury (AquaTerra Reserve)'),
  ('welcome_grant', 1000, 'TIDE every new resident receives once from the treasury'),
  ('income_bp_per_day', 100, 'Daily plot income in basis points of the price paid (100 = 1% a day)'),
  ('income_cap_days', 7, 'Unclaimed income stops growing after this many days'),
  ('transfer_fee_bp', 100, 'Fee on transfers between residents, to the State Treasury (100 = 1%, minimum 1 TIDE)'),
  ('max_grant', 1000000, 'Largest single founder grant'),
  ('max_plots_per_citizen', 50, 'Anti-whale limit on plots one resident can own')
ON CONFLICT (key) DO NOTHING;
INSERT INTO aquaterra_wallets (account, balance, welcomed_at) VALUES ('treasury', 50000000, now()) ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_param(k text)
 RETURNS bigint
 LANGUAGE sql
 STABLE
AS $fn$ SELECT value FROM aquaterra_economy_params WHERE key = k $fn$;

CREATE OR REPLACE FUNCTION aquaterra_name(acct text)
 RETURNS text
 LANGUAGE sql
 STABLE
AS $fn$
  SELECT CASE WHEN acct = 'treasury' THEN 'AquaTerra Reserve' WHEN acct IS NULL THEN NULL
    WHEN acct = 'state:treasury' THEN 'State Treasury' WHEN acct LIKE 'state:%' THEN 'State budget'
    WHEN acct = 'arcade:escrow' THEN 'Prize pools' WHEN acct = 'nics-ai' THEN 'NICS AI'
    ELSE COALESCE((SELECT display_name FROM aquaterra_players WHERE email = acct), 'Citizen') END
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT greatest(0,
    COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE kind = 'welcome' AND to_account = acct), 0)
    - COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE kind = 'plot_purchase' AND from_account = acct), 0))::bigint
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_move(src text, dst text, amt bigint, k text, plot integer, note text, who text)
 RETURNS bigint
 LANGUAGE plpgsql
AS $fn$
DECLARE bal bigint; lid bigint;
BEGIN
  IF amt IS NULL OR amt <= 0 THEN RAISE EXCEPTION 'amount'; END IF;
  IF src = dst THEN RAISE EXCEPTION 'self'; END IF;
  PERFORM 1 FROM aquaterra_wallets WHERE account IN (src, dst) ORDER BY account FOR UPDATE;
  SELECT balance INTO bal FROM aquaterra_wallets WHERE account = src;
  IF bal IS NULL THEN RAISE EXCEPTION 'no_wallet'; END IF;
  IF bal < amt THEN
    IF src = 'treasury' THEN RAISE EXCEPTION 'treasury_empty'; END IF;
    RAISE EXCEPTION 'insufficient';
  END IF;
  UPDATE aquaterra_wallets SET balance = balance - amt WHERE account = src;
  UPDATE aquaterra_wallets SET balance = balance + amt WHERE account = dst;
  IF NOT FOUND THEN RAISE EXCEPTION 'no_wallet'; END IF;
  INSERT INTO aquaterra_ledger (kind, from_account, to_account, amount, plot_id, memo, actor)
  VALUES (k, src, dst, amt, plot, note, who) RETURNING id INTO lid;
  RETURN lid;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_pending(price_paid bigint, since timestamp with time zone)
 RETURNS bigint
 LANGUAGE sql
 STABLE
AS $fn$
  SELECT floor(price_paid * aquaterra_param('income_bp_per_day') / 10000.0
    * least(extract(epoch FROM now() - since) / 86400.0, aquaterra_param('income_cap_days')::numeric))::bigint
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_sales_tax_pct()
 RETURNS numeric
 LANGUAGE plpgsql
 STABLE
AS $fn$
DECLARE v numeric;
BEGIN
  IF to_regclass('aquaterra_gov_params') IS NULL THEN RETURN 3; END IF;
  EXECUTE 'SELECT value::numeric FROM aquaterra_gov_params WHERE key = $1' INTO v USING 'sales_tax_pct';
  RETURN greatest(0, least(COALESCE(v, 3), 50));
EXCEPTION WHEN others THEN RETURN 3;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_economy(req jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
AS $fn$
DECLARE
  act text := req->>'action';
  me text; my_role text;
  welcomed boolean := false;
  res jsonb := '{}'::jsonb;
  v_plot aquaterra_plots%ROWTYPE;
  v_to text; v_n int; v_amt bigint; v_fee bigint; v_total bigint;
BEGIN
  IF coalesce(req->>'session', '') <> '' THEN
    SELECT p.email, p.role INTO me, my_role
    FROM aquaterra_sessions s JOIN aquaterra_players p ON p.email = s.email
    WHERE s.token_hash = encode(sha256(convert_to(req->>'session', 'UTF8')), 'hex') AND s.expires_at > now();
  END IF;
  IF act <> 'land' AND me IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401);
  END IF;

  IF me IS NOT NULL THEN
    INSERT INTO aquaterra_wallets (account) VALUES (me) ON CONFLICT DO NOTHING;
    UPDATE aquaterra_wallets SET welcomed_at = now() WHERE account = me AND welcomed_at IS NULL;
    IF FOUND THEN
      BEGIN
        PERFORM aquaterra_move('treasury', me, aquaterra_param('welcome_grant'), 'welcome', NULL, 'Welcome to AquaTerra', NULL);
        welcomed := true;
      EXCEPTION WHEN raise_exception THEN
        UPDATE aquaterra_wallets SET welcomed_at = NULL WHERE account = me;
      END;
    END IF;
  END IF;

  BEGIN
    IF act = 'land' THEN
      res := jsonb_build_object(
        'catalog', (SELECT count(*) FROM aquaterra_plots),
        'owned', COALESCE((SELECT jsonb_agg(jsonb_build_array(o.plot_id, aquaterra_name(o.owner), (o.owner = me)) ORDER BY o.plot_id)
                           FROM aquaterra_plot_owners o), '[]'::jsonb));

    ELSIF act = 'wallet' THEN
      res := jsonb_build_object(
        'balance', (SELECT balance FROM aquaterra_wallets WHERE account = me),
        'welcomed', welcomed,
        'locked', aquaterra_locked(me),
        'params', (SELECT jsonb_object_agg(key, value) FROM aquaterra_economy_params WHERE key IN ('welcome_grant', 'income_bp_per_day', 'income_cap_days', 'transfer_fee_bp', 'max_plots_per_citizen')),
        'plots', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', o.plot_id, 'address', p.address, 'district', p.district,
                    'pricePaid', o.price_paid, 'boughtAt', o.bought_at, 'pending', aquaterra_pending(o.price_paid, o.income_from)) ORDER BY o.bought_at)
                  FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.owner = me), '[]'::jsonb),
        'history', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'at', l.at, 'kind', l.kind,
                    'amount', CASE WHEN l.to_account = me THEN l.amount ELSE -l.amount END,
                    'counterparty', aquaterra_name(CASE WHEN l.to_account = me THEN l.from_account ELSE l.to_account END),
                    'plotId', l.plot_id, 'memo', l.memo) ORDER BY l.id DESC)
                  FROM (SELECT * FROM aquaterra_ledger WHERE from_account = me OR to_account = me ORDER BY id DESC LIMIT 30) l), '[]'::jsonb));

    ELSIF act = 'buy' THEN
      SELECT * INTO v_plot FROM aquaterra_plots WHERE id = (req->>'plotId')::int;
      IF v_plot.id IS NULL THEN RAISE EXCEPTION 'not_for_sale'; END IF;
      PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
      IF (SELECT count(*) FROM aquaterra_plot_owners WHERE owner = me) >= aquaterra_param('max_plots_per_citizen') THEN
        RAISE EXCEPTION 'plot_limit';
      END IF;
      INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (v_plot.id, me, v_plot.price) ON CONFLICT DO NOTHING;
      IF NOT FOUND THEN RAISE EXCEPTION 'taken'; END IF;
      v_n := aquaterra_move(me, 'treasury', v_plot.price, 'plot_purchase', v_plot.id, v_plot.address, me);
      -- State sales tax on the sale, paid by the seller (the Reserve for new land).
      v_fee := round(v_plot.price * aquaterra_sales_tax_pct() / 100);
      IF v_fee > 0 THEN
        v_total := aquaterra_move('treasury', 'state:treasury', v_fee, 'tax', v_plot.id, 'Sales tax', NULL);
        UPDATE aquaterra_ledger SET ref = 'tax:sale:' || v_n WHERE id = v_total;
      END IF;
      res := jsonb_build_object('plotId', v_plot.id, 'price', v_plot.price);

    ELSIF act = 'transfer' THEN
      v_amt := (req->>'amount')::bigint;
      IF v_amt IS NULL OR v_amt < 1 OR v_amt > 1000000000 THEN RAISE EXCEPTION 'amount'; END IF;
      SELECT count(*), min(email) INTO v_n, v_to FROM aquaterra_players
      WHERE lower(display_name) = lower(btrim(req->>'to'));
      IF v_n = 0 THEN RAISE EXCEPTION 'no_citizen'; END IF;
      IF v_n > 1 THEN RAISE EXCEPTION 'ambiguous'; END IF;
      IF v_to = me THEN RAISE EXCEPTION 'self'; END IF;
      INSERT INTO aquaterra_wallets (account) VALUES (v_to) ON CONFLICT DO NOTHING;
      v_fee := CASE WHEN aquaterra_param('transfer_fee_bp') > 0 THEN greatest(1, v_amt * aquaterra_param('transfer_fee_bp') / 10000) ELSE 0 END;
      -- Welcome coins can buy land but cannot be sent on: this stops farming them with extra accounts.
      IF (SELECT balance FROM aquaterra_wallets WHERE account = me) - aquaterra_locked(me) < v_amt + v_fee THEN RAISE EXCEPTION 'insufficient'; END IF;
      PERFORM aquaterra_move(me, v_to, v_amt, 'transfer', NULL, left(req->>'memo', 80), me);
      IF v_fee > 0 THEN PERFORM aquaterra_move(me, 'state:treasury', v_fee, 'fee', NULL, 'Transfer fee', me); END IF;
      res := jsonb_build_object('amount', v_amt, 'fee', v_fee, 'to', aquaterra_name(v_to));

    ELSIF act = 'claim' THEN
      SELECT COALESCE(sum(aquaterra_pending(price_paid, income_from)), 0) INTO v_total
      FROM (SELECT * FROM aquaterra_plot_owners WHERE owner = me FOR UPDATE) o;
      IF v_total < 1 THEN RAISE EXCEPTION 'nothing_to_claim'; END IF;
      -- Only the whole TIDE paid is taken off the clock: the fraction of a plot keeps growing (it used to be lost
      -- on every claim, so claiming often paid less). Time over the cap is not kept.
      UPDATE aquaterra_plot_owners SET income_from = CASE
          WHEN price_paid * aquaterra_param('income_bp_per_day') <= 0 THEN now()
          ELSE least(now(), greatest(income_from, now() - make_interval(days => aquaterra_param('income_cap_days')::int))
            + make_interval(secs => (aquaterra_pending(price_paid, income_from) * 10000.0 * 86400 / (price_paid * aquaterra_param('income_bp_per_day')))::double precision)) END
        WHERE owner = me;
      PERFORM aquaterra_move('treasury', me, v_total, 'income', NULL, 'Land income', NULL);
      res := jsonb_build_object('amount', v_total);

    ELSIF act IN ('admin', 'admin_grant', 'admin_param', 'admin_sync') THEN
      IF my_role NOT IN ('founder', 'admin') THEN RAISE EXCEPTION 'forbidden'; END IF;
      IF act <> 'admin' AND my_role <> 'founder' THEN RAISE EXCEPTION 'forbidden'; END IF;

      IF act = 'admin_grant' THEN
        v_amt := (req->>'amount')::bigint;
        IF v_amt IS NULL OR v_amt < 1 OR v_amt > aquaterra_param('max_grant') THEN RAISE EXCEPTION 'amount'; END IF;
        SELECT count(*), min(email) INTO v_n, v_to FROM aquaterra_players
        WHERE email = lower(btrim(req->>'to')) OR lower(display_name) = lower(btrim(req->>'to'));
        IF v_n = 0 THEN RAISE EXCEPTION 'no_citizen'; END IF;
        IF v_n > 1 THEN RAISE EXCEPTION 'ambiguous'; END IF;
        INSERT INTO aquaterra_wallets (account) VALUES (v_to) ON CONFLICT DO NOTHING;
        PERFORM aquaterra_move('treasury', v_to, v_amt, 'grant', NULL, COALESCE(NULLIF(left(req->>'memo', 80), ''), 'Founder grant'), me);
      ELSIF act = 'admin_param' THEN
        IF req->>'key' NOT IN ('welcome_grant', 'income_bp_per_day', 'income_cap_days', 'transfer_fee_bp', 'max_plots_per_citizen', 'max_grant') THEN
          RAISE EXCEPTION 'param';
        END IF;
        v_amt := (req->>'value')::bigint;
        IF v_amt IS NULL OR v_amt < 0 OR v_amt > 100000000 THEN RAISE EXCEPTION 'amount'; END IF;
        UPDATE aquaterra_economy_params SET value = v_amt WHERE key = req->>'key';
      ELSIF act = 'admin_sync' THEN
        WITH src AS (
          SELECT (e->>0)::int AS id, e->>1 AS address, e->>2 AS district, (e->>3)::int AS tiles, (e->>4)::bigint AS price
          FROM jsonb_array_elements(req->'plots') e
          WHERE (e->>0)::int >= 0 AND (e->>4)::bigint > 0
        ), ins AS (
          INSERT INTO aquaterra_plots (id, address, district, tiles, price) SELECT id, address, district, tiles, price FROM src
          ON CONFLICT (id) DO UPDATE SET price = EXCLUDED.price, synced_at = now()
          WHERE aquaterra_plots.price <> EXCLUDED.price AND NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o WHERE o.plot_id = aquaterra_plots.id)
          RETURNING (xmax = 0) AS inserted
        )
        SELECT jsonb_build_object('added', count(*) FILTER (WHERE inserted), 'repriced', count(*) FILTER (WHERE NOT inserted)) INTO res FROM ins;
      END IF;

      res := res || jsonb_build_object(
        'treasury', (SELECT balance FROM aquaterra_wallets WHERE account = 'treasury'),
        'stateTreasury', (SELECT COALESCE(sum(balance), 0) FROM aquaterra_wallets WHERE account LIKE 'state:%'),
        'supply', (SELECT sum(balance) FROM aquaterra_wallets),
        'genesis', aquaterra_param('genesis_supply'),
        'wallets', (SELECT count(*) FROM aquaterra_wallets WHERE account <> 'treasury' AND account NOT LIKE 'state:%'),
        'catalog', (SELECT count(*) FROM aquaterra_plots),
        'plotsSold', (SELECT count(*) FROM aquaterra_plot_owners),
        'landSales', (SELECT COALESCE(sum(price_paid), 0) FROM aquaterra_plot_owners),
        'params', (SELECT jsonb_object_agg(key, value) FROM aquaterra_economy_params),
        'holders', COALESCE((SELECT jsonb_agg(jsonb_build_object('email', w.account, 'name', aquaterra_name(w.account), 'balance', w.balance,
                     'plots', (SELECT count(*) FROM aquaterra_plot_owners o WHERE o.owner = w.account)) ORDER BY w.balance DESC)
                   FROM (SELECT * FROM aquaterra_wallets WHERE account <> 'treasury' AND account NOT LIKE 'state:%' ORDER BY balance DESC LIMIT 200) w), '[]'::jsonb),
        'ledger', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'at', l.at, 'kind', l.kind, 'from', aquaterra_name(l.from_account),
                     'to', aquaterra_name(l.to_account), 'amount', l.amount, 'plotId', l.plot_id, 'memo', l.memo) ORDER BY l.id DESC)
                   FROM (SELECT * FROM aquaterra_ledger ORDER BY id DESC LIMIT 50) l), '[]'::jsonb));
    ELSE
      RAISE EXCEPTION 'action';
    END IF;
  EXCEPTION
    WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM,
        'status', CASE SQLERRM WHEN 'forbidden' THEN 403 WHEN 'taken' THEN 409 WHEN 'treasury_empty' THEN 503 ELSE 400 END);
    WHEN invalid_text_representation OR numeric_value_out_of_range THEN
      RETURN jsonb_build_object('ok', false, 'error', 'amount', 'status', 400);
  END;

  RETURN jsonb_build_object('ok', true, 'status', 200) || res;
END $fn$;

INSERT INTO aquaterra_wallets (account, welcomed_at) VALUES ('state:treasury', now()), ('market:escrow', now()), ('bridge:cronos', now()) ON CONFLICT DO NOTHING;

-- Same signatures as server/limits/limits.sql, which replaces them: without that file the law itself is the limit.
CREATE OR REPLACE FUNCTION aquaterra_limit_for(who text, key text, normal bigint) RETURNS bigint LANGUAGE sql STABLE AS $fn$ SELECT normal $fn$;
CREATE OR REPLACE FUNCTION aquaterra_limit_for(who text, key text, normal numeric) RETURNS numeric LANGUAGE sql STABLE AS $fn$ SELECT normal $fn$;
