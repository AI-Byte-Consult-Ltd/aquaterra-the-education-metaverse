"""Test of the story (story.sql) on a scratch Postgres. The texts here are made up.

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
    """Everything that happened so far was a day earlier."""
    psql("""UPDATE aquaterra_story_chapters SET starts_on = starts_on - 1, found_at = found_at - interval '1 day', vote_from = vote_from - interval '1 day';
      UPDATE aquaterra_story SET started_at = started_at - interval '1 day';
      UPDATE aquaterra_story_finds SET day = day - 1, at = at - interval '1 day';
      UPDATE aquaterra_guestbook SET day = day - 1; UPDATE aquaterra_sea_log SET at = at - interval '1 day';
      UPDATE aquaterra_story_pushes SET at = at - interval '1 day'""")


psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
for f in ["base-tables.sql", "schema.sql", "functions.sql", "api.sql"]:
    load(os.path.join(SERVER, "governance", f))
load(ECONOMY)
load(os.path.join(SERVER, "build", "build.sql"))
# what push.sql needs from the rest of the world, kept small
psql("""CREATE TABLE aquaterra_push_settings (key text PRIMARY KEY, value numeric NOT NULL, note text);
INSERT INTO aquaterra_push_settings VALUES ('push_enabled', 1);
CREATE FUNCTION aquaterra_ps(k text) RETURNS numeric LANGUAGE sql STABLE AS $f$ SELECT COALESCE((SELECT value FROM aquaterra_push_settings WHERE key = k), 0) $f$;
CREATE TABLE aquaterra_push_devices (token text PRIMARY KEY, email text NOT NULL, lang text NOT NULL DEFAULT 'en');
CREATE TABLE aquaterra_push_queue (id bigserial PRIMARY KEY, email text, kind text NOT NULL, params jsonb NOT NULL DEFAULT '{}', path text NOT NULL DEFAULT '/world', created_at timestamptz NOT NULL DEFAULT now(), taken_at timestamptz);
CREATE TABLE aquaterra_guestbook (plot_id int, visitor text, day date);
CREATE TABLE aquaterra_sea_log (email text, kind text, at timestamptz DEFAULT now());
CREATE TABLE aquaterra_push_marks (key text PRIMARY KEY, at timestamptz NOT NULL);""")
src = open(os.path.join(SERVER, "push", "push.sql")).read()
at = src.index("CREATE OR REPLACE FUNCTION aquaterra_push_due()")
psql("SET check_function_bodies = off;" + src[at:src.index("END $$;", at) + 7])
for _ in range(2):  # safe to run again
    load(os.path.join(HERE, "story.sql"))
psql("UPDATE aquaterra_story_params SET value = 5 WHERE key = 'goal'")
psql("INSERT INTO aquaterra_story_texts (key, lang, body) SELECT 'page' || n, 'en', jsonb_build_object('text', 'P' || n) FROM generate_series(1, 6) n;"
     "INSERT INTO aquaterra_story_texts VALUES ('page1', 'de', '{\"text\": \"S1\"}'), ('half', 'en', '{\"text\": \"H\"}'), ('end', 'en', '{\"lines\": []}'), ('end_image', '', '{\"src\": \"x\"}'), ('vote', 'en', '{\"a\": \"A\"}')")
for i, (name, token) in enumerate(TOKEN.items()):
    h = hashlib.sha256(token.encode()).hexdigest()
    born = "now()" if name == "cat" else f"now() - interval '{9 - i} days'"
    psql(f"INSERT INTO aquaterra_players (email, display_name, created_at) VALUES ('{name}@example.com', '{name}', {born});"
         f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES ('{h}', '{name}@example.com', now() + interval '1 day')")
psql("INSERT INTO aquaterra_push_devices (token, email) VALUES ('d1', 'ann@example.com'), ('d2', 'bob@example.com')")

# switched off: nothing is shown and nothing is written
OFF = {"ok": True, "status": 200, "on": False}
check(call("ann", action="story_scene", value=1) == OFF, "off until the release")
check(psql("SELECT aquaterra_story_push(now() - interval '1 day')") == "0", "no notification while off")
check(psql("SELECT (SELECT count(*) FROM aquaterra_story) + (SELECT count(*) FROM aquaterra_story_chapters)") == "0", "nothing written while off")
psql("UPDATE aquaterra_story_params SET value = 1 WHERE key = 'enabled';"
     "UPDATE aquaterra_story_params SET value = extract(hour FROM now() AT TIME ZONE 'UTC')::int WHERE key = 'push_hour'")

check(call(action="story") == {"ok": True, "status": 200, "on": True, "me": None}, "a guest learns nothing")
check(call(action="story_scene", value=1)["error"] == "session", "a guest cannot begin")
check(call("ann", action="story_dance")["error"] == "action", "unknown action")
r = call("ann", action="story")
check(r["me"] == {"veteran": True, "scenes": 0, "read": 0, "ended": False, "vote": None, "today": []} and "pages" not in r, "no journal before the scenes")
check(call("cat", action="story")["me"]["veteran"] is False, "who came with the chapter wakes for the first time")
check(call("ann", action="story_scene", value=2)["error"] == "not_yet", "scenes go in order")
check(call("ann", action="story_scene", value=6)["error"] == "not_yet", "there are five")
check(call("ann", action="story_find", key="pier")["error"] == "not_yet", "no search before the journal")
check(call("ann", action="story_scene", value=0)["me"]["scenes"] == 0, "the first scene is opened: day 1")
for n in range(1, 6):
    r = call("ann", action="story_scene", value=n)
    check(r["me"]["scenes"] == n and ("pages" in r) == (n == 5), f"scene {n}")
check(call("ann", action="story_scene", value=1)["me"]["scenes"] == 5, "seeing one again takes nothing away")
check([p["text"] for p in r["pages"]] == ["P1"] and r["total"] == 6 and r["end"] is None and "vote" not in r, "one page on the first day, nothing of the end")
check(call("ann", action="story", lang="de")["pages"][0]["text"] == "S1", "in the language of the game")
check(call("ann", action="story", lang="fr")["pages"][0]["text"] == "P1", "else in English")
check(call("ann", action="story_read", value=5)["me"]["read"] == 1, "only an open page can be read")

# the search
r = call("ann", action="story_find", key="pier")
check(r["got"] and r["found"] == 1 and r["me"]["today"] == ["pier"] and r["half"] is None, "a scrap at the pier")
check(not call("ann", action="story_find", key="pier")["got"], "one a day")
check(not call("ann", action="story_find", key="sea")["got"], "none from the sea without going there")
psql("INSERT INTO aquaterra_sea_log (email, kind) VALUES ('ann@example.com', 'comb')")
r = call("ann", action="story_find", key="sea")
check(r["got"] and r["half"] is None, "one with a find")
check(not call("ann", action="story_find", key="visit")["got"], "none without a visit")
psql("INSERT INTO aquaterra_guestbook VALUES (1, 'ann@example.com', (now() AT TIME ZONE 'UTC')::date)")
r = call("ann", action="story_find", key="visit")
check(r["got"] and r["half"] == {"text": "H"}, "one from a neighbour, and the note half-way")
check(not call("ann", action="story_find", key="moon")["got"], "nowhere else")
for n in range(1, 6):
    call("bob", action="story_scene", value=n)
r = call("bob", action="story_find", key="pier")
check(r["found"] == 4 and not r["whole"], "the city searches together")
check(call("ann", action="story_end")["error"] == "not_yet", "no last scene yet")
check(call("ann", action="story_vote", key="a")["error"] == "not_yet", "and no vote")

# notifications of the pages
psql("DELETE FROM aquaterra_push_queue")
Q = "SELECT count(*) FROM aquaterra_push_queue WHERE kind = '%s'"
check(psql("SELECT aquaterra_story_push(now() - interval '2 hours')") == "0", "the first page needs no notification")
for d in range(2, 7):
    next_day()
    r = call("bob", action="story")
    check(len(r["pages"]) == d and r["end"] is None, f"page {d} on day {d}")
    if d == 2:
        call("bob", action="story_read", value=2)
        check(psql("SELECT aquaterra_story_push(now() - interval '2 hours')") == "1" and psql(Q % "story_page") == "1", "a page is announced to who has not read it")
        check(psql("SELECT aquaterra_story_push(now() - interval '2 hours')") == "0", "once")
psql("UPDATE aquaterra_story_params SET value = 9 WHERE key = 'goal'")
next_day()
check(call("ann", action="story")["end"] is None, "the search simply goes on when the city is not done")
psql("UPDATE aquaterra_story_params SET value = 5 WHERE key = 'goal'")
for n in range(6):
    call("cat", action="story_scene", value=n)
r = call("ann", action="story_find", key="pier")
check(r["got"] and r["end"] == {"lines": [], "src": "x"} and r["half"] is None and len(r["pages"]) == 6, "the last scrap opens the last scene")
check("vote" not in r and "votes" not in r, "the vote comes after it")
check(not call("bob", action="story_find", key="pier")["got"], "the search is over")
r = call("cat", action="story")
check(r["whole"] and r["end"] is None and len(r["pages"]) == 1 and r["half"] is None, "a latecomer has their own days: the page is whole, the end comes on day 7")
check(call("cat", action="story_end")["error"] == "not_yet", "not before")
psql("UPDATE aquaterra_story_params SET value = 50 WHERE key = 'goal'")
check(call("ann", action="story")["end"] is not None, "what is open stays open")
r = call("ann", action="story_end")
check(r["me"]["ended"] and r["vote"] == {"a": "A"} and "votes" not in r, "now the vote, without the count")
check(call("ann", action="story_vote", key="c")["error"] == "not_yet", "two choices")
r = call("ann", action="story_vote", key="b")
check(r["me"]["vote"] == "b" and r["votes"] == {"a": 0, "b": 1}, "one vote")
check(call("ann", action="story_vote", key="a")["votes"] == {"a": 0, "b": 1}, "and no second one")
for d in range(2, 8):
    next_day()
    r = call("cat", action="story")
    check(len(r["pages"]) == min(d, 6) and (r["end"] is not None) == (d == 7), f"day {d} of the latecomer")
next_day()
r = call("cat", action="story_end")
check(r["over"] and r["me"]["vote"] is None and r["votes"] == {"a": 0, "b": 1}, "the vote of the city is over: the result")
check(call("cat", action="story_vote", key="a")["error"] == "not_yet", "and no vote any more")

psql("DELETE FROM aquaterra_push_queue; DELETE FROM aquaterra_story_pushes")
day = 7 <= int(psql("SELECT extract(hour FROM now() AT TIME ZONE 'UTC')::int")) <= 19
check(psql("SELECT aquaterra_story_push(now() - interval '1 minute')") in (("1",) if day else ("0",)), "the last scene is told by day, to who has not seen it")
psql("DELETE FROM aquaterra_push_queue; DELETE FROM aquaterra_story_pushes; DELETE FROM aquaterra_story WHERE email = 'ann@example.com'")
psql("INSERT INTO aquaterra_story_pushes (email, kind, at) VALUES ('bob@example.com', 'never', '-infinity')")
check(psql("SELECT aquaterra_story_push(now() - interval '2 hours')") == "1" and psql(Q % "story_start") == "1", "the start, and nothing to who must get none")
psql("DELETE FROM aquaterra_story_pushes; UPDATE aquaterra_push_settings SET value = 0 WHERE key = 'story'")
check(psql("SELECT aquaterra_story_push(now() - interval '1 day')") == "0", "the switch")
psql("DELETE FROM aquaterra_sessions WHERE email = 'bob@example.com'; DELETE FROM aquaterra_players WHERE email = 'bob@example.com'")
check(psql("SELECT count(*) FROM aquaterra_story WHERE email = 'bob@example.com'") == "0", "a deleted account leaves the story")
psql("UPDATE aquaterra_story_params SET value = 0 WHERE key = 'enabled'")
check(call("cat", action="story") == OFF, "off again")

psql(f"DROP DATABASE {DB}", db="postgres")
print(f"story: {passed} checks passed")
