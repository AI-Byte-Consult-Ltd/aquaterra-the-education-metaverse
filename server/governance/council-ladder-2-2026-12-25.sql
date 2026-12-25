-- AquaTerra: the road to the Council, part 2 (2026-12-25, decision of the Founder). Safe to run again.
-- Run after council-ladder-2026-12-25.sql. Closes the ways around the ladder:
-- 1. Only an office won with votes counts as service: a Mayor or deputy elected unopposed, appointed by the Founder
--    or drawn by lot gains no days. A mandate counts when the winner had at least council_min_votes votes of
--    seasoned citizens. Directors count: the Assembly and the Council appoint them by vote.
-- 2. In Council elections, and when a mandate is counted, only seasoned citizens' votes count: an account at least
--    council_voter_days days old that is not a service account. Fresh accounts made to vote for oneself do not help.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('council_voter_days', 14, 0, 365, 'Days an account must exist before its vote counts in Council elections and towards service')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_gov_mandates (
  proposal_id int NOT NULL,
  email text NOT NULL,
  office text NOT NULL,
  votes int NOT NULL,
  until timestamptz,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (proposal_id, email)
);

CREATE OR REPLACE FUNCTION aquaterra_gov_seasoned(e text) RETURNS boolean
LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = e AND role IS DISTINCT FROM 'service'
    AND created_at <= now() - aquaterra_gov_param('council_voter_days') * interval '1 day')
$fn$;

-- Called for each winner of a ballot: how many seasoned citizens voted for them, and until when the office runs.
CREATE OR REPLACE FUNCTION aquaterra_gov_mandate(p aquaterra_gov_proposals, e text) RETURNS void
LANGUAGE sql AS $fn$
  INSERT INTO aquaterra_gov_mandates (proposal_id, email, office, votes, until)
  SELECT p.id, e, CASE WHEN p.payload->>'office' IN ('deputy', 'guild') THEN 'deputy' ELSE p.payload->>'office' END,
    (SELECT count(*) FROM aquaterra_gov_votes v WHERE v.proposal_id = p.id AND v.stage = 1 AND v.choice = e
       AND v.voter IN (SELECT voter FROM aquaterra_gov_electorate(p.id)) AND aquaterra_gov_seasoned(v.voter))::int,
    CASE p.payload->>'office'
      WHEN 'mayor' THEN (SELECT mayor_term_ends FROM aquaterra_districts WHERE id = (p.payload->>'district')::int AND mayor_email = e)
      WHEN 'council' THEN (SELECT term_ends FROM aquaterra_council WHERE email = e)
      ELSE (SELECT term_ends FROM aquaterra_gov_seats WHERE id = (p.payload->>'seat')::int AND holder_email = e) END
  ON CONFLICT DO NOTHING
$fn$;

-- A day of service counts only on an office won with votes.
CREATE OR REPLACE FUNCTION aquaterra_gov_record_service() RETURNS void
LANGUAGE sql AS $fn$
  INSERT INTO aquaterra_gov_service_days (email, office, day)
  SELECT m.email, m.office, (now() AT TIME ZONE 'UTC')::date FROM aquaterra_gov_mandates m
    WHERE m.office IN ('mayor', 'deputy') AND m.until > now() AND m.votes >= aquaterra_gov_param('council_min_votes')
      AND (m.office <> 'mayor' OR EXISTS (SELECT 1 FROM aquaterra_districts d WHERE d.mayor_email = m.email AND d.mayor_term_ends > now()))
      AND (m.office <> 'deputy' OR EXISTS (SELECT 1 FROM aquaterra_gov_seats s WHERE s.holder_email = m.email AND s.kind IN ('district', 'guild') AND s.term_ends > now()))
  UNION SELECT holder_email, 'director', (now() AT TIME ZONE 'UTC')::date FROM aquaterra_gov_directorate
    WHERE holder_email IS NOT NULL AND term_ends > now()
  ON CONFLICT DO NOTHING
$fn$;

-- Days recorded before part 2 came from offices taken without votes (nobody has won a ballot yet): they do not count.
DELETE FROM aquaterra_gov_service_days s
 WHERE s.office <> 'director'
   AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_mandates m WHERE m.email = s.email AND m.office = s.office
                     AND m.votes >= aquaterra_gov_param('council_min_votes'));

CREATE OR REPLACE FUNCTION pg_temp.patch_all(sig text, marker text, hook text, repl text, n int) RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE def text := pg_get_functiondef(sig::regprocedure);
BEGIN
  IF position(marker IN def) > 0 THEN RETURN; END IF;
  IF (length(def) - length(replace(def, hook, ''))) / length(hook) <> n THEN
    RAISE EXCEPTION 'council ladder 2: hook of % not found % times', sig, n;
  END IF;
  EXECUTE replace(def, hook, repl);
END $fn$;

-- votes of fresh accounts do not count in Council elections opened under the ladder
SELECT pg_temp.patch_all('aquaterra_gov_close_election(integer)', 'aquaterra_gov_seasoned(v.voter)',
  E'AND v.voter IN (SELECT voter FROM aquaterra_gov_electorate(pid))',
  E'AND v.voter IN (SELECT voter FROM aquaterra_gov_electorate(pid)) AND (NOT (p.payload ? ''ladder'') OR aquaterra_gov_seasoned(v.voter))', 2);

-- each ballot winner leaves a mandate with its seasoned votes
SELECT pg_temp.patch_all('aquaterra_gov_close_election(integer)', 'aquaterra_gov_mandate(p, w.email)',
  E'x.at LIMIT seats LOOP\n    PERFORM aquaterra_gov_seat_winner(p, w.email);',
  E'x.at LIMIT seats LOOP\n    PERFORM aquaterra_gov_seat_winner(p, w.email); PERFORM aquaterra_gov_mandate(p, w.email);', 1);
