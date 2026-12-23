"""Test of chapter 1 of the story (story.sql) on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=<economy.sql + server/limits/limits.sql> python3 server/story/test_story.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_story_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]


def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db], input=sql, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:200]}\n{r.stderr}")
    return r.stdout.strip()


def load(path):
    r = subprocess.run(BASE + ["-d", DB, "-f", path], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"{path}: {r.stderr}")


passed = 0


def check(cond, msg):
    global passed
    if not cond:
        raise SystemExit("FAIL: " + msg)
    passed += 1


TOKEN = {"ann": "aaaa", "bob": "bbbb", "cat": "cccc"}


def call(who=None, **req):
    if who:
        req["session"] = TOKEN[who]
    return json.loads(psql("SELECT aquaterra_story_api('" + json.dumps(req) + "'::jsonb)"))


def next_day():
    """Everything that happened so far was yesterday or earlier."""
    psql("""UPDATE aquaterra_story SET talked_on = talked_on - 1;
      UPDATE aquaterra_story_signals SET day = day - 1, at = at - interval '1 day';
      UPDATE aquaterra_story_pushes SET at = at - interval '1 day'""")


psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
for f in ["base-tables.sql", "schema.sql", "functions.sql", "api.sql"]:
    load(os.path.join(SERVER, "governance", f))
load(ECONOMY)
load(os.path.join(SERVER, "build", "build.sql"))
load(os.path.join(SERVER, "lanterns", "lanterns.sql"))
# what push.sql needs from the rest of the world, kept small
psql("""CREATE TABLE aquaterra_push_settings (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_push_settings VALUES ('push_enabled', 1);
CREATE FUNCTION aquaterra_ps(k text) RETURNS numeric LANGUAGE sql STABLE AS $f$ SELECT COALESCE((SELECT value FROM aquaterra_push_settings WHERE key = k), 0) $f$;
CREATE TABLE aquaterra_push_devices (token text PRIMARY KEY, email text NOT NULL, lang text NOT NULL DEFAULT 'en');
CREATE TABLE aquaterra_push_queue (id bigserial PRIMARY KEY, email text, kind text NOT NULL, params jsonb NOT NULL DEFAULT '{}', path text NOT NULL DEFAULT '/world', created_at timestamptz NOT NULL DEFAULT now(), taken_at timestamptz);
CREATE TABLE aquaterra_push_marks (key text PRIMARY KEY, at timestamptz NOT NULL);""")
src = open(os.path.join(SERVER, "push", "push.sql")).read()
at = src.index("CREATE OR REPLACE FUNCTION aquaterra_push_due()")
psql("SET check_function_bodies = off;" + src[at:src.index("END $$;", at) + 7])
for _ in range(2):  # safe to run again
    load(os.path.join(HERE, "story.sql"))
psql("UPDATE aquaterra_story_params SET value = 3 WHERE key = 'goal'")

for i, (name, token) in enumerate(TOKEN.items()):
    h = hashlib.sha256(token.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_players (email, display_name, created_at) VALUES ('{name}@example.com', '{name}', now() - interval '{9 - i} days');"
         f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES ('{h}', '{name}@example.com', now() + interval '1 day');"
         f"INSERT INTO aquaterra_wallets (account) VALUES ('{name}@example.com')")
psql("""INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES
  (1, 'Lot 1, Goldgrass Plains', 'Goldgrass Plains', 2, 100), (2, 'Lot 2, Coral Reach', 'Coral Reach', 2, 100), (3, 'Lot 3, Skyport', 'Skyport', 2, 100);
INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES
  (1, true, false, false, 'cottage'), (2, true, false, false, 'cottage'), (3, true, false, false, 'none');
INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at) VALUES
  (3, 'ann@example.com', 100, now() - interval '5 days'), (1, 'ann@example.com', 100, now() - interval '2 days'), (2, 'bob@example.com', 100, now());
INSERT INTO aquaterra_push_devices (token, email) VALUES ('d1', 'ann@example.com'), ('d2', 'bob@example.com');""")

# switched off: nothing is shown and nothing is written
check(call("ann", action="story_count") == {"ok": True, "status": 200, "on": False}, "off until the release")
check(psql("SELECT count(*) FROM aquaterra_story") == "0", "nothing written while off")
check(psql("SELECT aquaterra_story_push(now() - interval '1 day')") == "0", "no notification while off")
psql("UPDATE aquaterra_story_params SET value = 1 WHERE key = 'enabled';"
     "UPDATE aquaterra_story_params SET value = extract(hour FROM now() AT TIME ZONE 'UTC')::int WHERE key = 'push_hour'")

r = call(action="story")
check(r["on"] and r["me"] is None and r["tower"] == {"signals": 0, "goal": 3, "litAt": None, "nightUntil": None, "names": []}, "a guest sees the tower only")
check(call(action="story_count")["error"] == "session", "a guest cannot begin")
check(call("ann", action="story_dance")["error"] == "action", "unknown action")
r = call("ann", action="story")["me"]
check(not r["started"] and r["open"] is None and r["talks"] == 0, "before the count there is no talk")
check(r["book"] == {"number": 1, "name": "ann", "district": "Goldgrass Plains", "lantern": True}, "the book takes the lit home before older bare land")
check(call("bob", action="story")["me"]["book"]["number"] == 2, "numbers follow the order of registration")
check(call("cat", action="story")["me"]["book"] == {"number": 3, "name": "cat", "district": None, "lantern": False}, "without land the place is kept")

check(call("ann", action="story_talk", value=1)["error"] == "not_yet", "no talk before the count")
r = call("ann", action="story_count")["me"]
check(r["started"] and r["open"] == 1, "the first talk opens at once")
check(call("ann", action="story_count")["me"]["open"] == 1, "counting twice is harmless")
check(call("ann", action="story_talk", value=2)["error"] == "not_yet", "talks go in order")
r = call("ann", action="story_talk", value=1)["me"]
check(r["talks"] == 1 and r["open"] is None, "one talk a day")
check(call("ann", action="story_talk", value=2)["error"] == "not_yet", "the second one tomorrow")
check(call("ann", action="story_talk", value=1)["ok"], "reading an old one again is fine")
for d in range(2, 8):
    next_day()
    if d == 4:
        next_day(); next_day()
    check(call("ann", action="story")["me"]["open"] == d, f"talk {d} is next, missed days take nothing away")
    if d == 5:
        check(psql("SELECT aquaterra_story_push(now() - interval '1 day')") >= "1", "the sign is announced")
        check(psql("SELECT count(*) FROM aquaterra_push_queue WHERE email = 'ann@example.com' AND kind = 'story_sign'") == "1", "to ann, whose fifth talk is open")
        psql("DELETE FROM aquaterra_push_queue; DELETE FROM aquaterra_story_pushes")
    check(call("ann", action="story_talk", value=d)["me"]["talks"] == d, f"talk {d}")
next_day()
r = call("ann", action="story")["me"]
check(r["talks"] == 7 and r["open"] is None, "seven talks and no more")

# the signal
check(call("ann", action="story_signal", plotId=1)["error"] == "neighbour", "not to myself")
check(call("ann", action="story_signal", plotId=99)["error"] == "neighbour", "not to nobody")
r = call("ann", action="story_signal", plotId=2)
check(r["me"]["signalled"] and r["tower"]["signals"] == 1, "a light for a neighbour counts for the tower")
check(call("ann", action="story_signal")["error"] == "tomorrow", "one light a day")
check([g["name"] for g in call("bob", action="story")["me"]["greetings"]] == ["ann"], "the neighbour sees who wished a good night")
r = call("cat", action="story_signal")
check(r["tower"]["signals"] == 2 and r["tower"]["names"] == [], "from the first day, without the chapter or a home; names only with consent")
check(call("ann", action="story_name", key="show")["tower"]["names"] == ["ann"], "a name with consent")
check(call("ann", action="story_name", key="hide")["tower"]["names"] == [], "and back")
call("ann", action="story_name", key="show")
call("ann", action="story_end")
check(not call("ann", action="story")["me"]["ended"], "no second boat before the light")
psql("DELETE FROM aquaterra_push_queue; DELETE FROM aquaterra_story_pushes")
r = call("bob", action="story_signal")
check(r["tower"]["litAt"] and r["tower"]["nightUntil"] - r["tower"]["litAt"] == 86400, "the third light lights the tower for a night of 24 hours")
check(call("ann", action="story_end")["me"]["ended"], "the second boat")
call("bob", action="story_count")
call("bob", action="story_name", key="show")
check(call(action="story")["tower"]["names"] == ["ann", "bob"], "names in the order of the first light")
next_day()
r = call("bob", action="story_signal")
check(r["tower"]["signals"] == 4 and call(action="story")["tower"]["litAt"], "later lights keep it burning")
check(psql("SELECT signals FROM aquaterra_story_towers") == "3", "it was lit once")

# notifications: once each, one a day
psql("UPDATE aquaterra_story_towers SET lit_at = now()")
psql("INSERT INTO aquaterra_push_marks VALUES ('due', now() - interval '3 minutes')")
psql("UPDATE aquaterra_story_params SET value = (extract(hour FROM now() AT TIME ZONE 'UTC')::int + 12) % 24 WHERE key = 'push_hour'")
check(psql("SELECT aquaterra_story_push(now() - interval '2 minutes')") == "2", "the lit tower is told at once")
check(psql("SELECT count(*) FROM aquaterra_push_queue WHERE kind = 'story_lit'") == "2", "to both devices")
check(psql("SELECT aquaterra_story_push(now() - interval '1 day')") == "0", "never twice, never two a day")
psql("UPDATE aquaterra_story_pushes SET at = now() - interval '3 days'; DELETE FROM aquaterra_story WHERE email = 'bob@example.com'")
psql("UPDATE aquaterra_story_params SET value = extract(hour FROM now() AT TIME ZONE 'UTC')::int WHERE key = 'push_hour'")
check(psql("SELECT aquaterra_story_push(now() - interval '2 hours')") == "1", "bob has not counted the lanterns yet")
check(psql("SELECT email || kind FROM aquaterra_push_queue ORDER BY id DESC LIMIT 1") == "bob@example.comstory_start", "so he is invited, once")
psql("UPDATE aquaterra_push_settings SET value = 0 WHERE key = 'story'; DELETE FROM aquaterra_story_pushes")
check(psql("SELECT aquaterra_story_push(now() - interval '1 day')") == "0", "the switch")
psql("UPDATE aquaterra_story_params SET value = 0 WHERE key = 'enabled'")
check(call(action="story")["on"] is False, "off again")

psql(f"DROP DATABASE {DB}", db="postgres")
print(f"story: {passed} checks passed")
