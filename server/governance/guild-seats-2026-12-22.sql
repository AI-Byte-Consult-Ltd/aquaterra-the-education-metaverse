-- AquaTerra: guild seats in the Assembly and the statute book with decisions of the Founder. One-off migration, 2026-12-22,
-- for a database that already runs the game. Same text as schema.sql, functions.sql, api.sql and founder-decisions.sql.
-- Safe to run again. Run as one query (one transaction).

-- 2026-12-22: guilds take the seats kept for them, and the statute book also holds decisions of the Founder.
-- A guild seat belongs to one guild (aquaterra_guilds lives in server/guilds, so there is no foreign key here).
ALTER TABLE aquaterra_gov_seats ADD COLUMN IF NOT EXISTS guild_id int;
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_gov_seats_guild ON aquaterra_gov_seats(guild_id) WHERE kind = 'guild';
INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES
  ('guild_seat_members', 5, 2, 20, 'Members a guild needs for its own Assembly seat')
ON CONFLICT (key) DO NOTHING;

-- source: vote (adopted by the chambers) or founder. code: a decision the game shows in every language.
-- param_key: the number this law sets; a newer law on the same number ends the older one.
ALTER TABLE aquaterra_gov_laws ALTER COLUMN proposal_id DROP NOT NULL;
ALTER TABLE aquaterra_gov_laws ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'vote' CHECK (source IN ('vote', 'founder'));
ALTER TABLE aquaterra_gov_laws ADD COLUMN IF NOT EXISTS code text UNIQUE;
ALTER TABLE aquaterra_gov_laws ADD COLUMN IF NOT EXISTS param_key text;

CREATE OR REPLACE FUNCTION aquaterra_gov_guilds() RETURNS TABLE (id int, name text, members int)
LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF to_regclass('aquaterra_guild_members') IS NULL THEN RETURN; END IF;
  RETURN QUERY EXECUTE 'SELECT g.id, g.name, (SELECT count(*)::int FROM aquaterra_guild_members m JOIN aquaterra_residents r ON r.email = m.email WHERE m.guild_id = g.id)
    FROM aquaterra_guilds g WHERE g.closed_at IS NULL';
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_guild_voters(gid int) RETURNS TABLE (voter text)
LANGUAGE plpgsql STABLE AS $fn$
BEGIN
  IF gid IS NULL OR to_regclass('aquaterra_guild_members') IS NULL THEN RETURN; END IF;
  RETURN QUERY EXECUTE format('SELECT m.email FROM aquaterra_guild_members m JOIN aquaterra_residents r ON r.email = m.email WHERE m.guild_id = %s', gid);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_guild_name(gid int) RETURNS text
LANGUAGE plpgsql STABLE AS $fn$
DECLARE n text;
BEGIN
  IF gid IS NULL OR to_regclass('aquaterra_guilds') IS NULL THEN RETURN NULL; END IF;
  EXECUTE format('SELECT name FROM aquaterra_guilds WHERE id = %s', gid) INTO n;
  RETURN n;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_electorate(pid int) RETURNS TABLE (voter text)
LANGUAGE plpgsql STABLE AS $fn$
DECLARE p aquaterra_gov_proposals; v_body text;
BEGIN
  SELECT * INTO p FROM aquaterra_gov_proposals WHERE id = pid;
  IF p.id IS NULL OR p.status <> 'voting' THEN RETURN; END IF;
  v_body := p.stages->p.stage->>'body';
  IF v_body = 'council' THEN RETURN QUERY SELECT * FROM aquaterra_gov_council_voters();
  ELSIF v_body = 'assembly' THEN RETURN QUERY SELECT * FROM aquaterra_gov_assembly_voters();
  ELSIF v_body = 'mayors' THEN
    RETURN QUERY SELECT mayor_email FROM aquaterra_districts
      WHERE merged_into IS NULL AND mayor_email IS NOT NULL AND mayor_term_ends > now();
  ELSIF v_body = 'district' THEN RETURN QUERY SELECT * FROM aquaterra_gov_district_voters(aquaterra_gov_scope(p.payload));
  ELSIF v_body = 'referendum' THEN
    RETURN QUERY SELECT * FROM aquaterra_gov_district_voters(CASE WHEN p.payload ? 'districts' THEN aquaterra_gov_scope(p.payload) END);
  ELSIF v_body = 'ballot' THEN
    IF p.payload->>'office' = 'council' THEN RETURN QUERY SELECT * FROM aquaterra_gov_assembly_voters();
    ELSIF p.payload->>'office' = 'guild' THEN RETURN QUERY SELECT * FROM aquaterra_gov_guild_voters((p.payload->>'guild')::int);
    ELSE RETURN QUERY SELECT * FROM aquaterra_gov_district_voters(aquaterra_gov_scope(p.payload)); END IF;
  END IF;
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_repeal(law_id int, how text) RETURNS text
LANGUAGE plpgsql AS $fn$
DECLARE l aquaterra_gov_laws;
BEGIN
  UPDATE aquaterra_gov_laws SET in_force = false, ended_at = now() WHERE id = law_id AND in_force RETURNING * INTO l;
  IF l.id IS NULL THEN RETURN 'The law was no longer in force.'; END IF;
  PERFORM aquaterra_gov_log_add('repealed', l.proposal_id, format('%s "%s" is repealed, %s.', CASE l.source WHEN 'founder' THEN 'Decision' ELSE 'Law #' || l.id END, l.title, how));
  RETURN format('Law #%s "%s" is repealed.', l.id, l.title);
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
    -- the newest law on a number is the only one in force
    UPDATE aquaterra_gov_laws SET in_force = false, ended_at = now() WHERE in_force AND param_key = p.payload->>'key';
    INSERT INTO aquaterra_gov_laws (proposal_id, kind, title, body, param_key) VALUES (pid, p.kind, p.title, p.body, p.payload->>'key');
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

CREATE OR REPLACE FUNCTION aquaterra_gov_office_title(payload jsonb) RETURNS text
LANGUAGE sql STABLE AS $fn$
  SELECT CASE payload->>'office'
    WHEN 'deputy' THEN 'Deputy for ' || aquaterra_gov_admin_name((payload->>'district')::int)
    WHEN 'mayor' THEN 'Mayor of ' || aquaterra_gov_admin_name((payload->>'district')::int)
    WHEN 'guild' THEN 'Deputy of the guild ' || COALESCE(aquaterra_gov_guild_name((payload->>'guild')::int), '?')
    WHEN 'council' THEN 'Council of First Light' END
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_seat_winner(p aquaterra_gov_proposals, e text) RETURNS void
LANGUAGE plpgsql AS $fn$
DECLARE days numeric; s int;
BEGIN
  IF p.payload->>'office' IN ('deputy', 'guild') THEN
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

CREATE OR REPLACE FUNCTION aquaterra_gov_tick(districts jsonb DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql AS $fn$
DECLARE r record; who text; added int := 0; seats_added int := 0; closed int := 0; elections int := 0; total int; dseats int; lots int; want_lots int; residents int; vacant int;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('aquaterra_gov_tick'));

  -- 1. new districts from the map; a district is never removed
  IF districts IS NOT NULL AND jsonb_typeof(districts) = 'array' THEN
    FOR r IN SELECT (x->>'id')::int AS id, x->>'name' AS name, COALESCE(x->>'biome', '') AS biome, COALESCE(x->>'land', '') AS land,
               COALESCE((x->>'capital')::boolean, false) AS capital
             FROM jsonb_array_elements(districts) x
             WHERE (x->>'id') ~ '^\d{1,5}\Z' AND length(COALESCE(x->>'name', '')) BETWEEN 1 AND 80 LOOP
      INSERT INTO aquaterra_districts (id, name, biome, land, capital) VALUES (r.id, r.name, r.biome, r.land, r.capital)
        ON CONFLICT (id) DO NOTHING;
      IF FOUND THEN
        added := added + 1;
        IF (SELECT count(*) FROM aquaterra_districts) > 1 AND EXISTS (SELECT 1 FROM aquaterra_gov_log WHERE kind = 'sync') THEN
          PERFORM aquaterra_gov_log_add('district', NULL, format('New district on the map: %s (%s). Its residents will get a Mayor at %s and an Assembly seat at %s.',
            r.name, r.land, aquaterra_gov_param('mayor_residents'), aquaterra_gov_param('district_seat_residents')));
        END IF;
        UPDATE aquaterra_gov_projects SET status = 'built', built_at = now()
          WHERE kind = 'new_district' AND status = 'approved' AND lower(payload->>'name') = lower(r.name);
      END IF;
    END LOOP;
    IF added > 0 AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_log WHERE kind = 'sync') THEN
      PERFORM aquaterra_gov_log_add('sync', NULL, format('The Commonwealth registered %s districts of the world map.', added));
    END IF;
  END IF;

  -- 1b. every named citizen without a home lives in the capital until they choose
  INSERT INTO aquaterra_residents (email, district_id, chosen)
    SELECT p.email, (SELECT id FROM aquaterra_districts WHERE capital ORDER BY id LIMIT 1), false
      FROM aquaterra_players p
     WHERE p.display_name IS NOT NULL AND EXISTS (SELECT 1 FROM aquaterra_districts WHERE capital)
       AND NOT EXISTS (SELECT 1 FROM aquaterra_residents h WHERE h.email = p.email)
    ON CONFLICT (email) DO NOTHING;

  -- 2. a district seat for every governing district that has enough residents
  FOR r IN SELECT d.id, d.name FROM aquaterra_districts d
           WHERE d.merged_into IS NULL AND aquaterra_gov_residents(d.id) >= aquaterra_gov_param('district_seat_residents')
             AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_seats s WHERE s.kind = 'district' AND s.district_id = d.id) LOOP
    INSERT INTO aquaterra_gov_seats (kind, district_id) VALUES ('district', r.id);
    seats_added := seats_added + 1;
    PERFORM aquaterra_gov_log_add('seat', NULL, format('%s reached %s residents and gains a seat in the Citizens'' Assembly.', aquaterra_gov_admin_name(r.id),
      aquaterra_gov_param('district_seat_residents')));
  END LOOP;
  -- seats of districts merged away end with their term
  DELETE FROM aquaterra_gov_seats s USING aquaterra_districts d
    WHERE s.kind = 'district' AND d.id = s.district_id AND d.merged_into IS NOT NULL AND (s.holder_email IS NULL OR s.term_ends < now());

  -- 3. the Assembly keeps 60% district seats, 20% guild, 20% by lot; at least 51 seats
  SELECT count(*) INTO dseats FROM aquaterra_gov_seats WHERE kind = 'district';
  total := GREATEST(51, ceil(dseats / 0.6))::int;
  want_lots := round(total * 0.2)::int;
  SELECT count(*) INTO lots FROM aquaterra_gov_seats WHERE kind = 'lot';
  SELECT count(*) INTO residents FROM aquaterra_residents;
  want_lots := LEAST(want_lots, floor(residents / aquaterra_gov_param('lot_residents_per_seat'))::int);
  WHILE lots < want_lots LOOP INSERT INTO aquaterra_gov_seats (kind) VALUES ('lot'); lots := lots + 1; END LOOP;
  FOR r IN SELECT id FROM aquaterra_gov_seats WHERE kind = 'lot' AND (holder_email IS NULL OR term_ends < now()) LOOP
    UPDATE aquaterra_gov_seats SET holder_email = (
        SELECT re.email FROM aquaterra_residents re JOIN aquaterra_players pl ON pl.email = re.email
        WHERE pl.display_name IS NOT NULL AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_seats s2 WHERE s2.holder_email = re.email AND (s2.term_ends IS NULL OR s2.term_ends > now()))
        ORDER BY random() LIMIT 1),
      term_ends = now() + aquaterra_gov_param('deputy_term_days') * interval '1 day'
      WHERE id = r.id RETURNING holder_email INTO who;
    IF who IS NOT NULL THEN
      PERFORM aquaterra_gov_log_add('seat', NULL, format('%s was drawn by lot for a seat in the Citizens'' Assembly.', aquaterra_gov_name(who)));
    ELSE
      UPDATE aquaterra_gov_seats SET term_ends = NULL WHERE kind = 'lot' AND holder_email IS NULL;
    END IF;
  END LOOP;

  -- 3b. a guild seat for every guild with enough members, largest guilds first, up to the share kept for guilds.
  -- The members elect their deputy. A deputy who leaves the guild leaves the seat; a closed guild loses it at once,
  -- a guild that became too small at the end of the term.
  UPDATE aquaterra_gov_seats s SET holder_email = NULL, term_ends = NULL
    WHERE s.kind = 'guild' AND s.holder_email IS NOT NULL AND (s.term_ends < now() OR NOT EXISTS (SELECT 1 FROM aquaterra_gov_guild_voters(s.guild_id) v WHERE v.voter = s.holder_email));
  FOR r IN DELETE FROM aquaterra_gov_seats s WHERE s.kind = 'guild' AND (NOT EXISTS (SELECT 1 FROM aquaterra_gov_guilds() g WHERE g.id = s.guild_id)
      OR (s.holder_email IS NULL AND (SELECT g.members FROM aquaterra_gov_guilds() g WHERE g.id = s.guild_id) < aquaterra_gov_param('guild_seat_members'))) RETURNING s.id, s.guild_id LOOP
    UPDATE aquaterra_gov_proposals SET status = 'closed', outcome = 'The guild no longer has a seat.', closed_at = now(), stage_ends = NULL
      WHERE kind = 'election' AND status = 'voting' AND payload->>'office' = 'guild' AND (payload->>'seat')::int = r.id;
    PERFORM aquaterra_gov_log_add('seat', NULL, format('The guild %s no longer has a seat in the Citizens'' Assembly.', COALESCE(aquaterra_gov_guild_name(r.guild_id), '?')));
  END LOOP;
  SELECT count(*) INTO lots FROM aquaterra_gov_seats WHERE kind = 'guild';
  FOR r IN SELECT g.id, g.name, g.members FROM aquaterra_gov_guilds() g WHERE g.members >= aquaterra_gov_param('guild_seat_members')
             AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_seats s WHERE s.kind = 'guild' AND s.guild_id = g.id)
           ORDER BY g.members DESC, g.id LIMIT GREATEST(0, round(total * 0.2)::int - lots) LOOP
    INSERT INTO aquaterra_gov_seats (kind, guild_id) VALUES ('guild', r.id);
    seats_added := seats_added + 1;
    PERFORM aquaterra_gov_log_add('seat', NULL, format('The guild %s has %s members and gains a seat in the Citizens'' Assembly.', r.name, r.members));
  END LOOP;

  -- 4. close stages whose time is up or whose result is already certain
  FOR r IN SELECT id, kind, stage FROM aquaterra_gov_proposals WHERE status = 'voting' ORDER BY id LOOP
    IF (SELECT stage_ends <= now() FROM aquaterra_gov_proposals WHERE id = r.id)
       OR (r.kind <> 'election' AND (aquaterra_gov_tally(r.id, r.stage)->>'decided')::boolean) THEN
      PERFORM aquaterra_gov_close_stage(r.id); closed := closed + 1;
    END IF;
  END LOOP;
  -- petitions that did not gather signatures in time
  FOR r IN SELECT id, title FROM aquaterra_gov_proposals WHERE status = 'signatures' AND stage_ends <= now() LOOP
    UPDATE aquaterra_gov_proposals SET status = 'expired', outcome = 'Not enough signatures in time.', closed_at = now(), stage_ends = NULL WHERE id = r.id;
    PERFORM aquaterra_gov_log_add('expired', r.id, format('"%s" did not gather enough signatures.', r.title));
  END LOOP;
  -- NICS AI never misses a Council vote
  FOR r IN SELECT id FROM aquaterra_gov_proposals WHERE status = 'voting' AND stages->stage->>'body' = 'council' LOOP
    PERFORM aquaterra_gov_nics_vote(r.id);
  END LOOP;

  -- 5. elections for empty or ending offices (one at a time per office, a day apart after a failed one)
  FOR r IN SELECT s.id, s.district_id FROM aquaterra_gov_seats s JOIN aquaterra_districts d ON d.id = s.district_id
           WHERE s.kind = 'district' AND d.merged_into IS NULL AND (s.holder_email IS NULL OR s.term_ends < now() + interval '7 days')
             AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_proposals p WHERE p.kind = 'election' AND p.payload->>'office' = 'deputy'
               AND (p.payload->>'seat')::int = s.id AND (p.status = 'voting' OR p.closed_at > now() - interval '1 day')) LOOP
    PERFORM aquaterra_gov_open_election(jsonb_build_object('office', 'deputy', 'seat', r.id, 'district', r.district_id)); elections := elections + 1;
  END LOOP;
  FOR r IN SELECT s.id, s.guild_id FROM aquaterra_gov_seats s
           WHERE s.kind = 'guild' AND (s.holder_email IS NULL OR s.term_ends < now() + interval '7 days')
             AND (SELECT g.members FROM aquaterra_gov_guilds() g WHERE g.id = s.guild_id) >= aquaterra_gov_param('guild_seat_members')
             AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_proposals p WHERE p.kind = 'election' AND p.payload->>'office' = 'guild'
               AND (p.payload->>'seat')::int = s.id AND (p.status = 'voting' OR p.closed_at > now() - interval '1 day')) LOOP
    PERFORM aquaterra_gov_open_election(jsonb_build_object('office', 'guild', 'seat', r.id, 'guild', r.guild_id)); elections := elections + 1;
  END LOOP;
  FOR r IN SELECT d.id FROM aquaterra_districts d
           WHERE d.merged_into IS NULL AND aquaterra_gov_residents(d.id) >= aquaterra_gov_param('mayor_residents')
             AND (d.mayor_email IS NULL OR d.mayor_term_ends < now() + interval '7 days')
             AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_proposals p WHERE p.kind = 'election' AND p.payload->>'office' = 'mayor'
               AND (p.payload->>'district')::int = d.id AND (p.status = 'voting' OR p.closed_at > now() - interval '1 day')) LOOP
    PERFORM aquaterra_gov_open_election(jsonb_build_object('office', 'mayor', 'district', r.id)); elections := elections + 1;
  END LOOP;
  SELECT count(*) INTO vacant FROM generate_series(4, 11) g
    WHERE NOT EXISTS (SELECT 1 FROM aquaterra_council c WHERE c.seat = g AND c.email IS NOT NULL AND (c.term_ends IS NULL OR c.term_ends > now() + interval '7 days'));
  IF vacant > 0 AND residents >= aquaterra_gov_param('council_election_residents')
     AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_proposals p WHERE p.kind = 'election' AND p.payload->>'office' = 'council'
       AND (p.status = 'voting' OR p.closed_at > now() - interval '1 day')) THEN
    PERFORM aquaterra_gov_open_election(jsonb_build_object('office', 'council', 'seats', vacant)); elections := elections + 1;
  END IF;
  -- terms that ended
  DELETE FROM aquaterra_council WHERE seat > 3 AND term_ends < now();
  -- a permanent member's name follows the citizen name they chose at sign-in
  UPDATE aquaterra_council c SET name = p.display_name
    FROM aquaterra_players p
   WHERE c.email = p.email AND c.kind = 'human' AND c.term_ends IS NULL AND p.display_name IS NOT NULL AND c.name IS DISTINCT FROM p.display_name;
  UPDATE aquaterra_districts SET mayor_email = NULL, mayor_term_ends = NULL WHERE mayor_term_ends < now();
  UPDATE aquaterra_gov_seats SET holder_email = NULL, term_ends = NULL WHERE kind = 'district' AND term_ends < now();
  UPDATE aquaterra_gov_directorate SET holder_email = NULL, term_ends = NULL WHERE term_ends < now();

  PERFORM aquaterra_gov_collect_land_tax();

  RETURN jsonb_build_object('districtsAdded', added, 'seatsAdded', seats_added, 'stagesClosed', closed, 'electionsOpened', elections);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_public_payload(p aquaterra_gov_proposals) RETURNS jsonb
LANGUAGE sql STABLE AS $fn$
  SELECT (p.payload - 'email')
    || CASE WHEN p.payload ? 'district' THEN jsonb_build_object('districtName', aquaterra_gov_admin_name((p.payload->>'district')::int)) ELSE '{}'::jsonb END
    || CASE WHEN p.payload ? 'into' THEN jsonb_build_object('intoName', aquaterra_gov_admin_name((p.payload->>'into')::int)) ELSE '{}'::jsonb END
    || CASE WHEN p.payload ? 'key' THEN jsonb_build_object('label', (SELECT label FROM aquaterra_gov_params WHERE key = p.payload->>'key'),
         'current', aquaterra_gov_param(p.payload->>'key')) ELSE '{}'::jsonb END
    || CASE WHEN p.payload ? 'guild' THEN jsonb_build_object('guildName', aquaterra_gov_guild_name((p.payload->>'guild')::int)) ELSE '{}'::jsonb END
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_state() RETURNS jsonb
LANGUAGE plpgsql STABLE AS $fn$
DECLARE dseats int; total int; filled int;
BEGIN
  SELECT count(*) INTO dseats FROM aquaterra_gov_seats WHERE kind = 'district';
  total := GREATEST(51, ceil(dseats / 0.6))::int;
  SELECT count(*) INTO filled FROM aquaterra_gov_council_voters();
  RETURN jsonb_build_object('ok', true,
    'citizens', (SELECT count(*) FROM aquaterra_players),
    'residents', (SELECT count(*) FROM aquaterra_residents),
    'districts', (SELECT count(*) FROM aquaterra_districts WHERE merged_into IS NULL),
    'council', jsonb_build_object('seats', 11, 'filled', filled, 'need', GREATEST(1, ceil(filled * 7 / 11.0))::int,
      'members', COALESCE((SELECT jsonb_agg(jsonb_build_object('seat', c.seat, 'name', COALESCE(pl.display_name, c.name), 'title', c.title, 'kind', c.kind,
         'joinedAt', c.joined_at, 'termEnds', c.term_ends) ORDER BY c.seat)
        FROM aquaterra_council c LEFT JOIN aquaterra_players pl ON pl.email = c.email
        WHERE c.kind = 'ai' OR (c.email IS NOT NULL AND (c.term_ends IS NULL OR c.term_ends > now()))), '[]'::jsonb)),
    'assembly', jsonb_build_object('total', total, 'districtSeats', total - 2 * round(total * 0.2)::int, 'districtSeatsOpen', dseats,
      'guildSeats', round(total * 0.2)::int, 'guildSeatsOpen', (SELECT count(*) FROM aquaterra_gov_seats WHERE kind = 'guild'),
      'guildSeatMembers', aquaterra_gov_param('guild_seat_members'), 'lotSeats', round(total * 0.2)::int, 'lotDrawn', (SELECT count(*) FROM aquaterra_gov_seats WHERE kind = 'lot' AND holder_email IS NOT NULL),
      'seated', aquaterra_gov_deputies(), 'founding', aquaterra_gov_founding(), 'foundingUntil', aquaterra_gov_param('founding_deputies'),
      'members', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', aquaterra_gov_name(s.holder_email), 'kind', s.kind,
         'district', CASE WHEN s.district_id IS NOT NULL THEN aquaterra_gov_admin_name(s.district_id) END, 'guild', aquaterra_gov_guild_name(s.guild_id), 'termEnds', s.term_ends) ORDER BY s.kind, s.id)
        FROM aquaterra_gov_seats s WHERE s.holder_email IS NOT NULL), '[]'::jsonb)),
    'directorate', (SELECT jsonb_agg(jsonb_build_object('post', d.post, 'title', d.title,
        'holder', CASE WHEN d.holder_email IS NOT NULL AND d.term_ends > now() THEN aquaterra_gov_name(d.holder_email) END, 'termEnds', d.term_ends)
        ORDER BY array_position(ARRAY['president', 'treasury', 'works', 'civic'], d.post)) FROM aquaterra_gov_directorate d),
    'mayors', (SELECT count(*) FROM aquaterra_districts WHERE merged_into IS NULL AND mayor_email IS NOT NULL AND mayor_term_ends > now()),
    'treasury', aquaterra_gov_treasury(),
    'ledgerLive', to_regprocedure('aquaterra_tide_transfer(text,text,bigint,text,text)') IS NOT NULL,
    'signaturesNeeded', aquaterra_gov_signatures_needed(),
    'open', (SELECT count(*) FROM aquaterra_gov_proposals WHERE status IN ('voting', 'signatures')),
    'params', (SELECT jsonb_agg(jsonb_build_object('key', key, 'value', value, 'min', min_value, 'max', max_value, 'label', label, 'updatedAt', updated_at) ORDER BY key)
      FROM aquaterra_gov_params));
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov_me(me text) RETURNS jsonb
LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('ok', true,
    'name', (SELECT display_name FROM aquaterra_players WHERE email = me),
    'home', (SELECT jsonb_build_object('district', r.district_id, 'name', d.name, 'governedBy', aquaterra_gov_admin_name(d.id), 'since', r.since, 'chosen', r.chosen,
        'canMoveAt', CASE WHEN r.chosen THEN r.since + aquaterra_gov_param('residence_change_days') * interval '1 day' END)
      FROM aquaterra_residents r JOIN aquaterra_districts d ON d.id = r.district_id WHERE r.email = me),
    'offices', COALESCE((SELECT jsonb_agg(o) FROM (
        SELECT jsonb_build_object('office', 'council', 'title', title, 'seat', seat, 'termEnds', term_ends) AS o FROM aquaterra_council
          WHERE email = me AND (term_ends IS NULL OR term_ends > now())
        UNION ALL SELECT jsonb_build_object('office', 'deputy', 'seat', id, 'kind', kind,
            'title', CASE WHEN district_id IS NOT NULL THEN 'Deputy for ' || aquaterra_gov_admin_name(district_id) WHEN kind = 'guild' THEN 'Deputy of the guild ' || COALESCE(aquaterra_gov_guild_name(guild_id), '?') ELSE 'Deputy (drawn by lot)' END, 'termEnds', term_ends)
          FROM aquaterra_gov_seats WHERE holder_email = me AND (term_ends IS NULL OR term_ends > now())
        UNION ALL SELECT jsonb_build_object('office', 'mayor', 'title', 'Mayor of ' || aquaterra_gov_admin_name(id), 'district', id, 'termEnds', mayor_term_ends)
          FROM aquaterra_districts WHERE mayor_email = me AND mayor_term_ends > now()
        UNION ALL SELECT jsonb_build_object('office', 'director', 'title', title, 'post', post, 'termEnds', term_ends)
          FROM aquaterra_gov_directorate WHERE holder_email = me AND term_ends > now()) x), '[]'::jsonb),
    'acting', COALESCE((SELECT jsonb_agg(post) FROM aquaterra_gov_directorate d WHERE aquaterra_gov_can_act(me, d.post)), '[]'::jsonb),
    'official', aquaterra_gov_official(me),
    'toVote', (SELECT count(*) FROM aquaterra_gov_proposals p WHERE p.status = 'voting' AND p.stages->p.stage->>'body' <> 'nomination'
        AND EXISTS (SELECT 1 FROM aquaterra_gov_electorate(p.id) WHERE voter = me)
        AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_votes v WHERE v.proposal_id = p.id AND v.stage = p.stage AND v.voter = me)))
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_gov(req jsonb) RETURNS jsonb
LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action';
  me text;
  p aquaterra_gov_proposals;
  pid int; n int; payload jsonb; err text; t jsonb; e text; line aquaterra_gov_budget; amount bigint; d int;
BEGIN
  IF req ? 'session' THEN me := aquaterra_gov_session(req->>'session'); END IF;

  -- public reading
  IF act = 'state' THEN RETURN aquaterra_gov_state(); END IF;
  IF act = 'districts' THEN
    RETURN jsonb_build_object('ok', true, 'seatAt', aquaterra_gov_param('district_seat_residents'), 'mayorAt', aquaterra_gov_param('mayor_residents'),
      'districts', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', d.id, 'name', d.name, 'land', d.land, 'biome', d.biome, 'capital', d.capital,
        'governedBy', CASE WHEN d.merged_into IS NOT NULL THEN aquaterra_gov_admin_name(d.id) END,
        'adminName', d.admin_name,
        'residents', (SELECT count(*) FROM aquaterra_residents r WHERE r.district_id = d.id),
        'totalResidents', CASE WHEN d.merged_into IS NULL THEN aquaterra_gov_residents(d.id) END,
        'mayor', CASE WHEN d.mayor_email IS NOT NULL AND d.mayor_term_ends > now() THEN aquaterra_gov_name(d.mayor_email) END,
        'seat', (SELECT jsonb_build_object('id', s.id, 'holder', CASE WHEN s.holder_email IS NOT NULL THEN aquaterra_gov_name(s.holder_email) END, 'termEnds', s.term_ends)
          FROM aquaterra_gov_seats s WHERE s.kind = 'district' AND s.district_id = d.id)) ORDER BY d.id) FROM aquaterra_districts d), '[]'::jsonb));
  END IF;
  IF act = 'proposals' THEN
    RETURN jsonb_build_object('ok', true, 'proposals', COALESCE((SELECT jsonb_agg(aquaterra_gov_proposal_json(x.id, me, true) ORDER BY x.ord, x.id DESC) FROM (
      SELECT id, CASE WHEN status IN ('voting', 'signatures') THEN 0 ELSE 1 END AS ord FROM aquaterra_gov_proposals
      WHERE CASE COALESCE(req->>'filter', 'open')
        WHEN 'open' THEN status IN ('voting', 'signatures')
        WHEN 'closed' THEN status NOT IN ('voting', 'signatures')
        WHEN 'mine' THEN author_email = me
        WHEN 'elections' THEN kind = 'election'
        WHEN 'all' THEN true
        ELSE status = 'voting' AND stages->stage->>'body' = req->>'filter' END
      ORDER BY CASE WHEN status IN ('voting', 'signatures') THEN 0 ELSE 1 END, id DESC LIMIT 100) x), '[]'::jsonb));
  END IF;
  IF act = 'proposal' THEN
    IF NOT COALESCE(req->>'id', '') ~ '^\d{1,9}\Z' THEN RETURN aquaterra_gov_err('not_found'); END IF;
    t := aquaterra_gov_proposal_json((req->>'id')::int, me, true);
    RETURN CASE WHEN t IS NULL THEN aquaterra_gov_err('not_found') ELSE jsonb_build_object('ok', true, 'proposal', t) END;
  END IF;
  IF act = 'log' THEN
    RETURN jsonb_build_object('ok', true, 'entries', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', id, 'at', at, 'kind', kind, 'proposal', proposal_id, 'text', text) ORDER BY id DESC)
      FROM (SELECT * FROM aquaterra_gov_log WHERE (req->>'before') IS NULL OR id < (NULLIF(regexp_replace(req->>'before', '\D', '', 'g'), ''))::bigint
            ORDER BY id DESC LIMIT 100) l), '[]'::jsonb));
  END IF;
  IF act = 'laws' THEN
    RETURN jsonb_build_object('ok', true,
      'laws', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', l.id, 'proposal', l.proposal_id, 'kind', l.kind, 'title', l.title, 'body', l.body,
        'inForce', l.in_force, 'enactedAt', l.enacted_at, 'endedAt', l.ended_at, 'source', l.source, 'code', l.code, 'key', l.param_key,
        'value', CASE WHEN l.param_key IS NOT NULL AND l.in_force THEN aquaterra_gov_param(l.param_key) ELSE (p2.payload->>'value')::numeric END)
        ORDER BY l.enacted_at DESC, l.id DESC) FROM aquaterra_gov_laws l LEFT JOIN aquaterra_gov_proposals p2 ON p2.id = l.proposal_id AND p2.kind = 'set_param'), '[]'::jsonb),
      'projects', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', pr.id, 'proposal', pr.proposal_id, 'kind', pr.kind, 'title', pr.title, 'status', pr.status,
        'district', CASE WHEN pr.payload ? 'district' THEN aquaterra_gov_admin_name((pr.payload->>'district')::int) END,
        'floors', pr.payload->'floors', 'address', pr.payload->'address', 'approvedAt', pr.approved_at, 'builtAt', pr.built_at) ORDER BY pr.id DESC) FROM aquaterra_gov_projects pr), '[]'::jsonb),
      'budget', COALESCE((SELECT jsonb_agg(jsonb_build_object('id', b.id, 'proposal', b.proposal_id, 'purpose', b.purpose, 'allocated', b.allocated, 'spent', b.spent,
        'district', CASE WHEN b.district_id IS NOT NULL THEN aquaterra_gov_admin_name(b.district_id) END, 'createdAt', b.created_at) ORDER BY b.id DESC) FROM aquaterra_gov_budget b), '[]'::jsonb),
      'treasury', aquaterra_gov_treasury(),
      'taxes', COALESCE((SELECT jsonb_agg(jsonb_build_object('kind', kind, 'at', at, 'collected', collected, 'payers', payers) ORDER BY id DESC)
        FROM (SELECT * FROM aquaterra_gov_tax_runs ORDER BY id DESC LIMIT 12) tr), '[]'::jsonb));
  END IF;

  -- everything below needs a citizen
  IF me IS NULL THEN RETURN aquaterra_gov_err('session'); END IF;

  IF act = 'me' THEN RETURN aquaterra_gov_me(me); END IF;

  IF act = 'set_residence' THEN
    -- skip: the citizen did not choose at sign-up and lives in the capital until they do
    IF COALESCE((req->>'skip')::boolean, false) THEN
      INSERT INTO aquaterra_residents (email, district_id, chosen)
        SELECT me, id, false FROM aquaterra_districts WHERE capital ORDER BY id LIMIT 1
        ON CONFLICT (email) DO NOTHING;
      RETURN aquaterra_gov_me(me);
    END IF;
    IF NOT COALESCE(req->>'district', '') ~ '^\d{1,5}\Z' OR NOT EXISTS (SELECT 1 FROM aquaterra_districts WHERE id = (req->>'district')::int) THEN
      RETURN aquaterra_gov_err('district'); END IF;
    IF EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me AND chosen AND since > now() - aquaterra_gov_param('residence_change_days') * interval '1 day')
       AND NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = me AND role = 'founder') THEN
      RETURN aquaterra_gov_err('cooldown'); END IF;
    IF EXISTS (SELECT 1 FROM aquaterra_districts WHERE mayor_email = me AND mayor_term_ends > now())
       OR EXISTS (SELECT 1 FROM aquaterra_gov_seats WHERE holder_email = me AND kind = 'district' AND term_ends > now()) THEN
      RETURN aquaterra_gov_err('office'); END IF;
    INSERT INTO aquaterra_residents (email, district_id, chosen) VALUES (me, (req->>'district')::int, true)
      ON CONFLICT (email) DO UPDATE SET district_id = EXCLUDED.district_id, since = now(), chosen = true;
    RETURN aquaterra_gov_me(me);
  END IF;

  IF act = 'propose' THEN
    IF (SELECT display_name FROM aquaterra_players WHERE email = me) IS NULL THEN RETURN aquaterra_gov_err('no_name'); END IF;
    IF NOT EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me) THEN RETURN aquaterra_gov_err('no_home'); END IF;
    IF (SELECT count(*) FROM aquaterra_gov_proposals WHERE author_email = me AND status IN ('voting', 'signatures')) >= aquaterra_gov_param('max_open_proposals')
       AND NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = me AND role = 'founder') THEN RETURN aquaterra_gov_err('too_many'); END IF;
    SELECT c.payload, c.err INTO payload, err FROM aquaterra_gov_check(req->>'kind', req->>'title', req->>'body', COALESCE(req->'payload', '{}'::jsonb)) c;
    IF err IS NOT NULL THEN RETURN aquaterra_gov_err(err); END IF;
    INSERT INTO aquaterra_gov_proposals (kind, title, body, payload, author_email, status, stages, stage_ends)
      VALUES (req->>'kind', btrim(req->>'title'), btrim(COALESCE(req->>'body', '')), payload, me, 'signatures', aquaterra_gov_pipeline(req->>'kind'),
        now() + aquaterra_gov_param('signature_days') * interval '1 day')
      RETURNING id INTO pid;
    INSERT INTO aquaterra_gov_signatures (proposal_id, email) VALUES (pid, me);
    IF aquaterra_gov_official(me) OR aquaterra_gov_signatures_needed() <= 1 THEN
      PERFORM aquaterra_gov_log_add('proposed', pid, format('%s proposed "%s".', aquaterra_gov_name(me), btrim(req->>'title')));
      PERFORM aquaterra_gov_open_stage(pid, 0);
    ELSE
      PERFORM aquaterra_gov_log_add('proposed', pid, format('%s started a citizens'' petition: "%s". It needs %s signatures.', aquaterra_gov_name(me),
        btrim(req->>'title'), aquaterra_gov_signatures_needed()));
    END IF;
    RETURN jsonb_build_object('ok', true, 'proposal', aquaterra_gov_proposal_json(pid, me, true));
  END IF;

  -- actions on one proposal
  IF act IN ('sign', 'withdraw', 'vote', 'stand') THEN
    IF NOT COALESCE(req->>'id', '') ~ '^\d{1,9}\Z' THEN RETURN aquaterra_gov_err('not_found'); END IF;
    SELECT * INTO p FROM aquaterra_gov_proposals WHERE id = (req->>'id')::int FOR UPDATE;
    IF p.id IS NULL THEN RETURN aquaterra_gov_err('not_found'); END IF;

    IF act = 'sign' THEN
      IF p.status <> 'signatures' THEN RETURN aquaterra_gov_err('closed'); END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me) THEN RETURN aquaterra_gov_err('no_home'); END IF;
      INSERT INTO aquaterra_gov_signatures (proposal_id, email) VALUES (p.id, me) ON CONFLICT DO NOTHING;
      SELECT count(*) INTO n FROM aquaterra_gov_signatures WHERE proposal_id = p.id;
      IF n >= aquaterra_gov_signatures_needed() THEN
        PERFORM aquaterra_gov_log_add('proposed', p.id, format('"%s" gathered %s signatures and goes to a vote.', p.title, n));
        PERFORM aquaterra_gov_open_stage(p.id, 0);
      END IF;
    ELSIF act = 'withdraw' THEN
      IF p.author_email <> me THEN RETURN aquaterra_gov_err('forbidden'); END IF;
      IF p.status <> 'signatures' AND NOT (p.status = 'voting' AND p.stage = 0
          AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_votes WHERE proposal_id = p.id AND voter <> 'nics-ai')) THEN RETURN aquaterra_gov_err('closed'); END IF;
      UPDATE aquaterra_gov_proposals SET status = 'withdrawn', outcome = 'Withdrawn by the author.', closed_at = now(), stage_ends = NULL WHERE id = p.id;
      PERFORM aquaterra_gov_log_add('withdrawn', p.id, format('"%s" was withdrawn by its author.', p.title));
    ELSIF act = 'stand' THEN
      IF p.kind <> 'election' OR p.status <> 'voting' OR p.stage <> 0 THEN RETURN aquaterra_gov_err('closed'); END IF;
      IF (SELECT display_name FROM aquaterra_players WHERE email = me) IS NULL THEN RETURN aquaterra_gov_err('no_name'); END IF;
      IF p.payload->>'office' IN ('deputy', 'mayor') AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_district_voters(aquaterra_gov_scope(p.payload)) WHERE voter = me) THEN
        RETURN aquaterra_gov_err('not_eligible'); END IF;
      IF p.payload->>'office' = 'guild' AND NOT EXISTS (SELECT 1 FROM aquaterra_gov_guild_voters((p.payload->>'guild')::int) WHERE voter = me) THEN
        RETURN aquaterra_gov_err('not_eligible'); END IF;
      IF p.payload->>'office' = 'council' AND (NOT EXISTS (SELECT 1 FROM aquaterra_residents WHERE email = me)
          OR EXISTS (SELECT 1 FROM aquaterra_council WHERE email = me AND (term_ends IS NULL OR term_ends > now() + interval '7 days'))) THEN
        RETURN aquaterra_gov_err('not_eligible'); END IF;
      IF p.payload->>'office' IN ('deputy', 'guild') AND EXISTS (SELECT 1 FROM aquaterra_gov_seats WHERE holder_email = me AND id <> (p.payload->>'seat')::int AND term_ends > now()) THEN
        RETURN aquaterra_gov_err('not_eligible'); END IF;
      INSERT INTO aquaterra_gov_candidates (proposal_id, email, statement) VALUES (p.id, me, left(btrim(COALESCE(req->>'statement', '')), 280))
        ON CONFLICT (proposal_id, email) DO UPDATE SET statement = EXCLUDED.statement;
      PERFORM aquaterra_gov_log_add('candidate', p.id, format('%s stands as a candidate. %s.', aquaterra_gov_name(me), p.title));
    ELSIF act = 'vote' THEN
      IF p.status <> 'voting' OR p.stages->p.stage->>'body' = 'nomination' THEN RETURN aquaterra_gov_err('closed'); END IF;
      IF NOT EXISTS (SELECT 1 FROM aquaterra_gov_electorate(p.id) WHERE voter = me) THEN RETURN aquaterra_gov_err('not_eligible'); END IF;
      IF p.kind = 'election' THEN
        SELECT c.email INTO e FROM (SELECT email, row_number() OVER (ORDER BY at) AS n FROM aquaterra_gov_candidates WHERE proposal_id = p.id) c
          WHERE c.n::text = req->>'choice';
        IF e IS NULL THEN RETURN aquaterra_gov_err('choice'); END IF;
      ELSE
        IF COALESCE(req->>'choice', '') NOT IN ('yes', 'no', 'abstain') THEN RETURN aquaterra_gov_err('choice'); END IF;
        e := req->>'choice';
      END IF;
      INSERT INTO aquaterra_gov_votes (proposal_id, stage, voter, choice, reason)
        VALUES (p.id, p.stage, me, e, NULLIF(left(btrim(COALESCE(req->>'reason', '')), 280), ''))
        ON CONFLICT (proposal_id, stage, voter) DO UPDATE SET choice = EXCLUDED.choice, reason = EXCLUDED.reason, at = now();
      -- a stage whose result is already certain closes at once
      IF p.kind <> 'election' AND (aquaterra_gov_tally(p.id, p.stage)->>'decided')::boolean THEN PERFORM aquaterra_gov_close_stage(p.id); END IF;
    END IF;
    RETURN jsonb_build_object('ok', true, 'proposal', aquaterra_gov_proposal_json(p.id, me, true));
  END IF;

  -- the Directorate at work
  IF act = 'disburse' THEN
    IF NOT aquaterra_gov_can_act(me, 'treasury') THEN RETURN aquaterra_gov_err('forbidden'); END IF;
    IF NOT COALESCE(req->>'line', '') ~ '^\d{1,9}\Z' OR NOT COALESCE(req->>'amount', '') ~ '^\d{1,10}\Z' THEN RETURN aquaterra_gov_err('amount'); END IF;
    SELECT * INTO line FROM aquaterra_gov_budget WHERE id = (req->>'line')::int FOR UPDATE;
    amount := (req->>'amount')::bigint;
    IF line.id IS NULL THEN RETURN aquaterra_gov_err('not_found'); END IF;
    IF amount < 1 OR amount > line.allocated - line.spent THEN RETURN aquaterra_gov_err('funds'); END IF;
    e := aquaterra_gov_find(req->>'to');
    IF e IS NULL THEN RETURN aquaterra_gov_err('citizen'); END IF;
    -- nobody pays budget money to themselves: another official (or the Founder) has to do it
    IF e = me AND NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = me AND role = 'founder') THEN RETURN aquaterra_gov_err('forbidden'); END IF;
    IF to_regprocedure('aquaterra_tide_transfer(text,text,bigint,text,text)') IS NULL THEN RETURN aquaterra_gov_err('ledger'); END IF;
    BEGIN
      PERFORM aquaterra_gov_pay('state:budget:' || line.id, e, amount, left('State payment: ' || line.purpose || COALESCE(' - ' || NULLIF(btrim(req->>'memo'), ''), ''), 200), 'gov:pay:' || line.id || ':' || md5(e || now()::text));
    EXCEPTION WHEN OTHERS THEN RETURN aquaterra_gov_err('funds');
    END;
    UPDATE aquaterra_gov_budget SET spent = spent + amount WHERE id = line.id;
    PERFORM aquaterra_gov_log_add('payment', line.proposal_id, format('The Treasury paid %s TIDE to %s from budget line %s "%s".%s', amount, aquaterra_gov_name(e), line.id, line.purpose,
      COALESCE(' ' || NULLIF(left(btrim(req->>'memo'), 120), ''), '')));
    RETURN jsonb_build_object('ok', true);
  END IF;
  IF act = 'mark_built' THEN
    IF NOT aquaterra_gov_can_act(me, 'works') THEN RETURN aquaterra_gov_err('forbidden'); END IF;
    UPDATE aquaterra_gov_projects SET status = 'built', built_at = now()
      WHERE id = NULLIF(regexp_replace(COALESCE(req->>'project', ''), '\D', '', 'g'), '')::int AND status = 'approved' RETURNING proposal_id INTO pid;
    IF pid IS NULL THEN RETURN aquaterra_gov_err('not_found'); END IF;
    PERFORM aquaterra_gov_log_add('built', pid, format('Works completed: "%s".', (SELECT title FROM aquaterra_gov_proposals WHERE id = pid)));
    RETURN jsonb_build_object('ok', true);
  END IF;
  IF act = 'repeal_law' THEN
    IF NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = me AND role = 'founder') THEN RETURN aquaterra_gov_err('forbidden'); END IF;
    IF NOT COALESCE(req->>'law', '') ~ '^\d{1,6}\Z' OR NOT EXISTS (SELECT 1 FROM aquaterra_gov_laws WHERE id = (req->>'law')::int AND in_force AND kind IN ('resolution', 'strategy', 'founder'))
      THEN RETURN aquaterra_gov_err('law'); END IF;
    RETURN jsonb_build_object('ok', true, 'outcome', aquaterra_gov_repeal((req->>'law')::int, 'by the Founder'));
  END IF;
  -- a decision of the Founder goes into the statute book at once and is marked as such
  IF act = 'founder_law' THEN
    IF NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = me AND role = 'founder') THEN RETURN aquaterra_gov_err('forbidden'); END IF;
    IF length(btrim(COALESCE(req->>'title', ''))) NOT BETWEEN 5 AND 120 THEN RETURN aquaterra_gov_err('title'); END IF;
    IF length(btrim(COALESCE(req->>'body', ''))) NOT BETWEEN 20 AND 4000 THEN RETURN aquaterra_gov_err('body'); END IF;
    INSERT INTO aquaterra_gov_laws (kind, title, body, source) VALUES ('founder', btrim(req->>'title'), btrim(req->>'body'), 'founder');
    PERFORM aquaterra_gov_log_add('founder', NULL, format('Decision of the Founder: "%s".', btrim(req->>'title')));
    RETURN jsonb_build_object('ok', true);
  END IF;
  IF act = 'announce' THEN
    IF NOT (aquaterra_gov_can_act(me, 'civic') OR aquaterra_gov_can_act(me, 'president')) THEN RETURN aquaterra_gov_err('forbidden'); END IF;
    IF length(btrim(COALESCE(req->>'text', ''))) NOT BETWEEN 10 AND 500 THEN RETURN aquaterra_gov_err('body'); END IF;
    PERFORM aquaterra_gov_log_add('notice', NULL, format('Notice from %s: %s', aquaterra_gov_name(me), btrim(req->>'text')));
    RETURN jsonb_build_object('ok', true);
  END IF;

  RETURN aquaterra_gov_err('action');
END $fn$;

-- AquaTerra: decisions of the Founder in the statute book (Alexander, 2026-12-22). One-off, safe to run again.
-- Run after schema.sql, functions.sql and api.sql. The game shows a decision with a code in the language of the player
-- (src/game/state/codex.ts); the text here is what the API, the journal and NICS AI read.
-- Only decisions he really made are listed. farm_rest sets a number that citizens can change by vote: then the new
-- law takes its place.

INSERT INTO aquaterra_gov_laws (code, kind, source, title, body, param_key, enacted_at)
SELECT x.code, 'founder', 'founder', x.title, x.body, x.param_key, x.at::timestamptz FROM (VALUES
  ('first_field', 'A reward for the first field',
   'Every resident who plants a first field receives 200 TIDE from the Reserve, once.', NULL, '2026-12-21 22:36+00'),
  ('farm_growth', 'Farms that grow',
   'A field that borders other fields of the same farm gives a larger harvest. Farmers may grow rare crops and receive harvest orders every day.', NULL, '2026-12-21 23:44+00'),
  ('farm_rest', 'Farms work without workers',
   'A farm without workers still brings in most of its harvest, so a newcomer can live from the land.', 'farm_base_pct', '2026-12-22 00:46+00'),
  ('storm_goal', 'Storms count those who are here',
   'The goal of a storm depends on the residents who come back to the game, not on everyone who ever signed up.', NULL, '2026-12-22 00:46+00'),
  ('council_votes', 'No law without the Council',
   'A law voted by the citizens takes effect only when the Council has voted for it as well. Silence is not consent.', NULL, '2026-12-22 00:54+00')
) x(code, title, body, param_key, at)
ON CONFLICT (code) DO NOTHING;
