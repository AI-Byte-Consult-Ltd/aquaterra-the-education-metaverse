-- AquaTerra: amendments, the Founder's veto, and votes against a candidate (2026-12-26, decision of the Founder).
-- Safe to run again. Run after council-ladder-2-2026-12-25.sql and treasury.sql (aquaterra_notice).
--
-- 1. Amendments. Any resident may propose a new text for an open proposal written in words, even after signing or
--    voting for it. Until the author answers, nothing stops. When the author accepts, the text changes, the old one
--    stays in the history, every signature and vote is cleared, the proposal starts again with a full term, and
--    everyone who had signed or voted gets a notice. At most 3 accepted amendments per proposal.
-- 2. Veto. Only the Founder can stop an open proposal or a pending amendment, always with a reason everyone sees.
--    Elections of people have no veto.
-- 3. In elections opened from now on a citizen may also vote against candidates. A candidate wins only with more
--    votes for than against, and even a single candidate goes to the ballot. Elections already open keep their rules.

CREATE TABLE IF NOT EXISTS aquaterra_gov_amendments (
  id serial PRIMARY KEY,
  proposal_id int NOT NULL REFERENCES aquaterra_gov_proposals(id),
  author_email text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'vetoed')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_gov_amendments_one ON aquaterra_gov_amendments (proposal_id, author_email) WHERE status = 'pending';

-- The texts a proposal had before, with the support each one had gathered.
CREATE TABLE IF NOT EXISTS aquaterra_gov_versions (
  proposal_id int NOT NULL REFERENCES aquaterra_gov_proposals(id),
  n int NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  signatures int NOT NULL,
  votes int NOT NULL,
  until timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (proposal_id, n)
);

CREATE TABLE IF NOT EXISTS aquaterra_gov_against (
  proposal_id int NOT NULL REFERENCES aquaterra_gov_proposals(id),
  voter text NOT NULL,
  candidate text NOT NULL,
  at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (proposal_id, voter, candidate)
);

CREATE OR REPLACE FUNCTION aquaterra_gov_founder(e text) RETURNS boolean
LANGUAGE sql STABLE AS $fn$
  SELECT e IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_players WHERE email = e AND role = 'founder')
$fn$;

-- Only proposals written in words: the numbers, places and names of the others are fixed when they are proposed.
CREATE OR REPLACE FUNCTION aquaterra_gov_amendable(p aquaterra_gov_proposals) RETURNS boolean
LANGUAGE sql STABLE AS $fn$
  SELECT p.kind IN ('resolution', 'strategy', 'charter') AND p.status IN ('signatures', 'voting')
    AND (SELECT count(*) FROM aquaterra_gov_versions WHERE proposal_id = p.id) < 3
$fn$;

-- What the page of a proposal shows on top of aquaterra_gov_proposal_json.
CREATE OR REPLACE FUNCTION aquaterra_gov_extra(pid int, me text) RETURNS jsonb
LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object(
    'canAmend', aquaterra_gov_amendable(p) AND me IS NOT NULL AND p.author_email IS DISTINCT FROM me
      AND EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me)
      AND NOT aquaterra_gov_is_service(me)
      AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_amendments a WHERE a.proposal_id = pid AND a.author_email = me AND a.status = 'pending'),
    'canVeto', p.kind <> 'election' AND p.status IN ('signatures', 'voting') AND aquaterra_gov_founder(me),
    'against', COALESCE((p.payload->>'against')::boolean, false),
    'myAgainst', COALESCE((SELECT jsonb_agg(c.n) FROM (SELECT email, row_number() OVER (ORDER BY at) AS n FROM aquaterra_gov_candidates WHERE proposal_id = pid) c
      JOIN aquaterra_gov_against g ON g.proposal_id = pid AND g.candidate = c.email AND g.voter = me), '[]'::jsonb),
    'againstVotes', CASE WHEN p.kind = 'election' AND p.status <> 'voting' THEN
      (SELECT jsonb_object_agg(c.n::text, (SELECT count(*) FROM aquaterra_gov_against g WHERE g.proposal_id = pid AND g.candidate = c.email))
         FROM (SELECT email, row_number() OVER (ORDER BY at) AS n FROM aquaterra_gov_candidates WHERE proposal_id = pid) c) END,
    'amendments', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', a.id, 'author', aquaterra_gov_name(a.author_email), 'title', a.title, 'body', a.body,
        'reason', a.reason, 'status', a.status, 'note', a.note, 'at', a.created_at) ORDER BY a.id DESC)
      FROM aquaterra_gov_amendments a WHERE a.proposal_id = pid), '[]'::jsonb),
    'versions', COALESCE((SELECT jsonb_agg(jsonb_build_object('n', v.n, 'title', v.title, 'body', v.body, 'signatures', v.signatures, 'votes', v.votes, 'until', v.until) ORDER BY v.n DESC)
      FROM aquaterra_gov_versions v WHERE v.proposal_id = pid), '[]'::jsonb))
  FROM aquaterra_gov_proposals p WHERE p.id = pid
$fn$;

-- amend | amend_answer | veto | amend_veto. id is the proposal, or the amendment for amend_answer and amend_veto.
CREATE OR REPLACE FUNCTION aquaterra_gov_amend(req jsonb, me text) RETURNS jsonb
LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action';
  p aquaterra_gov_proposals;
  a aquaterra_gov_amendments;
  pid int;
  v_title text := btrim(COALESCE(req->>'title', ''));
  v_body text := btrim(COALESCE(req->>'body', ''));
  v_why text := left(btrim(COALESCE(req->>'reason', '')), 280);
  who text[];
  w text;
  n_votes int;
  n_sigs int;
BEGIN
  IF me IS NULL THEN RETURN aquaterra_gov_err('session'); END IF;
  IF NOT COALESCE(req->>'id', '') ~ '^[0-9]{1,9}\Z' THEN RETURN aquaterra_gov_err('not_found'); END IF;
  pid := (req->>'id')::int;
  IF act IN ('amend_answer', 'amend_veto') THEN
    SELECT proposal_id INTO pid FROM aquaterra_gov_amendments WHERE id = (req->>'id')::int;
  END IF;
  SELECT * INTO p FROM aquaterra_gov_proposals WHERE id = pid FOR UPDATE;
  IF p.id IS NULL THEN RETURN aquaterra_gov_err('not_found'); END IF;
  IF p.kind = 'election' OR p.status NOT IN ('signatures', 'voting') THEN RETURN aquaterra_gov_err('closed'); END IF;

  IF act IN ('veto', 'amend_veto') AND NOT aquaterra_gov_founder(me) THEN RETURN aquaterra_gov_err('forbidden'); END IF;
  IF act IN ('veto', 'amend_veto', 'amend') AND length(v_why) < 3 THEN RETURN aquaterra_gov_err('reason'); END IF;

  IF act = 'veto' THEN
    UPDATE aquaterra_gov_proposals SET status = 'rejected', outcome = 'Vetoed by the Founder: ' || v_why, closed_at = now(), stage_ends = NULL WHERE id = p.id;
    PERFORM aquaterra_gov_log_add('founder', p.id, format('The Founder vetoed "%s". Reason: %s', p.title, v_why));
    IF p.author_email <> me THEN
      PERFORM aquaterra_notice(p.author_email, 'state', format('The Founder vetoed your proposal "%s". Reason: %s', p.title, v_why));
    END IF;

  ELSIF act = 'amend' THEN
    IF NOT aquaterra_gov_amendable(p) THEN RETURN aquaterra_gov_err('amend'); END IF;
    IF p.author_email = me OR aquaterra_gov_is_service(me) THEN RETURN aquaterra_gov_err('forbidden'); END IF;
    IF (SELECT display_name FROM aquaterra_players WHERE email = me) IS NULL THEN RETURN aquaterra_gov_err('no_name'); END IF;
    IF NOT EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me) THEN RETURN aquaterra_gov_err('no_home'); END IF;
    IF length(v_title) NOT BETWEEN 5 AND 120 THEN RETURN aquaterra_gov_err('title'); END IF;
    IF length(v_body) NOT BETWEEN 20 AND 4000 OR (v_title = p.title AND v_body = p.body) THEN RETURN aquaterra_gov_err('body'); END IF;
    IF EXISTS (SELECT 1 FROM aquaterra_gov_amendments WHERE proposal_id = p.id AND author_email = me AND status = 'pending')
       OR (SELECT count(*) FROM aquaterra_gov_amendments WHERE proposal_id = p.id AND status = 'pending') >= 10
       OR (SELECT count(*) FROM aquaterra_gov_amendments WHERE proposal_id = p.id AND author_email = me) >= 5 THEN RETURN aquaterra_gov_err('amend'); END IF;
    INSERT INTO aquaterra_gov_amendments (proposal_id, author_email, title, body, reason) VALUES (p.id, me, v_title, v_body, v_why);
    PERFORM aquaterra_gov_log_add('proposed', p.id, format('%s proposed an amendment to "%s". The author decides.', aquaterra_gov_name(me), p.title));
    PERFORM aquaterra_notice(p.author_email, 'state', format('%s proposes an amendment to your proposal "%s". Open it to accept or decline. Reason: %s', aquaterra_gov_name(me), p.title, v_why));
    PERFORM aquaterra_notice(f.email, 'state', format('%s proposes an amendment to "%s".', aquaterra_gov_name(me), p.title))
      FROM aquaterra_players f WHERE f.role = 'founder' AND f.email NOT IN (me, p.author_email);

  ELSE
    SELECT * INTO a FROM aquaterra_gov_amendments WHERE id = (req->>'id')::int FOR UPDATE;
    IF a.status <> 'pending' THEN RETURN aquaterra_gov_err('closed'); END IF;

    IF act = 'amend_veto' THEN
      UPDATE aquaterra_gov_amendments SET status = 'vetoed', note = v_why, decided_at = now() WHERE id = a.id;
      PERFORM aquaterra_gov_log_add('founder', p.id, format('The Founder vetoed an amendment to "%s". Reason: %s', p.title, v_why));
      PERFORM aquaterra_notice(a.author_email, 'state', format('The Founder vetoed your amendment to "%s". Reason: %s', p.title, v_why));
    ELSE
      IF p.author_email IS DISTINCT FROM me THEN RETURN aquaterra_gov_err('forbidden'); END IF;
      IF COALESCE(req->>'choice', '') NOT IN ('yes', 'no') THEN RETURN aquaterra_gov_err('choice'); END IF;
      IF req->>'choice' = 'no' THEN
        UPDATE aquaterra_gov_amendments SET status = 'declined', note = NULLIF(v_why, ''), decided_at = now() WHERE id = a.id;
        PERFORM aquaterra_gov_log_add('proposed', p.id, format('The author declined an amendment to "%s".', p.title));
        PERFORM aquaterra_notice(a.author_email, 'state', format('The author declined your amendment to "%s".%s', p.title, COALESCE(' ' || NULLIF(v_why, ''), '')));
      ELSE
        IF NOT aquaterra_gov_amendable(p) THEN RETURN aquaterra_gov_err('amend'); END IF;
        SELECT array_agg(DISTINCT x.e) INTO who FROM (SELECT email AS e FROM aquaterra_gov_signatures WHERE proposal_id = p.id
          UNION SELECT voter FROM aquaterra_gov_votes WHERE proposal_id = p.id UNION SELECT a.author_email) x WHERE x.e NOT IN (me, 'nics-ai');
        SELECT count(*) INTO n_sigs FROM aquaterra_gov_signatures WHERE proposal_id = p.id;
        SELECT count(*) INTO n_votes FROM aquaterra_gov_votes WHERE proposal_id = p.id AND voter <> 'nics-ai';
        INSERT INTO aquaterra_gov_versions (proposal_id, n, title, body, signatures, votes)
          VALUES (p.id, 1 + (SELECT count(*) FROM aquaterra_gov_versions WHERE proposal_id = p.id), p.title, p.body, n_sigs, n_votes);
        UPDATE aquaterra_gov_amendments SET status = 'accepted', decided_at = now() WHERE id = a.id;
        DELETE FROM aquaterra_gov_votes WHERE proposal_id = p.id;
        DELETE FROM aquaterra_gov_signatures WHERE proposal_id = p.id;
        UPDATE aquaterra_gov_proposals SET title = a.title, body = a.body, status = 'signatures', stage = 0, stage_started = NULL, results = '[]'::jsonb,
          stage_ends = now() + aquaterra_gov_param('signature_days') * interval '1 day' WHERE id = p.id;
        INSERT INTO aquaterra_gov_signatures (proposal_id, email) VALUES (p.id, me);
        PERFORM aquaterra_gov_log_add('proposed', p.id, format('"%s" was amended by %s with the consent of its author. Signatures and votes start again.', a.title, aquaterra_gov_name(a.author_email)));
        FOREACH w IN ARRAY COALESCE(who, '{}') LOOP
          PERFORM aquaterra_notice(w, 'state', format('The text of "%s" changed. All signatures and votes were cleared and the term started again. Read it and decide anew.', a.title));
        END LOOP;
        IF aquaterra_gov_official(me) OR aquaterra_gov_signatures_needed() <= 1 THEN PERFORM aquaterra_gov_open_stage(p.id, 0); END IF;
      END IF;
    END IF;
  END IF;
  RETURN jsonb_build_object('ok', true, 'proposal', aquaterra_gov_proposal_json(p.id, me, true));
END $fn$;

-- One vote for at most one candidate, and a vote against any number of the others.
-- choice: "2" is for the second candidate, "-2" is against. Voting one way for a candidate takes back the other way.
CREATE OR REPLACE FUNCTION aquaterra_gov_vote_against(pid int, me text, choice text) RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE c text;
BEGIN
  SELECT x.email INTO c FROM (SELECT email, row_number() OVER (ORDER BY at) AS n FROM aquaterra_gov_candidates WHERE proposal_id = pid) x
    WHERE '-' || x.n::text = choice;
  IF c IS NULL THEN RETURN 'choice'; END IF;
  DELETE FROM aquaterra_gov_votes WHERE proposal_id = pid AND stage = 1 AND voter = me AND aquaterra_gov_votes.choice = c;
  INSERT INTO aquaterra_gov_against (proposal_id, voter, candidate) VALUES (pid, me, c) ON CONFLICT DO NOTHING;
  RETURN NULL;
END $fn$;

-- Votes against that count: from the same citizens whose votes for would count.
CREATE OR REPLACE FUNCTION aquaterra_gov_against_count(p aquaterra_gov_proposals, e text) RETURNS int
LANGUAGE sql STABLE AS $fn$
  SELECT count(*)::int FROM aquaterra_gov_against g WHERE g.proposal_id = p.id AND g.candidate = e
    AND g.voter IN (SELECT voter FROM aquaterra_gov_electorate(p.id)) AND (NOT (p.payload ? 'ladder') OR aquaterra_gov_seasoned(g.voter))
$fn$;

INSERT INTO aquaterra_gov_laws (code, kind, source, title, body, enacted_at)
VALUES ('founder_veto', 'founder', 'founder', 'The veto of the Founder',
  'Only the Founder may veto a proposal or an amendment while it is open. A veto always has a reason, and everyone can read it. There is no veto on elections.',
  '2026-12-25 22:46+00')
ON CONFLICT (code) DO NOTHING;

-- Patch the live functions. Each patch is skipped when it is already in place, and fails loudly when its hook is gone.
CREATE OR REPLACE FUNCTION pg_temp.patch(sig text, marker text, hooks text[], repl text[]) RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE def text := pg_get_functiondef(sig::regprocedure); i int;
BEGIN
  IF position(marker IN def) > 0 THEN RETURN; END IF;
  FOR i IN 1 .. cardinality(hooks) LOOP
    IF (length(def) - length(replace(def, hooks[i], ''))) / length(hooks[i]) <> 1 THEN
      RAISE EXCEPTION 'amendments: hook % of % not found exactly once', i, sig;
    END IF;
    def := replace(def, hooks[i], repl[i]);
  END LOOP;
  IF position(marker IN def) = 0 THEN RAISE EXCEPTION 'amendments: marker of % missing after patch', sig; END IF;
  EXECUTE def;
END $fn$;

SELECT pg_temp.patch('aquaterra_gov(jsonb)', 'aquaterra_gov_amend(req, me)',
  ARRAY[
    E'  -- public reading\n',
    E'      IF p.kind = ''election'' THEN\n        SELECT c.email INTO e FROM',
    E'      -- a stage whose result is already certain closes at once\n'
  ],
  ARRAY[
    E'  -- amendments and the veto: server/governance/amendments-2026-12-26.sql\n  IF act IN (''amend'', ''amend_answer'', ''amend_veto'', ''veto'') THEN RETURN aquaterra_gov_amend(req, me); END IF;\n\n  -- public reading\n',
    E'      IF p.kind = ''election'' AND p.payload ? ''against'' AND starts_with(COALESCE(req->>''choice'', ''''), ''-'') THEN\n        err := aquaterra_gov_vote_against(p.id, me, req->>''choice'');\n        IF err IS NOT NULL THEN RETURN aquaterra_gov_err(err); END IF;\n        RETURN jsonb_build_object(''ok'', true, ''proposal'', aquaterra_gov_proposal_json(p.id, me, true));\n      END IF;\n      IF p.kind = ''election'' THEN\n        SELECT c.email INTO e FROM',
    E'      IF p.kind = ''election'' THEN DELETE FROM aquaterra_gov_against WHERE proposal_id = p.id AND voter = me AND candidate = e; END IF;\n      -- a stage whose result is already certain closes at once\n'
  ]);

SELECT pg_temp.patch('aquaterra_gov_proposal_json(integer, text, boolean)', 'aquaterra_gov_extra(pid, me)',
  ARRAY[E'    j := j || jsonb_build_object(''rollCall'', roll, ''candidateList'', cands);\n'],
  ARRAY[E'    j := j || jsonb_build_object(''rollCall'', roll, ''candidateList'', cands) || aquaterra_gov_extra(pid, me);\n']);

-- every election opened from now on
SELECT pg_temp.patch('aquaterra_gov_open_election(jsonb)', '''against''',
  ARRAY[E'VALUES (''election'', title, '''', payload, ''voting'''],
  ARRAY[E'VALUES (''election'', title, '''', payload || jsonb_build_object(''against'', true), ''voting''']);

SELECT pg_temp.patch('aquaterra_gov_close_election(integer)', 'aquaterra_gov_against_count',
  ARRAY[
    E'ELSIF c <= seats AND NOT (p.payload ? ''ladder'') THEN',
    E' ELSE 1 END ORDER BY x.votes DESC, x.at LIMIT seats LOOP',
    E'''votes'', x.votes) ORDER BY',
    E'ELSE ''Nobody voted. A new election opens soon.'' END'
  ],
  ARRAY[
    E'ELSIF c <= seats AND NOT (p.payload ? ''ladder'') AND NOT (p.payload ? ''against'') THEN',
    E' ELSE 1 END AND (NOT (p.payload ? ''against'') OR x.votes > aquaterra_gov_against_count(p, x.email)) ORDER BY x.votes DESC, x.at LIMIT seats LOOP',
    E'''votes'', x.votes, ''against'', aquaterra_gov_against_count(p, x.email)) ORDER BY',
    E'WHEN p.payload ? ''against'' THEN ''No candidate had more votes for than against. A new election opens soon.'' ELSE ''Nobody voted. A new election opens soon.'' END'
  ]);
