"""Test of the Lantern Pier (lanterns.sql) on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=<economy.sql + server/limits/limits.sql> python3 server/lanterns/test_lanterns.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_lanterns_test"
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


def call(**req):
    return json.loads(psql("SELECT aquaterra_lanterns('" + json.dumps(req) + "'::jsonb)"))


psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
for f in ["base-tables.sql", "schema.sql", "functions.sql", "api.sql"]:
    load(os.path.join(SERVER, "governance", f))
load(ECONOMY)
load(os.path.join(SERVER, "build", "build.sql"))
for _ in range(2):  # safe to run again
    load(os.path.join(HERE, "lanterns.sql"))

for name, token in (("ann", "aaaa"), ("bob", "bbbb")):
    h = hashlib.sha256(token.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ('{name}@example.com', '{name}');"
         f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES ('{h}', '{name}@example.com', now() + interval '1 day');"
         f"INSERT INTO aquaterra_wallets (account) VALUES ('{name}@example.com')")
psql("""INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES
  (1, 'Lot 1, Goldgrass Plains', 'Goldgrass Plains', 2, 100), (2, 'Lot 2, Goldgrass Plains', 'Goldgrass Plains', 2, 100),
  (3, 'Lot 3, Goldgrass Plains', 'Goldgrass Plains', 2, 100), (4, '1 Far Street', 'Elsewhere', 2, 100);
INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES
  (1, true, false, false, 'cottage'), (2, true, false, false, 'none'), (3, true, false, false, 'cottage'), (4, true, false, false, 'cottage');""")

r = call(action="lantern_list")
check(r["ok"] and r["pier"] == [], "a cottage nobody lives in has no lantern")
psql("INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at) VALUES (1, 'ann@example.com', 100, now() - interval '2 days'), (2, 'bob@example.com', 100, now() - interval '3 days'), (4, 'bob@example.com', 100, now())")
r = call(action="lantern_list")
check([p[0] for p in r["pier"]] == [1], "a bought starter cottage lights one; empty land and other districts do not")
psql("INSERT INTO aquaterra_buildings (plot_id, kind, ready_at) VALUES (2, 'cottage', now() + interval '1 hour')")
check(len(call(action="lantern_list")["pier"]) == 1, "no lantern while the home is being built")
psql("UPDATE aquaterra_buildings SET ready_at = now() - interval '1 hour' WHERE plot_id = 2")
r = call(action="lantern_list")
check([p[0] for p in r["pier"]] == [1, 2], "the new home joins at the end of the row")
check(r["pier"][0][1] is None and r["ribbons"] == [], "a plain ribbon until the owner chooses")

check(call(action="lantern_ribbon", session="zz", plotId=1, key="teal")["error"] == "session", "ribbon needs a session")
check(call(action="lantern_ribbon", session="bbbb", plotId=1, key="teal")["error"] == "not_owner", "only the owner chooses")
check(call(action="lantern_ribbon", session="aaaa", plotId=1, key="beige")["error"] == "colour", "known colours only")
check(call(action="lantern_ribbon", session="aaaa", plotId=1, key="teal")["pier"][0][1] == "teal", "colour chosen")
check(call(action="lantern_ribbon", session="aaaa", plotId=1, key="rose")["ribbons"] == [[1, "rose"]], "colour changed")
check(call(action="lantern_ribbon", session="bbbb", plotId=4, key="sky")["ok"], "a home of another district has a ribbon on its own door")
check(len(call(action="lantern_list")["pier"]) == 2, "but not on this pier")

psql("UPDATE aquaterra_plot_owners SET owner = 'bob@example.com', bought_at = now() WHERE plot_id = 1")
r = call(action="lantern_list")
check([p[:2] for p in r["pier"]] == [[2, None], [1, None]], "a new owner starts with a plain ribbon, last in the row")
psql("UPDATE aquaterra_buildings SET kind = 'empty' WHERE plot_id = 2")
check([p[0] for p in call(action="lantern_list")["pier"]] == [1], "a demolished home takes its lantern away")
check(call(action="lantern_ribbon", session="bbbb", plotId=2, key="sky")["error"] == "no_home", "no home, no ribbon")
r = call(action="lantern_list")
check([h[0] for h in r["homes"]] == [4, 1] or [h[0] for h in r["homes"]] == [1, 4], "'homes' lists every district")
check(dict((h[0], h[1]) for h in r["homes"])[4] == "sky", "with its ribbon")

# push: someone new next door (server/push/events.sql)
load(os.path.join(SERVER, "push", "push.sql"))
psql("""CREATE TABLE IF NOT EXISTS aquaterra_sea_trips (email text, hauled_at timestamptz, ends_at timestamptz);
CREATE TABLE IF NOT EXISTS aquaterra_farm_fields (owner text, ready_at timestamptz);
CREATE TABLE IF NOT EXISTS aquaterra_streaks (email text, days int, last_day date);""")
for _ in range(2):
    load(os.path.join(SERVER, "push", "events.sql"))
psql("UPDATE aquaterra_push_settings SET value = 0 WHERE key IN ('built', 'boat_back', 'harvest', 'income', 'chest')")
psql("""DELETE FROM aquaterra_push_queue; DELETE FROM aquaterra_buildings;
UPDATE aquaterra_plot_owners SET owner = 'ann@example.com', bought_at = now() - interval '9 days' WHERE plot_id = 1;
UPDATE aquaterra_plot_owners SET bought_at = now() - interval '9 days' WHERE plot_id = 4;
DELETE FROM aquaterra_plot_owners WHERE plot_id = 2;
INSERT INTO aquaterra_push_devices (token, email, platform, lang) VALUES ('t1', 'ann@example.com', 'android', 'en'), ('t2', 'bob@example.com', 'android', 'en')""")
events = lambda: psql("SELECT aquaterra_push_events(now() - interval '2 minutes')")
queue = lambda: psql("SELECT string_agg(email || '|' || (params->>'district') || '|' || path, ',' ORDER BY id) FROM aquaterra_push_queue WHERE kind = 'neighbour'")
check(events() == "0", "nobody new, no push")
psql("INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at) VALUES (3, 'bob@example.com', 100, now())")
check(events() == "1" and queue() == "ann@example.com|Goldgrass Plains|/world?at=Lot%203,%20Goldgrass%20Plains", "the neighbour hears, the newcomer does not")
check(events() == "0", "once a day at most")
psql("""DELETE FROM aquaterra_push_queue; UPDATE aquaterra_plot_owners SET bought_at = now() - interval '9 days' WHERE plot_id = 3;
INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at) VALUES (2, 'bob@example.com', 100, now());
INSERT INTO aquaterra_buildings (plot_id, kind, ready_at) VALUES (2, 'cottage', now())""")
check(events() == "0", "a second home of a known neighbour is no news")

check(call(action="lantern_x")["error"] == "action", "unknown action")
print(f"lanterns: {passed} checks passed")
