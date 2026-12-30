-- AquaTerra gifts for friends and creators (approved by Alexander, 2026-12-29). One-off migration, safe to run again.
-- Run after funnel.sql, retention.sql, spend.sql and resale.sql; after a new run of funnel.sql, msstore.sql or resale.sql
-- run this file again (they put back the older aquaterra_referral / aquaterra_locked).
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  1 Gift Tide (ledger kind gift) is spent in the world only: it cannot be sent to a resident, sold on the Tide market
--    or withdrawn. It counts as spent last, so buying land with welcome coins does not free it. Older referral rewards
--    (kind referral) stay as they were.
--  2 Friends: the newcomer gets ref_invitee_tide at once and ref_bonus_tide after playing on ref_bonus_days days; the
--    inviter gets ref_active_tide when the newcomer played on ref_active_days days and owns a plot, and
--    ref_referrer_tide ref_pay_days days after the first purchase. Days count in the first ref_window_days days.
--  3 At most ref_active_month activity rewards in 30 days. While fewer than ref_return_pct percent of the invited
--    (from ref_return_min on, older than 2 days) came back on a second day, activity rewards wait.
--  4 Creators (aquaterra_ref_partners): their viewers get partner_invitee_tide at once instead, up to
--    partner_max_invites viewers. No activity rewards; the purchase reward is the same.
--  5 aquaterra_partner_gift(handle, step) pays a creator once per step: trial, video, views. Run by hand only, after
--    the video and its disclosure were seen.
-- Waiting rewards are settled when a resident becomes active on a new day and when an inviter opens the invite card.

INSERT INTO aquaterra_exchange_params (key, value, note) VALUES
  ('ref_bonus_tide', 250, 'Referral: more Tide for the newcomer who keeps playing'),
  ('ref_bonus_days', 3, 'Referral: days played for that bonus'),
  ('ref_active_tide', 250, 'Referral: Tide for the inviter of a resident who plays'),
  ('ref_active_days', 5, 'Referral: days played for that reward (and a plot of their own)'),
  ('ref_window_days', 14, 'Referral: the days played count in this many first days'),
  ('ref_active_month', 10, 'Referral: activity rewards per inviter in 30 days'),
  ('ref_pay_days', 3, 'Referral: days between the first purchase and the reward'),
  ('ref_return_min', 4, 'Referral: invited residents before the return check starts'),
  ('ref_return_pct', 50, 'Referral: percent of the invited who must come back on a second day'),
  ('partner_invitee_tide', 500, 'Creators: Tide for a viewer at sign-up'),
  ('partner_max_invites', 200, 'Creators: viewers with a gift per creator'),
  ('partner_trial_tide', 2500, 'Creators: Tide to try the game'),
  ('partner_video_tide', 5000, 'Creators: Tide after a published video'),
  ('partner_views_tide', 10000, 'Creators: Tide after 10,000 views in 30 days')
ON CONFLICT (key) DO NOTHING;

ALTER TABLE aquaterra_referrals ADD COLUMN IF NOT EXISTS partner boolean NOT NULL DEFAULT false;
ALTER TABLE aquaterra_referrals ADD COLUMN IF NOT EXISTS bonus_at timestamptz;     -- newcomer bonus paid
ALTER TABLE aquaterra_referrals ADD COLUMN IF NOT EXISTS active_at timestamptz;    -- activity reward paid
ALTER TABLE aquaterra_referrals ADD COLUMN IF NOT EXISTS purchase_at timestamptz;  -- first purchase, reward waits
CREATE INDEX IF NOT EXISTS aquaterra_referrals_due ON aquaterra_referrals (purchase_at) WHERE purchase_at IS NOT NULL AND rewarded_at IS NULL;
CREATE INDEX IF NOT EXISTS aquaterra_ledger_gift ON aquaterra_ledger (to_account, id) WHERE kind = 'gift';

CREATE TABLE IF NOT EXISTS aquaterra_ref_partners (
  email text PRIMARY KEY REFERENCES aquaterra_players(email) ON DELETE CASCADE,
  channel text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS aquaterra_partner_gifts (
  email text NOT NULL REFERENCES aquaterra_ref_partners(email) ON DELETE CASCADE,
  step text NOT NULL CHECK (step IN ('trial', 'video', 'views')),
  tide bigint NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (email, step)
);

-- ------------------------------------------------------------------ gift Tide stays in the world

-- Gift Tide still in the wallet = balance - the rest. The rest pays first: it follows every movement except gifts and
-- never goes below zero.
CREATE OR REPLACE FUNCTION aquaterra_gift_locked(acct text) RETURNS bigint LANGUAGE sql STABLE AS $fn$
  WITH f AS (SELECT min(id) AS id FROM aquaterra_ledger WHERE to_account = acct AND kind = 'gift'),
  w AS (SELECT balance FROM aquaterra_wallets WHERE account = acct),
  m AS (SELECT l.id, CASE WHEN l.to_account = acct THEN l.amount ELSE -l.amount END AS d,
               l.to_account = acct AND l.kind = 'gift' AS g
        FROM aquaterra_ledger l, f WHERE f.id IS NOT NULL AND l.id >= f.id AND (l.to_account = acct OR l.from_account = acct)),
  r AS (SELECT id, (SELECT balance FROM w) - (SELECT sum(d) FROM m)
                   + sum(CASE WHEN g THEN 0 ELSE d END) OVER (ORDER BY id) AS s FROM m)
  SELECT CASE WHEN (SELECT id FROM f) IS NULL THEN 0 ELSE greatest(0, (SELECT balance FROM w)
    - ((SELECT s FROM r ORDER BY id DESC LIMIT 1) - least(0, (SELECT min(s) FROM r)))) END::bigint
$fn$;

DO $do$
DECLARE d text; n int;
BEGIN
  d := pg_get_functiondef('aquaterra_locked(text)'::regprocedure);
  IF position('aquaterra_gift_locked' IN d) > 0 THEN RETURN; END IF;
  n := (length(d) - length(replace(d, '(acct))::bigint', ''))) / length('(acct))::bigint');
  IF n <> 1 THEN RAISE EXCEPTION 'gifts: aquaterra_locked changed, found % times', n; END IF;
  EXECUTE replace(d, '(acct))::bigint', '(acct) + aquaterra_gift_locked(acct))::bigint');
END $do$;

CREATE OR REPLACE FUNCTION aquaterra_gift(dst text, amt bigint, note text, tag text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE v_lid bigint;
BEGIN
  INSERT INTO aquaterra_wallets (account) VALUES (dst) ON CONFLICT DO NOTHING;
  v_lid := aquaterra_move('treasury', dst, amt, 'gift', NULL, note, 'gift');
  UPDATE aquaterra_ledger SET ref = tag WHERE id = v_lid;
  RETURN v_lid;
END $fn$;

-- ------------------------------------------------------------------ rewards that wait

CREATE OR REPLACE FUNCTION aquaterra_ref_days(who text) RETURNS int LANGUAGE sql STABLE AS $fn$
  SELECT count(*)::int FROM aquaterra_active_days a JOIN aquaterra_players p ON p.email = a.email
  WHERE a.email = who AND a.day >= (p.created_at AT TIME ZONE 'UTC')::date
    AND a.day < (p.created_at AT TIME ZONE 'UTC')::date + aquaterra_xp('ref_window_days')::int
$fn$;

-- Too few of the invited came back: activity rewards of this inviter wait.
CREATE OR REPLACE FUNCTION aquaterra_ref_on_hold(who text) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT count(*) >= aquaterra_xp('ref_return_min')
     AND count(*) FILTER (WHERE aquaterra_ref_days(invitee) >= 2) * 100 < count(*) * aquaterra_xp('ref_return_pct')
  FROM aquaterra_referrals WHERE referrer = who AND NOT partner AND created_at < now() - interval '2 days'
$fn$;

-- What a newcomer earned by playing, for both sides.
CREATE OR REPLACE FUNCTION aquaterra_ref_settle(who text) RETURNS void LANGUAGE plpgsql AS $fn$
DECLARE r aquaterra_referrals%ROWTYPE; v_days int;
BEGIN
  SELECT * INTO r FROM aquaterra_referrals WHERE invitee = who AND NOT partner AND (bonus_at IS NULL OR active_at IS NULL)
    FOR UPDATE SKIP LOCKED;
  IF r.invitee IS NULL OR aquaterra_xp('ref_enabled') <> 1 THEN RETURN; END IF;
  v_days := aquaterra_ref_days(who);
  IF r.bonus_at IS NULL AND v_days >= aquaterra_xp('ref_bonus_days') THEN
    PERFORM aquaterra_gift(who, aquaterra_xp('ref_bonus_tide'), 'Gift for your first days in the world', 'referral:bonus:' || who);
    UPDATE aquaterra_referrals SET bonus_at = now() WHERE invitee = who;
  END IF;
  IF r.active_at IS NULL AND v_days >= aquaterra_xp('ref_active_days')
     AND EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE owner = who) THEN
    -- one inviter at a time, so the monthly limit holds
    PERFORM pg_advisory_xact_lock(hashtext('aquaterra_ref:' || r.referrer));
    IF NOT aquaterra_ref_on_hold(r.referrer)
       AND (SELECT count(*) FROM aquaterra_referrals WHERE referrer = r.referrer AND active_at > now() - interval '30 days')
           < aquaterra_xp('ref_active_month') THEN
      PERFORM aquaterra_gift(r.referrer, aquaterra_xp('ref_active_tide'), 'Neighbour reward: ' || aquaterra_name(who) || ' plays',
                             'referral:active:' || who);
      UPDATE aquaterra_referrals SET active_at = now() WHERE invitee = who;
    END IF;
  END IF;
END $fn$;

-- Purchase rewards whose waiting time is over. The payment must still stand.
CREATE OR REPLACE FUNCTION aquaterra_ref_settle_due() RETURNS int LANGUAGE plpgsql AS $fn$
DECLARE r aquaterra_referrals%ROWTYPE; n int := 0;
BEGIN
  FOR r IN SELECT * FROM aquaterra_referrals x WHERE x.purchase_at <= now() - make_interval(days => aquaterra_xp('ref_pay_days')::int)
             AND x.rewarded_at IS NULL
             AND (EXISTS (SELECT 1 FROM aquaterra_tide_orders o WHERE o.account = x.invitee AND o.status = 'credited')
               OR EXISTS (SELECT 1 FROM aquaterra_store_purchases s WHERE s.account = x.invitee AND s.status <> 'rejected'))
           ORDER BY x.purchase_at LIMIT 20 FOR UPDATE SKIP LOCKED LOOP
    PERFORM aquaterra_gift(r.referrer, aquaterra_xp('ref_referrer_tide'), 'Neighbour reward: ' || aquaterra_name(r.invitee) || ' settled in',
                           'referral:' || r.invitee);
    UPDATE aquaterra_referrals SET rewarded_at = now() WHERE invitee = r.invitee;
    n := n + 1;
  END LOOP;
  RETURN n;
END $fn$;

-- A new active day of anyone settles their own invite and whatever is due. It never stops a sign-in or a payment.
CREATE OR REPLACE FUNCTION aquaterra_ref_on_active() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN PERFORM aquaterra_ref_settle(NEW.email); EXCEPTION WHEN OTHERS THEN RAISE WARNING 'referral waits: %', SQLERRM; END;
  BEGIN PERFORM aquaterra_ref_settle_due(); EXCEPTION WHEN OTHERS THEN RAISE WARNING 'referral waits: %', SQLERRM; END;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS aquaterra_ref_active ON aquaterra_active_days;
CREATE TRIGGER aquaterra_ref_active AFTER INSERT ON aquaterra_active_days FOR EACH ROW EXECUTE FUNCTION aquaterra_ref_on_active();

-- The trigger of funnel.sql now only notes the first real purchase; aquaterra_ref_settle_due pays.
CREATE OR REPLACE FUNCTION aquaterra_referral_on_ledger() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    UPDATE aquaterra_referrals SET purchase_at = now() WHERE invitee = NEW.to_account AND rewarded_at IS NULL AND purchase_at IS NULL;
  EXCEPTION WHEN OTHERS THEN
    NULL; -- a reward must never stop a payment
  END;
  RETURN NEW;
END $fn$;

-- ------------------------------------------------------------------ API (ref_claim, ref_info), called by n8n [68]

CREATE OR REPLACE FUNCTION aquaterra_referral(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  me text := aquaterra_session_email(req->>'session');
  p aquaterra_players%ROWTYPE; v_ref text; r aquaterra_referrals%ROWTYPE; v_partner boolean; v_tide bigint; v_max bigint;
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF req->>'action' = 'ref_info' THEN
    BEGIN PERFORM aquaterra_ref_settle_due(); EXCEPTION WHEN OTHERS THEN NULL; END;
    SELECT * INTO r FROM aquaterra_referrals WHERE invitee = me;
    v_partner := EXISTS (SELECT 1 FROM aquaterra_ref_partners WHERE email = me);
    RETURN jsonb_build_object('ok', true, 'status', 200,
      'enabled', aquaterra_xp('ref_enabled') = 1,
      'handle', (SELECT handle FROM aquaterra_players WHERE email = me),
      'inviteeTide', aquaterra_xp(CASE WHEN v_partner THEN 'partner_invitee_tide' ELSE 'ref_invitee_tide' END),
      'referrerTide', aquaterra_xp('ref_referrer_tide'),
      'partner', v_partner,
      'bonusTide', CASE WHEN v_partner THEN 0 ELSE aquaterra_xp('ref_bonus_tide') END, 'bonusDays', aquaterra_xp('ref_bonus_days'),
      'activeTide', CASE WHEN v_partner THEN 0 ELSE aquaterra_xp('ref_active_tide') END, 'activeDays', aquaterra_xp('ref_active_days'),
      'payDays', aquaterra_xp('ref_pay_days'),
      'invited', (SELECT count(*) FROM aquaterra_referrals WHERE referrer = me),
      'rewarded', (SELECT count(*) FROM aquaterra_referrals WHERE referrer = me AND rewarded_at IS NOT NULL),
      'earned', COALESCE((SELECT sum(amount) FROM aquaterra_ledger WHERE to_account = me
                          AND (kind = 'referral' OR (kind = 'gift' AND ref LIKE 'referral:%'))), 0),
      'max', aquaterra_xp(CASE WHEN v_partner THEN 'partner_max_invites' ELSE 'ref_max' END),
      'invitedBy', CASE WHEN r.referrer IS NOT NULL THEN aquaterra_name(r.referrer) END);
  ELSIF req->>'action' = 'ref_claim' THEN
    IF aquaterra_xp('ref_enabled') <> 1 THEN RETURN jsonb_build_object('ok', false, 'error', 'disabled', 'status', 400); END IF;
    v_ref := lower(btrim(coalesce(req->>'ref', ''), ' @'));
    SELECT * INTO p FROM aquaterra_players WHERE handle = v_ref;
    IF p.email IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'not_found', 'status', 404); END IF;
    IF p.email = me THEN RETURN jsonb_build_object('ok', false, 'error', 'self', 'status', 400); END IF;
    -- one claim per inviter at a time, so the limit holds
    PERFORM pg_advisory_xact_lock(hashtext('aquaterra_ref:' || p.email));
    IF EXISTS (SELECT 1 FROM aquaterra_referrals WHERE invitee = me) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'already', 'status', 400);
    END IF;
    IF (SELECT created_at FROM aquaterra_players WHERE email = me) < now() - make_interval(days => aquaterra_xp('ref_claim_days')::int)
       OR EXISTS (SELECT 1 FROM aquaterra_referrals WHERE invitee = p.email AND referrer = me) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'too_late', 'status', 400);
    END IF;
    v_partner := EXISTS (SELECT 1 FROM aquaterra_ref_partners WHERE email = p.email);
    v_tide := aquaterra_xp(CASE WHEN v_partner THEN 'partner_invitee_tide' ELSE 'ref_invitee_tide' END);
    v_max := aquaterra_xp(CASE WHEN v_partner THEN 'partner_max_invites' ELSE 'ref_max' END);
    IF (SELECT count(*) FROM aquaterra_referrals WHERE referrer = p.email AND partner = v_partner) >= v_max THEN
      RETURN jsonb_build_object('ok', false, 'error', 'full', 'status', 400);
    END IF;
    BEGIN
      INSERT INTO aquaterra_referrals (invitee, referrer, partner) VALUES (me, p.email, v_partner);
      PERFORM aquaterra_gift(me, v_tide, 'Welcome gift: invited by ' || aquaterra_name(p.email), 'referral:welcome:' || me);
    EXCEPTION WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 503);
    END;
    RETURN jsonb_build_object('ok', true, 'status', 200, 'tide', v_tide, 'invitedBy', aquaterra_name(p.email));
  END IF;
  RETURN jsonb_build_object('ok', false, 'error', 'action', 'status', 400);
END $fn$;

-- ------------------------------------------------------------------ creators, by hand only

CREATE OR REPLACE FUNCTION aquaterra_partner_add(v_handle text, v_channel text) RETURNS boolean LANGUAGE plpgsql AS $fn$
DECLARE v text;
BEGIN
  SELECT email INTO v FROM aquaterra_players WHERE handle = lower(btrim(v_handle, ' @'));
  IF v IS NULL THEN RAISE EXCEPTION 'not_found'; END IF;
  INSERT INTO aquaterra_ref_partners (email, channel) VALUES (v, v_channel) ON CONFLICT (email) DO NOTHING;
  RETURN FOUND;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_partner_gift(v_handle text, v_step text) RETURNS bigint LANGUAGE plpgsql AS $fn$
DECLARE v text; v_tide bigint;
BEGIN
  SELECT pa.email INTO v FROM aquaterra_ref_partners pa JOIN aquaterra_players p ON p.email = pa.email
  WHERE p.handle = lower(btrim(v_handle, ' @'));
  IF v IS NULL THEN RAISE EXCEPTION 'not_a_partner'; END IF;
  IF v_step IS NULL OR v_step NOT IN ('trial', 'video', 'views') THEN RAISE EXCEPTION 'step'; END IF;
  v_tide := aquaterra_xp('partner_' || v_step || '_tide');
  INSERT INTO aquaterra_partner_gifts (email, step, tide) VALUES (v, v_step, v_tide);  -- once per step
  PERFORM aquaterra_gift(v, v_tide, 'Creator gift from AquaTerra', 'partner:' || v_step || ':' || v);
  RETURN v_tide;
END $fn$;
