-- AquaTerra retention dashboard (1.5.0, approved by Alexander 2026-12-20). One-off migration, safe to run again.
-- Active days: a resident counts as active on a UTC day when they opened the world (the briefing counts the day
-- streak), signed in, or paid for anything themselves (ledger rows from their own wallet; automatic payouts
-- such as census income do not count). Recorded by triggers from now on;
-- the past is filled from the ledger, sessions, streaks and first steps (before 2026-12-21 it is approximate).
-- aquaterra_retention(req), action retention on the farm webhook, founder and admins only:
--   cohorts by sign-up day (D1 = active the next day, D7 = active on day 7), totals for 30 days,
--   and the path of the residents who joined in 30 days: where it breaks.
-- n8n quirks: no double-dollar quotes (use $fn$ / $do$), no apostrophes in comments.

CREATE TABLE IF NOT EXISTS aquaterra_active_days (
  email text NOT NULL,
  day date NOT NULL,
  PRIMARY KEY (email, day)
);

CREATE OR REPLACE FUNCTION aquaterra_active_mark(who text, d date) RETURNS void LANGUAGE sql AS $fn$
  INSERT INTO aquaterra_active_days (email, day)
  SELECT who, d WHERE who IS NOT NULL AND d IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_players WHERE email = who)
  ON CONFLICT DO NOTHING
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_active_tg() RETURNS trigger LANGUAGE plpgsql AS $fn$
BEGIN
  BEGIN
    IF TG_TABLE_NAME = 'aquaterra_streaks' THEN PERFORM aquaterra_active_mark(NEW.email, NEW.last_day);
    ELSIF TG_TABLE_NAME = 'aquaterra_sessions' THEN PERFORM aquaterra_active_mark(NEW.email, (now() AT TIME ZONE 'UTC')::date);
    ELSIF TG_TABLE_NAME = 'aquaterra_ledger' THEN PERFORM aquaterra_active_mark(NEW.actor, (NEW.at AT TIME ZONE 'UTC')::date);
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'active day skipped: %', SQLERRM;
  END;
  RETURN NULL;
END $fn$;

DROP TRIGGER IF EXISTS aquaterra_active_streaks ON aquaterra_streaks;
CREATE TRIGGER aquaterra_active_streaks AFTER INSERT OR UPDATE ON aquaterra_streaks FOR EACH ROW EXECUTE FUNCTION aquaterra_active_tg();
DROP TRIGGER IF EXISTS aquaterra_active_sessions ON aquaterra_sessions;
CREATE TRIGGER aquaterra_active_sessions AFTER INSERT ON aquaterra_sessions FOR EACH ROW EXECUTE FUNCTION aquaterra_active_tg();
DROP TRIGGER IF EXISTS aquaterra_active_ledger ON aquaterra_ledger;
CREATE TRIGGER aquaterra_active_ledger AFTER INSERT ON aquaterra_ledger FOR EACH ROW
  WHEN (NEW.actor IS NOT NULL AND NEW.actor LIKE '%@%' AND NEW.from_account = NEW.actor) EXECUTE FUNCTION aquaterra_active_tg();

-- the past (approximate)
INSERT INTO aquaterra_active_days (email, day)
SELECT DISTINCT x.email, x.day FROM (
  SELECT l.actor AS email, (l.at AT TIME ZONE 'UTC')::date AS day FROM aquaterra_ledger l WHERE l.actor LIKE '%@%' AND l.from_account = l.actor
  UNION SELECT s.email, ((s.expires_at - interval '180 days') AT TIME ZONE 'UTC')::date FROM aquaterra_sessions s
  UNION SELECT st.email, st.last_day FROM aquaterra_streaks st
  UNION SELECT p.email, (p.created_at AT TIME ZONE 'UTC')::date FROM aquaterra_players p
  UNION SELECT p.email, (p.last_login_at AT TIME ZONE 'UTC')::date FROM aquaterra_players p WHERE p.last_login_at IS NOT NULL
) x JOIN aquaterra_players p ON p.email = x.email
WHERE x.day IS NOT NULL
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION aquaterra_retention(req jsonb) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE me text; my_role text; today date := (now() AT TIME ZONE 'UTC')::date; res jsonb;
BEGIN
  SELECT p.email, p.role INTO me, my_role FROM aquaterra_sessions s JOIN aquaterra_players p ON p.email = s.email
   WHERE s.token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND s.expires_at > now();
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session'); END IF;
  IF COALESCE(my_role, '') NOT IN ('founder', 'admin') THEN RETURN jsonb_build_object('ok', false, 'error', 'forbidden'); END IF;

  WITH c AS (
    SELECT p.email, (p.created_at AT TIME ZONE 'UTC')::date AS d0 FROM aquaterra_players p
    WHERE p.created_at > now() - interval '30 days' AND COALESCE(p.role, 'citizen') NOT IN ('founder', 'admin')
  ), r AS (
    SELECT c.email, c.d0,
      EXISTS (SELECT 1 FROM aquaterra_active_days a WHERE a.email = c.email AND a.day = c.d0 + 1) AS d1,
      EXISTS (SELECT 1 FROM aquaterra_active_days a WHERE a.email = c.email AND a.day = c.d0 + 7) AS d7,
      EXISTS (SELECT 1 FROM aquaterra_active_days a WHERE a.email = c.email AND a.day BETWEEN c.d0 + 1 AND c.d0 + 7) AS w1
    FROM c
  ), path AS (
    SELECT
      count(*) AS joined,
      count(*) FILTER (WHERE p.display_name IS NOT NULL) AS named,
      count(*) FILTER (WHERE aquaterra_onboard_done(c.email, 'district')) AS district,
      count(*) FILTER (WHERE aquaterra_onboard_done(c.email, 'plot')) AS plot,
      count(*) FILTER (WHERE aquaterra_onboard_done(c.email, 'house')) AS house,
      count(*) FILTER (WHERE aquaterra_onboard_done(c.email, 'income')) AS income,
      count(*) FILTER (WHERE aquaterra_onboard_done(c.email, 'boat')) AS boat,
      count(*) FILTER (WHERE EXISTS (SELECT 1 FROM aquaterra_store_purchases sp WHERE sp.account = c.email AND sp.status = 'verified')
                          OR EXISTS (SELECT 1 FROM aquaterra_tide_orders o WHERE o.account = c.email AND o.status = 'credited')) AS paid
    FROM c JOIN aquaterra_players p ON p.email = c.email
  )
  SELECT jsonb_build_object('ok', true, 'today', today,
    'cohorts', COALESCE((SELECT jsonb_agg(jsonb_build_object('day', g.d0, 'joined', g.n,
        'd1', CASE WHEN g.d0 + 1 < today THEN g.n1 END, 'd7', CASE WHEN g.d0 + 7 < today THEN g.n7 END,
        'week', CASE WHEN g.d0 + 7 < today THEN g.nw END) ORDER BY g.d0 DESC)
      FROM (SELECT d0, count(*) AS n, count(*) FILTER (WHERE d1) AS n1, count(*) FILTER (WHERE d7) AS n7, count(*) FILTER (WHERE w1) AS nw
            FROM r GROUP BY d0) g), '[]'::jsonb),
    'totals', (SELECT jsonb_build_object(
        'joined', count(*),
        'd1Base', count(*) FILTER (WHERE d0 + 1 < today), 'd1', count(*) FILTER (WHERE d0 + 1 < today AND d1),
        'd7Base', count(*) FILTER (WHERE d0 + 7 < today), 'd7', count(*) FILTER (WHERE d0 + 7 < today AND d7),
        'week', count(*) FILTER (WHERE d0 + 7 < today AND w1)) FROM r),
    'active', jsonb_build_object(
        'today', (SELECT count(*) FROM aquaterra_active_days WHERE day = today),
        'week', (SELECT count(DISTINCT email) FROM aquaterra_active_days WHERE day > today - 7),
        'month', (SELECT count(DISTINCT email) FROM aquaterra_active_days WHERE day > today - 30)),
    'path', (SELECT to_jsonb(path) FROM path),
    'exactSince', '2026-12-21')
  INTO res;
  RETURN res;
END $fn$;

-- Route the action from the farm webhook (patched in place, rerun-safe).
DO $do$
DECLARE src text; anchor text := '-- Careers and ventures: server/career/career.sql, same webhook.';
BEGIN
  IF to_regprocedure('aquaterra_farm(jsonb)') IS NULL THEN RETURN; END IF;
  src := pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure);
  IF position('aquaterra_retention(req)' IN src) > 0 THEN RETURN; END IF;
  IF position(anchor IN src) = 0 THEN RAISE EXCEPTION 'retention route: anchor not found'; END IF;
  src := replace(src, anchor, E'-- Retention dashboard: server/retention/retention.sql, same webhook.\n  IF act = ''retention'' THEN RETURN aquaterra_retention(req); END IF;\n  ' || anchor);
  EXECUTE src;
END $do$;

SELECT (SELECT count(*) FROM aquaterra_active_days) AS active_rows,
  position('aquaterra_retention(req)' IN pg_get_functiondef('aquaterra_farm(jsonb)'::regprocedure)) > 0 AS routed;
