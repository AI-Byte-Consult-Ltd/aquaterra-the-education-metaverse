-- Residents vote on ideas (1.7.5). A Council member puts an idea of the board to the vote; every resident sees it
-- in the world and votes once, for or against. When the time is up the majority decides: more votes for than
-- against takes the idea into development, anything else declines it. Everyone then sees the result.
-- The Founder can veto an idea before, during or after its vote, until it is built; the reason is shown to everyone.
--
-- Same webhook as the ideas board: aquaterra_nics() hands idea_votes | idea_vote | idea_vote_open | idea_veto over here.
-- Run after nics.sql and ideas.sql (tables there). Safe to run again. n8n quirks as in ideas.sql.

-- Close the votes whose time is up. Called by every request below, so no timer is needed.
CREATE OR REPLACE FUNCTION aquaterra_nics_votes_settle() RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE r record; y int; n int;
BEGIN
  FOR r IN SELECT idea_id FROM aquaterra_nics_idea_votes WHERE closed_at IS NULL AND ends_at <= now() FOR UPDATE SKIP LOCKED LOOP
    SELECT count(*) FILTER (WHERE yes), count(*) FILTER (WHERE NOT yes) INTO y, n FROM aquaterra_nics_idea_ballots WHERE idea_id = r.idea_id;
    UPDATE aquaterra_nics_idea_votes v SET closed_at = now(), passed = y > n, yes = y, no = n WHERE v.idea_id = r.idea_id;
    UPDATE aquaterra_nics_ideas SET status = CASE WHEN y > n THEN 'in_dev' ELSE 'rejected' END, decided_by = NULL, decided_at = now()
    WHERE id = r.idea_id;
  END LOOP;
END $fn$;

-- One vote as the game shows it. The count of an open vote is shown only to those who have voted.
CREATE OR REPLACE FUNCTION aquaterra_nics_vote_json(v aquaterra_nics_idea_votes, me text, lng text) RETURNS jsonb
LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('id', i.id, 'category', i.category, 'status', i.status,
    'title', COALESCE(v.i18n->lng->>'title', i.title), 'body', COALESCE(v.i18n->lng->>'body', i.body),
    'author', CASE WHEN NOT i.outside THEN (SELECT display_name FROM aquaterra_players WHERE email = i.email) END,
    'vetoed', i.vetoed, 'note', CASE WHEN i.vetoed THEN i.council_note END,
    'endsAt', floor(extract(epoch FROM v.ends_at))::bigint, 'closed', v.closed_at IS NOT NULL, 'passed', v.passed,
    'myVote', CASE WHEN b.yes IS NULL THEN NULL WHEN b.yes THEN 'for' ELSE 'against' END,
    'yes', CASE WHEN v.closed_at IS NOT NULL THEN v.yes WHEN b.yes IS NOT NULL THEN
      (SELECT count(*) FROM aquaterra_nics_idea_ballots x WHERE x.idea_id = v.idea_id AND x.yes) END,
    'no', CASE WHEN v.closed_at IS NOT NULL THEN v.no WHEN b.yes IS NOT NULL THEN
      (SELECT count(*) FROM aquaterra_nics_idea_ballots x WHERE x.idea_id = v.idea_id AND NOT x.yes) END)
  FROM aquaterra_nics_ideas i LEFT JOIN aquaterra_nics_idea_ballots b ON b.idea_id = i.id AND b.email = me
  WHERE i.id = v.idea_id
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_nics_votes(req jsonb) RETURNS jsonb
LANGUAGE plpgsql AS $fn$
DECLARE
  act text := COALESCE(req->>'action', '');
  lng text := COALESCE(NULLIF(req->>'lang', ''), 'en');
  me text; v aquaterra_nics_idea_votes; st text; n int;
BEGIN
  PERFORM aquaterra_nics_votes_settle();
  SELECT email INTO me FROM aquaterra_sessions
  WHERE token_hash = encode(sha256(convert_to(COALESCE(req->>'session', ''), 'UTF8')), 'hex') AND expires_at > now();

  -- open votes, soonest to end first, and the results of the last 14 days
  IF act = 'idea_votes' THEN
    RETURN jsonb_build_object('ok', true, 'signedIn', me IS NOT NULL,
      'open', COALESCE((SELECT jsonb_agg(aquaterra_nics_vote_json(x, me, lng) ORDER BY x.ends_at, x.idea_id)
        FROM aquaterra_nics_idea_votes x WHERE x.closed_at IS NULL), '[]'::jsonb),
      'results', COALESCE((SELECT jsonb_agg(aquaterra_nics_vote_json(x, me, lng) ORDER BY x.closed_at DESC, x.idea_id)
        FROM aquaterra_nics_idea_votes x JOIN aquaterra_nics_ideas i ON i.id = x.idea_id
        WHERE x.closed_at IS NOT NULL AND GREATEST(x.closed_at, CASE WHEN i.vetoed THEN i.decided_at END) > now() - interval '14 days'), '[]'::jsonb));
  END IF;

  IF me IS NULL THEN RETURN aquaterra_nics_err('session'); END IF;
  IF NOT COALESCE(req->>'id', '') ~ '^\d{1,18}\Z' THEN RETURN aquaterra_nics_err('not_found'); END IF;

  IF act = 'idea_vote_open' THEN
    IF NOT aquaterra_nics_idea_council(me) THEN RETURN aquaterra_nics_err('council'); END IF;
    SELECT status INTO st FROM aquaterra_nics_ideas WHERE id = (req->>'id')::bigint FOR UPDATE;
    IF st IS NULL THEN RETURN aquaterra_nics_err('not_found'); END IF;
    IF st <> 'open' THEN RETURN aquaterra_nics_err('closed'); END IF;
    -- an idea reopened by the Council after an earlier vote is voted on afresh
    DELETE FROM aquaterra_nics_idea_votes WHERE idea_id = (req->>'id')::bigint AND closed_at IS NOT NULL;
    INSERT INTO aquaterra_nics_idea_votes (idea_id, ends_at)
    VALUES ((req->>'id')::bigint, now() + COALESCE(NULLIF(aquaterra_nics_setting('idea_vote_days'), '')::int, 7) * interval '1 day')
    ON CONFLICT (idea_id) DO NOTHING RETURNING * INTO v;
    IF v.idea_id IS NULL THEN RETURN aquaterra_nics_err('voting'); END IF;
    RETURN jsonb_build_object('ok', true, 'vote', aquaterra_nics_vote_json(v, me, lng));
  END IF;

  IF act = 'idea_veto' THEN
    IF NOT aquaterra_nics_idea_founder(me) THEN RETURN aquaterra_nics_err('founder'); END IF;
    IF length(btrim(COALESCE(req->>'note', ''))) < 3 THEN RETURN aquaterra_nics_err('note'); END IF;
    -- the vote first, then the idea: the same order as when a vote is settled
    SELECT * INTO v FROM aquaterra_nics_idea_votes WHERE idea_id = (req->>'id')::bigint FOR UPDATE;
    SELECT status INTO st FROM aquaterra_nics_ideas WHERE id = (req->>'id')::bigint FOR UPDATE;
    IF st IS NULL THEN RETURN aquaterra_nics_err('not_found'); END IF;
    IF st IN ('done', 'rejected') THEN RETURN aquaterra_nics_err('closed'); END IF;
    UPDATE aquaterra_nics_ideas SET status = 'rejected', vetoed = true, decided_by = me, decided_at = now(),
      council_note = left(btrim(aquaterra_nics_scrub(req->>'note')), 400)
    WHERE id = (req->>'id')::bigint;
    -- an open vote ends here with the count it has
    UPDATE aquaterra_nics_idea_votes x SET closed_at = now(), passed = false,
      yes = (SELECT count(*) FROM aquaterra_nics_idea_ballots b WHERE b.idea_id = x.idea_id AND b.yes),
      no = (SELECT count(*) FROM aquaterra_nics_idea_ballots b WHERE b.idea_id = x.idea_id AND NOT b.yes)
    WHERE x.idea_id = (req->>'id')::bigint AND x.closed_at IS NULL;
    RETURN jsonb_build_object('ok', true);
  END IF;

  IF act = 'idea_vote' THEN
    IF NOT COALESCE(req->>'vote', '') IN ('for', 'against') THEN RETURN aquaterra_nics_err('status'); END IF;
    SELECT * INTO v FROM aquaterra_nics_idea_votes WHERE idea_id = (req->>'id')::bigint FOR SHARE;
    IF v.idea_id IS NULL THEN RETURN aquaterra_nics_err('not_found'); END IF;
    IF v.closed_at IS NOT NULL THEN RETURN aquaterra_nics_err('closed'); END IF;
    INSERT INTO aquaterra_nics_idea_ballots (idea_id, email, yes) VALUES (v.idea_id, me, req->>'vote' = 'for')
    ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n = 0 THEN RETURN aquaterra_nics_err('voted'); END IF;
    RETURN jsonb_build_object('ok', true, 'vote', aquaterra_nics_vote_json(v, me, lng));
  END IF;

  RETURN aquaterra_nics_err('action');
END
$fn$;
