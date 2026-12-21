-- First steps with NICS: the first five minutes of a new resident, a small Reserve reward for each step.
-- Steps: district (chose a home district) -> plot (owns land) -> field (planted a crop) -> house (started a building of their own)
-- -> income (first income reached the wallet) -> boat (owns a boat). Every condition is checked here,
-- on the server, from the real tables; each step pays once (primary key + ledger ref). Rerun-safe.
-- Same webhook as farms: n8n "[73 PUBLIC] AquaTerra Farm" -> aquaterra_farm(req) -> aquaterra_onboard(req).

CREATE TABLE IF NOT EXISTS aquaterra_onboard_steps (
  step text PRIMARY KEY,
  ord int NOT NULL,
  amount bigint NOT NULL CHECK (amount >= 0 AND amount <= 1000)
);
INSERT INTO aquaterra_onboard_steps (step, ord, amount) VALUES
  ('district', 1, 50), ('plot', 2, 100), ('field', 3, 200), ('house', 4, 150), ('income', 5, 50), ('boat', 6, 200)
-- 1.6.0 put the first field between the plot and the house: a cottage costs 440 Tide with its permit, and a
-- newcomer has almost no free Tide (the welcome Tide buys land only)
ON CONFLICT (step) DO UPDATE SET ord = EXCLUDED.ord;

CREATE TABLE IF NOT EXISTS aquaterra_onboard (
  email text NOT NULL,
  step text NOT NULL REFERENCES aquaterra_onboard_steps (step),
  amount bigint NOT NULL DEFAULT 0,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, step)
);

CREATE OR REPLACE FUNCTION aquaterra_onboard_done(me text, s text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT CASE s
    WHEN 'district' THEN EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me)
    WHEN 'plot' THEN EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE owner = me)
    WHEN 'field' THEN EXISTS (SELECT 1 FROM aquaterra_farm_log WHERE email = me AND kind = 'plant')
    WHEN 'house' THEN EXISTS (SELECT 1 FROM aquaterra_buildings b JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id
                              WHERE o.owner = me AND b.built_by = me AND b.kind <> 'empty')
    WHEN 'income' THEN EXISTS (SELECT 1 FROM aquaterra_ledger WHERE to_account = me
                               AND kind IN ('income', 'building_income', 'apartment_income'))
    WHEN 'boat' THEN EXISTS (SELECT 1 FROM aquaterra_sea_boats WHERE email = me)
    ELSE false END
$fn$;

-- action 'firststeps': pays every step that is done and not yet paid, returns the list.
-- {ok, steps:[{step, amount, done, paid}], paidNow:[{step, amount}], total, finished}
CREATE OR REPLACE FUNCTION aquaterra_onboard(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text; st record; ins boolean; amt bigint; now_paid jsonb := '[]'::jsonb; steps jsonb := '[]'::jsonb; n_done int := 0;
BEGIN
  SELECT s.email INTO me FROM aquaterra_sessions s
   WHERE s.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session'); END IF;
  -- one resident at a time: two tabs cannot pay the same step twice
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_onboard:' || me));
  FOR st IN SELECT * FROM aquaterra_onboard_steps ORDER BY ord LOOP
    ins := false;
    IF NOT EXISTS (SELECT 1 FROM aquaterra_onboard WHERE email = me AND step = st.step) AND aquaterra_onboard_done(me, st.step) THEN
      amt := aquaterra_reward_pay(me, st.amount, 'first_steps', 'First steps with NICS: ' || st.step, 'onboard:' || me || ':' || st.step);
      -- an empty Reserve pays nothing now: the step stays open and pays on a later visit
      IF amt > 0 OR st.amount = 0 THEN
        INSERT INTO aquaterra_onboard (email, step, amount) VALUES (me, st.step, amt) ON CONFLICT DO NOTHING;
        now_paid := now_paid || jsonb_build_object('step', st.step, 'amount', amt);
      END IF;
    END IF;
    steps := steps || jsonb_build_object('step', st.step, 'amount', st.amount,
      'paid', EXISTS (SELECT 1 FROM aquaterra_onboard WHERE email = me AND step = st.step),
      'done', aquaterra_onboard_done(me, st.step));
    IF EXISTS (SELECT 1 FROM aquaterra_onboard WHERE email = me AND step = st.step) THEN n_done := n_done + 1; END IF;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'steps', steps, 'paidNow', now_paid,
    'total', (SELECT COALESCE(sum(amount), 0) FROM aquaterra_onboard_steps),
    'finished', n_done = (SELECT count(*) FROM aquaterra_onboard_steps));
END $fn$;

-- Route the action from the farm webhook (patched in place, rerun-safe).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_onboard(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'onboard route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- First steps with NICS: server/onboard/onboard.sql, same webhook.\n  IF act = ''firststeps'' THEN RETURN aquaterra_onboard(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;
