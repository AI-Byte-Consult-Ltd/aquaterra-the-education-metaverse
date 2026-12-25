-- AquaTerra: the road to the Council of First Light (2026-12-25, decision of the Founder).
-- Safe to run again. Run after the files that define aquaterra_gov, aquaterra_gov_close_election and aquaterra_gov_tick
-- (api.sql, functions.sql, or the dated migrations that replaced them). It patches the live definitions in place,
-- so it keeps every later change to those functions.
--
-- 1. The Council is the last step: a citizen may stand for seats 4-11 only after serving council_min_office_days days
--    as a Mayor, an elected deputy (district or guild seat) or a Director. Seats drawn by lot do not count.
-- 2. Nobody enters the Council unopposed or without votes: a Council election always goes to the ballot, and a winner
--    needs at least council_min_votes votes.
--    Both rules apply to Council elections opened after this migration (payload key 'ladder'); an election already
--    open keeps the rules it opened with (decision of the Founder, 2026-12-25).
-- 3. Service accounts (aquaterra_players.role = 'service', such as the app store review account) cannot stand
--    for any office and are never drawn by lot.

INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('council_min_office_days', 30, 0, 365, 'Days a citizen must serve as Mayor, elected deputy or Director before standing for the Council'),
  ('council_min_votes', 3, 1, 1000, 'Votes a candidate needs to win a Council seat, even with no rival')
ON CONFLICT (key) DO NOTHING;

-- One row per citizen, office and UTC day of service. Filled by the tick.
CREATE TABLE IF NOT EXISTS aquaterra_gov_service_days (
  email text NOT NULL,
  office text NOT NULL CHECK (office IN ('mayor', 'deputy', 'director')),
  day date NOT NULL,
  PRIMARY KEY (email, office, day)
);

CREATE OR REPLACE FUNCTION aquaterra_gov_is_service(e text) RETURNS boolean
LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = e AND role = 'service')
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_record_service() RETURNS void
LANGUAGE sql AS $fn$
  INSERT INTO aquaterra_gov_service_days (email, office, day)
  SELECT mayor_email, 'mayor', (now() AT TIME ZONE 'UTC')::date FROM aquaterra_districts
    WHERE mayor_email IS NOT NULL AND mayor_term_ends > now()
  UNION SELECT holder_email, 'deputy', (now() AT TIME ZONE 'UTC')::date FROM aquaterra_gov_seats
    WHERE kind IN ('district', 'guild') AND holder_email IS NOT NULL AND (term_ends IS NULL OR term_ends > now())
  UNION SELECT holder_email, 'director', (now() AT TIME ZONE 'UTC')::date FROM aquaterra_gov_directorate
    WHERE holder_email IS NOT NULL AND term_ends > now()
  ON CONFLICT DO NOTHING
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_office_days(e text) RETURNS int
LANGUAGE sql STABLE AS $fn$
  SELECT count(DISTINCT day)::int FROM aquaterra_gov_service_days WHERE email = e
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_council_ready(e text) RETURNS boolean
LANGUAGE sql STABLE AS $fn$
  SELECT e IS NOT NULL AND NOT aquaterra_gov_is_service(e)
     AND EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = e)
     AND aquaterra_gov_office_days(e) >= aquaterra_gov_param('council_min_office_days')
$fn$;

-- The ladder for the Elections page: the steps, their numbers and where the citizen stands.
CREATE OR REPLACE FUNCTION aquaterra_gov_ladder(me text) RETURNS jsonb
LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('ok', true,
    'mayorAt', aquaterra_gov_param('mayor_residents'),
    'seatAt', aquaterra_gov_param('district_seat_residents'),
    'guildAt', aquaterra_gov_param('guild_seat_members'),
    'councilDays', aquaterra_gov_param('council_min_office_days'),
    'councilVotes', aquaterra_gov_param('council_min_votes'),
    'councilAt', aquaterra_gov_param('council_election_residents'),
    'ready', (SELECT count(*) FROM aquaterra_players p WHERE aquaterra_gov_council_ready(p.email)),
    'me', CASE WHEN me IS NULL THEN NULL ELSE jsonb_build_object(
      'days', aquaterra_gov_office_days(me),
      'ready', aquaterra_gov_council_ready(me),
      'service', aquaterra_gov_is_service(me),
      'resident', EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me)) END)
$fn$;

-- The decision in the statute book (its text is also in server/governance/founder-decisions.sql).
INSERT INTO aquaterra_gov_laws (code, kind, source, title, body, param_key, enacted_at)
VALUES ('council_ladder', 'founder', 'founder', 'The Council is the last step',
  'A citizen may stand for an elected seat of the Council of First Light only after serving in office as a Mayor, an elected deputy or a Director. Nobody takes a Council seat unopposed or without votes. Service accounts of the game do not stand for office.',
  'council_min_office_days', '2026-12-25 21:10+00')
ON CONFLICT (code) DO NOTHING;

-- Service already done before this day counts: the current term of each Mayor, elected deputy and Director.
INSERT INTO aquaterra_gov_service_days (email, office, day)
SELECT d.mayor_email, 'mayor', g::date FROM aquaterra_districts d,
  generate_series(greatest(d.mayor_term_ends - aquaterra_gov_param('mayor_term_days') * interval '1 day', now() - interval '3 years'), now(), interval '1 day') g
  WHERE d.mayor_email IS NOT NULL AND d.mayor_term_ends > now()
UNION SELECT s.holder_email, 'deputy', g::date FROM aquaterra_gov_seats s,
  generate_series(greatest(s.term_ends - aquaterra_gov_param('deputy_term_days') * interval '1 day', now() - interval '3 years'), now(), interval '1 day') g
  WHERE s.kind IN ('district', 'guild') AND s.holder_email IS NOT NULL AND s.term_ends > now()
UNION SELECT r.holder_email, 'director', g::date FROM aquaterra_gov_directorate r,
  generate_series(greatest(r.term_ends - aquaterra_gov_param('director_term_days') * interval '1 day', now() - interval '3 years'), now(), interval '1 day') g
  WHERE r.holder_email IS NOT NULL AND r.term_ends > now()
ON CONFLICT DO NOTHING;

-- Patch the live functions. Each patch is skipped when it is already in place, and fails loudly when its hook is gone.
CREATE OR REPLACE FUNCTION pg_temp.patch(sig text, marker text, hooks text[], repl text[]) RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE def text := pg_get_functiondef(sig::regprocedure); i int;
BEGIN
  IF position(marker IN def) > 0 THEN RETURN; END IF;
  FOR i IN 1 .. cardinality(hooks) LOOP
    IF (length(def) - length(replace(def, hooks[i], ''))) / length(hooks[i]) <> 1 THEN
      RAISE EXCEPTION 'council ladder: hook % of % not found exactly once', i, sig;
    END IF;
    def := replace(def, hooks[i], repl[i]);
  END LOOP;
  IF position(marker IN def) = 0 THEN RAISE EXCEPTION 'council ladder: marker of % missing after patch', sig; END IF;
  EXECUTE def;
END $fn$;

SELECT pg_temp.patch('aquaterra_gov(jsonb)', 'aquaterra_gov_ladder(me)',
  ARRAY[
    E'  -- public reading\n',
    E'IF p.kind <> ''election'' OR p.status <> ''voting'' OR p.stage <> 0 THEN RETURN aquaterra_gov_err(''closed''); END IF;',
    E'IF p.payload->>''office'' = ''council'' AND (NOT EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me)'
  ],
  ARRAY[
    E'  -- the road to the Council: server/governance/council-ladder-2026-12-25.sql\n  IF act = ''ladder'' THEN RETURN aquaterra_gov_ladder(me); END IF;\n\n  -- public reading\n',
    E'IF p.kind <> ''election'' OR p.status <> ''voting'' OR p.stage <> 0 THEN RETURN aquaterra_gov_err(''closed''); END IF;\n      IF aquaterra_gov_is_service(me) THEN RETURN aquaterra_gov_err(''not_eligible''); END IF;',
    E'IF p.payload->>''office'' = ''council'' AND ((p.payload ? ''ladder'' AND NOT aquaterra_gov_council_ready(me)) OR NOT EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me)'
  ]);

SELECT pg_temp.patch('aquaterra_gov_close_election(integer)', 'council_min_votes',
  ARRAY[
    E'ELSIF c <= seats THEN',
    E'WHERE x.votes > 0 ORDER BY x.votes DESC, x.at LIMIT seats LOOP',
    E'''Nobody voted. A new election opens soon.'''
  ],
  ARRAY[
    E'ELSIF c <= seats AND NOT (p.payload ? ''ladder'') THEN',
    E'WHERE x.votes >= CASE WHEN p.payload ? ''ladder'' THEN greatest(1, aquaterra_gov_param(''council_min_votes'')) ELSE 1 END ORDER BY x.votes DESC, x.at LIMIT seats LOOP',
    E'CASE WHEN p.payload ? ''ladder'' THEN format(''No candidate reached %s votes. A new election opens soon.'', aquaterra_gov_param(''council_min_votes'')) ELSE ''Nobody voted. A new election opens soon.'' END'
  ]);

SELECT pg_temp.patch('aquaterra_gov_tick(jsonb)', 'aquaterra_gov_record_service()',
  ARRAY[
    E'PERFORM aquaterra_gov_open_election(jsonb_build_object(''office'', ''council'', ''seats'', vacant));',
    E'IF vacant > 0 AND residents >= aquaterra_gov_param(''council_election_residents'')',
    E'WHERE pl.display_name IS NOT NULL AND NOT EXISTS',
    E'  PERFORM aquaterra_gov_collect_land_tax();'
  ],
  ARRAY[
    E'PERFORM aquaterra_gov_open_election(jsonb_build_object(''office'', ''council'', ''seats'', vacant, ''ladder'', true));',
    E'IF vacant > 0 AND residents >= aquaterra_gov_param(''council_election_residents'')\n     AND EXISTS (SELECT 1 FROM aquaterra_players cr WHERE aquaterra_gov_council_ready(cr.email))',
    E'WHERE pl.display_name IS NOT NULL AND pl.role IS DISTINCT FROM ''service'' AND NOT EXISTS',
    E'  PERFORM aquaterra_gov_record_service();\n  PERFORM aquaterra_gov_collect_land_tax();'
  ]);
