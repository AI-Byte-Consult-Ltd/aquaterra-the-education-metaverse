-- AquaTerra 1.8.2: a guest fee for the owner of the land. One-off migration (never per request). Safe to run again.
-- Run after travel.sql, boats.sql, rewards.sql and arcade (aquaterra_arc_free).
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Visiting is free, unless the owner of the plot set a guest fee. Who ends a trip there pays it once (the travel tax
--    comes out of it).
--    The same guest pays the same plot at most once in 24 hours, however often they come back.
--  * Free: my own plots, land of the state, and guests without enough free TIDE. Welcome TIDE is never taken, so a
--    newcomer walks everywhere, and nobody can turn the welcome gift of a second account into their own TIDE.
--  * The owner sets the fee of each plot, 0 to visit_fee_max TIDE; until then it is visit_fee, 0. A new owner starts anew.
--    For 15 minutes after a raise guests still pay the old fee, so nobody pays more than the map showed them.
--  * visit_fee_max = 0 switches all guest fees off.
--  * A trip never fails because of the fee.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('visit_fee', 0, 0, 100, 'Guest fee: TIDE on plots whose owner set no fee, once a day'),
  ('visit_fee_max', 20, 0, 100, 'Guest fee: the most TIDE an owner can ask on a plot')
ON CONFLICT (key) DO NOTHING;
-- the first day of 1.8.2 it was 5 on every plot; the old label tells that day, so a later vote on the value stays
UPDATE aquaterra_gov_params SET value = 0, label = 'Guest fee: TIDE on plots whose owner set no fee, once a day'
WHERE key = 'visit_fee' AND label = 'Guest fee: TIDE a guest pays the owner when a trip ends on their plot, once a day';

CREATE TABLE IF NOT EXISTS aquaterra_plot_visits (
  guest text NOT NULL,
  plot_id int NOT NULL,
  paid_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (guest, plot_id)
);

CREATE OR REPLACE FUNCTION aquaterra_visit_fee() RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_gov_params WHERE key = 'visit_fee'), 0)::bigint $fn$;

-- The fee an owner chose. It counts only while that owner has the plot. before_fee: what guests paid until set_at.
CREATE TABLE IF NOT EXISTS aquaterra_plot_guest_fees (
  plot_id int PRIMARY KEY,
  owner text NOT NULL,
  fee int NOT NULL CHECK (fee >= 0),
  before_fee int NOT NULL,
  set_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION aquaterra_visit_fee_max() RETURNS bigint LANGUAGE sql STABLE AS
$fn$ SELECT COALESCE((SELECT value FROM aquaterra_gov_params WHERE key = 'visit_fee_max'), 20)::bigint $fn$;

-- The fee of one plot as it is charged now.
CREATE OR REPLACE FUNCTION aquaterra_visit_fee_of(pid int) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  SELECT least(aquaterra_visit_fee_max(), COALESCE((
    SELECT least(g.fee, CASE WHEN g.set_at > now() - interval '15 minutes' THEN g.before_fee END)
    FROM aquaterra_plot_guest_fees g JOIN aquaterra_plot_owners o ON o.plot_id = g.plot_id AND o.owner = g.owner WHERE g.plot_id = pid), aquaterra_visit_fee()))::bigint
$fn$;

-- What a guest sees before the trip: the fee, and the plots already paid for today.
CREATE OR REPLACE FUNCTION aquaterra_visit_rules(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('fee', least(aquaterra_visit_fee(), aquaterra_visit_fee_max()), 'free', CASE WHEN me IS NOT NULL THEN aquaterra_arc_free(me) END,
    'max', aquaterra_visit_fee_max(),
    'own', COALESCE((SELECT jsonb_object_agg(g.plot_id, least(g.fee, aquaterra_visit_fee_max())) FROM aquaterra_plot_guest_fees g
      JOIN aquaterra_plot_owners o ON o.plot_id = g.plot_id AND o.owner = g.owner), '{}'::jsonb),
    'paid', COALESCE((SELECT jsonb_agg(plot_id ORDER BY plot_id) FROM aquaterra_plot_visits WHERE guest = me AND paid_at > now() - interval '24 hours'), '[]'::jsonb))
$fn$;

-- Pays the owner of the plot where a trip ended. Returns the fee paid, 0 when nothing is due.
CREATE OR REPLACE FUNCTION aquaterra_visit_pay(me text, pid int) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE f bigint := aquaterra_visit_fee_of(pid); tx bigint; v_owner text; addr text; lid bigint;
BEGIN
  IF pid IS NULL OR f <= 0 THEN RETURN 0; END IF;
  SELECT o.owner, p.address INTO v_owner, addr FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id WHERE o.plot_id = pid;
  IF v_owner IS NULL OR v_owner = me OR position('@' IN v_owner) = 0 OR v_owner LIKE '%@deleted.invalid' THEN RETURN 0; END IF;
  IF aquaterra_arc_free(me) < f THEN RETURN 0; END IF;
  INSERT INTO aquaterra_plot_visits (guest, plot_id) VALUES (me, pid)
  ON CONFLICT (guest, plot_id) DO UPDATE SET paid_at = now() WHERE aquaterra_plot_visits.paid_at <= now() - interval '24 hours';
  IF NOT FOUND THEN RETURN 0; END IF;
  -- rounded, so that a fee of a few TIDE goes to the owner and not to the tax
  tx := round(f * aquaterra_travel_tax_pct() / 100)::bigint;
  IF f - tx > 0 THEN
    lid := aquaterra_move(me, v_owner, f - tx, 'fare', pid, left('Guest fee, ' || addr, 120), me);
    UPDATE aquaterra_ledger SET ref = 'travel:visit' WHERE id = lid;
  END IF;
  IF tx > 0 THEN
    lid := aquaterra_move(me, 'state:treasury', tx, 'tax', pid, 'Travel tax', me);
    UPDATE aquaterra_ledger SET ref = 'tax:travel' WHERE id = lid;
  END IF;
  RETURN f;
END $fn$;

-- guestfee {plotId, units}: the owner sets the fee of a plot.
CREATE OR REPLACE FUNCTION aquaterra_guestfee(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; pid int; f int; was int;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
  WHERE s.token_hash = encode(sha256(convert_to(coalesce(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF coalesce(req->>'plotId', '') !~ '^[0-9]{1,9}\Z' THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404); END IF;
  IF coalesce(req->>'units', '') !~ '^[0-9]{1,4}\Z' OR (req->>'units')::int > aquaterra_visit_fee_max() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'price', 'status', 400);
  END IF;
  pid := (req->>'plotId')::int; f := (req->>'units')::int;
  PERFORM 1 FROM aquaterra_plot_owners WHERE plot_id = pid AND owner = me FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('ok', false, 'error', 'not_owner', 'status', 400); END IF;
  -- the fee charged at this moment, so that raising in small steps does not shorten the 15 minutes
  was := aquaterra_visit_fee_of(pid);
  INSERT INTO aquaterra_plot_guest_fees (plot_id, owner, fee, before_fee) VALUES (pid, me, f, was)
  ON CONFLICT (plot_id) DO UPDATE SET owner = me, fee = f, before_fee = was, set_at = now();
  RETURN jsonb_build_object('ok', true, 'plotId', pid, 'fee', f);
END $fn$;

DO $do$
DECLARE def text := pg_get_functiondef('aquaterra_travel(jsonb)'::regprocedure); r record;
BEGIN
  IF position('aquaterra_visit_pay' IN def) > 0 THEN RETURN; END IF;
  FOR r IN SELECT * FROM (VALUES
    ('res := jsonb_build_object(''me'', aquaterra_travel_location_json(loc), ''legs'', out_legs,',
     -- paid in its own statement, so that the balance in the answer is the one after the fee
     'res := to_jsonb(aquaterra_visit_pay(me, new_plot)); res := jsonb_build_object(''visitFee'', res, ''me'', aquaterra_travel_location_json(loc), ''legs'', out_legs,'),
    ('''taxPct'', aquaterra_travel_tax_pct(),' || chr(10) || '        ''hubs''', '''taxPct'', aquaterra_travel_tax_pct(), ''visit'', aquaterra_visit_rules(me),' || chr(10) || '        ''hubs''')
  ) x(a, b) LOOP
    IF (length(def) - length(replace(def, r.a, ''))) / length(r.a) <> 1 THEN RAISE EXCEPTION 'visits: hook not found once: %', left(r.a, 60); END IF;
    def := replace(def, r.a, r.b);
  END LOOP;
  EXECUTE def;
END $do$;

-- The farm webhook passes the action on.
DO $do$
DECLARE def text; a text := '  IF act NOT IN (''market'', ''book'', ''fields'') AND me IS NULL THEN';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  def := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_guestfee(req)' IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'visits: farm hook not found once'; END IF;
  EXECUTE replace(def, a, '  -- Guest fee of a plot: server/travel/visits.sql, same webhook.' || chr(10)
    || '  IF act = ''guestfee'' THEN RETURN aquaterra_guestfee(req); END IF;' || chr(10) || a);
END $do$;
