-- AquaTerra personal push events (1.5.0, approved by Alexander 2026-12-20). One-off migration, safe to run again.
-- Run AFTER push.sql, chest.sql. aquaterra_push_due() (every 2 minutes from n8n [78 OPS] AquaTerra Push Sender)
-- also calls aquaterra_push_events(last): only residents with a registered device, texts in their language
-- live in the sender (kinds built, income, boat_back, harvest, chest).
--   built     - a building of mine finished construction since the last run
--   boat_back - a fishing trip of mine ended and the catch is not hauled yet
--   harvest   - a field of mine became ripe
--   income    - a finished building has been earning 12+ hours without a collect; at most once a day
--   chest     - at chest_push_hour UTC: a streak of 2+ days that has not opened the world today (chest waits)
-- Each switch in aquaterra_push_settings; personal reminders are capped per resident per day.

INSERT INTO aquaterra_push_settings (key, value, note) VALUES
  ('built', 1, 'tell a resident when their building is finished'),
  ('boat_back', 1, 'tell a resident when their boat is back'),
  ('harvest', 1, 'tell a resident when their field is ripe'),
  ('income', 1, 'remind a resident once a day that income waits'),
  ('chest', 1, 'remind a resident with a streak that the daily chest waits'),
  ('chest_push_hour', 12, 'UTC hour of the daily chest reminder (12 = 19:00 Vietnam, 14:00 Sofia)'),
  ('personal_per_day', 4, 'most personal event pushes per resident per day')
ON CONFLICT (key) DO NOTHING;

-- a resident with a device and room left today for personal pushes
CREATE OR REPLACE FUNCTION aquaterra_push_room(who text, cap int) RETURNS boolean LANGUAGE sql STABLE AS $fn$
  SELECT EXISTS (SELECT 1 FROM aquaterra_push_devices d WHERE d.email = who)
     AND (SELECT count(*) FROM aquaterra_push_queue q WHERE q.email = who
            AND q.kind IN ('built', 'boat_back', 'harvest', 'income', 'chest') AND q.created_at > now() - interval '1 day') < cap
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_push_events(last timestamptz) RETURNS integer LANGUAGE plpgsql AS $fn$
DECLARE n int := 0; r record; cap int := aquaterra_ps('personal_per_day')::int; hr int := aquaterra_ps('chest_push_hour')::int;
  slot timestamptz;
BEGIN
  IF aquaterra_ps('built') = 1 THEN
    FOR r IN SELECT DISTINCT b.built_by AS email FROM aquaterra_buildings b
             WHERE aquaterra_push_room(b.built_by, cap) AND b.kind <> 'empty' AND b.ready_at > last AND b.ready_at <= now() LOOP
      INSERT INTO aquaterra_push_queue (email, kind, path) VALUES (r.email, 'built', '/world'); n := n + 1;
    END LOOP;
  END IF;
  IF aquaterra_ps('boat_back') = 1 THEN
    FOR r IN SELECT DISTINCT t.email FROM aquaterra_sea_trips t
             WHERE aquaterra_push_room(t.email, cap) AND t.hauled_at IS NULL AND t.ends_at > last AND t.ends_at <= now() LOOP
      INSERT INTO aquaterra_push_queue (email, kind, path) VALUES (r.email, 'boat_back', '/sea'); n := n + 1;
    END LOOP;
  END IF;
  IF aquaterra_ps('harvest') = 1 THEN
    FOR r IN SELECT DISTINCT f.owner AS email FROM aquaterra_farm_fields f
             WHERE aquaterra_push_room(f.owner, cap) AND f.ready_at > last AND f.ready_at <= now() LOOP
      INSERT INTO aquaterra_push_queue (email, kind, path) VALUES (r.email, 'harvest', '/farm'); n := n + 1;
    END LOOP;
  END IF;
  IF aquaterra_ps('income') = 1 THEN
    FOR r IN SELECT DISTINCT o.owner AS email FROM aquaterra_buildings b
               JOIN aquaterra_plot_owners o ON o.plot_id = b.plot_id
             WHERE aquaterra_push_room(o.owner, cap) AND b.kind <> 'empty' AND b.ready_at <= now() AND b.income_from <= now() - interval '12 hours'
               AND NOT EXISTS (SELECT 1 FROM aquaterra_push_queue q WHERE q.email = o.owner AND q.kind = 'income'
                                 AND q.created_at > now() - interval '22 hours') LOOP
      INSERT INTO aquaterra_push_queue (email, kind, path) VALUES (r.email, 'income', '/world'); n := n + 1;
    END LOOP;
  END IF;
  IF aquaterra_ps('chest') = 1 THEN
    slot := date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' + make_interval(hours => hr);
    IF slot > last AND slot <= now() THEN
      FOR r IN SELECT s.email, s.days FROM aquaterra_streaks s
               WHERE aquaterra_push_room(s.email, cap) AND s.days >= 2 AND s.last_day = (now() AT TIME ZONE 'UTC')::date - 1 LOOP
        INSERT INTO aquaterra_push_queue (email, kind, params, path)
        VALUES (r.email, 'chest', jsonb_build_object('day', r.days + 1,
          'tide', aquaterra_chest_amount(CASE WHEN (r.days + 1) % 7 = 0 THEN 7 ELSE (r.days + 1) % 7 END)), '/world');
        n := n + 1;
      END LOOP;
    END IF;
  END IF;
  RETURN n;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'personal push events skipped: %', SQLERRM;
  RETURN n;
END $fn$;

-- Call it from aquaterra_push_due() (text replace, once).
DO $do$
DECLARE src text; a text; b text;
BEGIN
  SELECT prosrc INTO src FROM pg_proc WHERE proname = 'aquaterra_push_due';
  a := '  UPDATE aquaterra_push_marks SET at = now() WHERE key = ''due'';';
  b := '  n := n + aquaterra_push_events(last);' || chr(10) || a;
  IF src IS NOT NULL AND position('aquaterra_push_events' IN src) = 0 AND position(a IN src) > 0 THEN
    EXECUTE 'CREATE OR REPLACE FUNCTION aquaterra_push_due() RETURNS integer LANGUAGE plpgsql AS ' || quote_literal(replace(src, a, b));
  ELSIF src IS NULL OR position('aquaterra_push_events' IN src) = 0 THEN
    RAISE EXCEPTION 'push_due not patched: text not found';
  END IF;
END $do$;

SELECT position('aquaterra_push_events' IN (SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_push_due')) > 0 AS patched;
