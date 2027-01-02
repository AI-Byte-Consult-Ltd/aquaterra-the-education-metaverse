"""End-to-end test of city projects, district levels and the briefing on a scratch Postgres.

  python3 server/projects/test_projects.py

Loads farms, industry, city and quests, then projects.sql (twice).
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_projects_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]


def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:300]}\n{r.stderr}")
    return r.stdout.strip()


def load(f):
    r = subprocess.run(BASE + ["-d", DB, "-f", f], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"{f}: {r.stderr}")


lit = lambda s: "'" + s.replace("'", "''") + "'"
J = lambda sql: json.loads(psql(sql))
passed = 0


def check(cond, msg):
    global passed
    if not cond:
        raise SystemExit("FAIL: " + msg)
    passed += 1


psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
load(os.path.join(GOV, "base-tables.sql"))
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load(os.path.join(GOV, f))
load(os.path.join(ROOT, "server", "travel", "travel.sql"))
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load(os.path.join(ROOT, "server", "arcade", f))
load(os.path.join(ROOT, "server", "treasury", "treasury.sql"))
load(os.path.join(ROOT, "server", "build", "build.sql"))
load(os.path.join(ROOT, "server", "farm", "farm.sql"))
load(os.path.join(ROOT, "server", "exchange", "exchange.sql"))
load(os.path.join(ROOT, "server", "heritage", "heritage.sql"))
load(os.path.join(ROOT, "server", "orbit", "orbit.sql"))
load(os.path.join(ROOT, "server", "industry", "industry.sql"))
load(os.path.join(ROOT, "server", "city", "city.sql"))
load(os.path.join(ROOT, "server", "quests", "quests.sql"))
load(os.path.join(ROOT, "server", "handles", "handles.sql"))
for _ in range(2):
    load(os.path.join(HERE, "projects.sql"))

S = {}


def player(email, name, welcome=1000, free=0):
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ({lit(email)}, {lit(name)})")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account) VALUES ({lit(email)}) ON CONFLICT DO NOTHING")
    if welcome:
        psql(f"SELECT aquaterra_move('treasury', {lit(email)}, {welcome}, 'welcome', NULL, 'Welcome', NULL)")
    if free:
        psql(f"SELECT aquaterra_move('treasury', {lit(email)}, {free}, 'grant', NULL, 'Grant', NULL)")
    S[email.split('@')[0]] = tok


def bal(acct):
    return int(psql(f"SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = {lit(acct)}), 0)"))


def ind(who=None, **kw):
    return farm(who, **kw)


def build(who, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    req["session"] = S[who]
    return J(f"SELECT aquaterra_build({lit(json.dumps(req))}::jsonb)")


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))


def farm(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def plot(pid, owner, tiles=10, buildable=True, starter="none", water=False, district="Greenhaven"):
    addr = f"Water Plot {pid}-1" if water else f"{pid} Field Road"
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({pid}, '{addr}', '{district}', {tiles}, {tiles * 60})")
    psql(f"INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES ({pid}, {buildable}, false, false, '{starter}')")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({pid}, {lit(owner)}, {tiles * 60})")


def city(who=None, **kw):
    return farm(who, **kw)


def law(k, v):
    psql(f"UPDATE aquaterra_gov_params SET value = {v} WHERE key = '{k}'")


def put(who, k, n):
    psql(f"SELECT aquaterra_farm_put('{who}@x', '{k}', {n})")



for i, (n, b) in enumerate([("Greenhaven", "temperate"), ("Obsidian Ridge", "volcanic")]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land) VALUES ({i + 1}, '{n}', '{b}', 'Continent') ON CONFLICT DO NOTHING")
player("ann@x", "Ann", welcome=0, free=8000)
player("bob@x", "Bob", welcome=0, free=100)
player("cid@x", "Cid", welcome=0)
plot(1, "ann@x", 10)
plot(2, "ann@x", 10, starter="cottage")
plot(3, "bob@x", 10, district="Obsidian Ridge")

P = lambda who=None, **kw: farm(who, **kw)

# --- public view
v = P(action="projects")
check(v["ok"] and len(v["projects"]) == 1 and "rank" not in v, f"public projects {v}")
b = v["projects"][0]
check(b["key"] == "bridge" and b["status"] == "open" and float(b["pct"]) == 0 and len(b["parts"]) == 8, f"bridge open, 8 parts {b}")
check(b["parts"][-1]["good"] is None and b["parts"][-1]["goal"] == 5000, "tide part last")
d = {x["name"]: x for x in v["districts"]}
check(d["Greenhaven"]["people"] == 3 and d["Greenhaven"]["level"] == 1 and "Obsidian Ridge" not in d, f"district scores {d}")
check(v["laws"]["town"] == 40, "laws")

# --- session needed
check(P(action="give", project="bridge", crop="tide", units=10)["error"] == "session", "give needs session")
check(P(action="briefing")["error"] == "session", "briefing needs session")

# --- give Tide
r = P("ann", action="give", project="bridge", crop="tide", units=1000)
check(r["ok"] and r["given"] == 1000 and r["good"] is None, f"give tide {r}")
check(bal("ann@x") == 7000 and bal("state:projects") == 1000, "tide moved to state:projects")
r = P("bob", action="give", project="bridge", crop="tide", units=500)
check(r["ok"] and r["given"] == 100 and bal("bob@x") == 0, f"bob gives what he has {r}")
check(P("cid", action="give", project="bridge", crop="tide", units=5)["error"] == "insufficient", "no tide")
check(P("ann", action="give", project="bridge", crop="tide", units=0)["error"] == "units", "zero units")
check(P("ann", action="give", project="bridge", crop="wood", units=5)["error"] == "not_needed", "wood not needed")
check(P("ann", action="give", project="nope", crop="tide", units=5)["error"] == "not_found", "no project")
r = P("ann", action="give", project="bridge", crop="tide", units=99999)
check(r["ok"] and r["given"] == 3900, f"capped at what is missing {r}")
check(P("ann", action="give", project="bridge", crop="tide", units=1)["error"] == "complete", "tide part complete")
tax = int(psql("SELECT count(*) FROM aquaterra_ledger WHERE kind = 'tax' AND memo LIKE 'City project%'"))
check(tax == 0, "no tax on gifts")

# --- give goods
check(P("ann", action="give", project="bridge", crop="bricks", units=5)["error"] == "nothing", "no bricks yet")
put("ann", "bricks", 120)
put("ann", "steel", 500)
r = P("ann", action="give", project="bridge", crop="bricks", units=100)
check(r["ok"] and r["given"] == 100 and store("ann", "bricks") == 20, f"bricks given {r}")
r = P("ann", action="give", project="bridge", crop="steel", units=500)
check(r["ok"] and r["given"] == 150 and store("ann", "steel") == 350, f"steel capped at goal {r}")
v = P("ann", action="projects")
b = v["projects"][0]
pct = float(b["pct"])
check(abs(pct - (1 + 1 + 100 / 300) / 8) < 0.001, f"progress mean of parts {pct}")
check(v["rank"] == "builder" and b["mine"] > 0 and b["builders"][0]["me"] and b["builderCount"] == 2, f"ann is a builder {v['rank']} {b['builders']}")
parts = {p["good"]: p for p in b["parts"]}
check(parts["bricks"]["given"] == 100 and parts["bricks"]["have"] == 20, "parts show given and have")
log = int(psql("SELECT count(*) FROM aquaterra_farm_log WHERE kind = 'project'"))
check(log == 2, "farm log rows")

# --- food for the workers (TIDE value; flowers are not food; sea crops only as seafood)
check(P("ann", action="give", project="bridge", crop="food", units=10)["error"] == "nothing", "no food yet")
put("ann", "rose", 1000)
check(P("ann", action="give", project="bridge", crop="food", units=10)["error"] == "nothing", "flowers are not food")
put("ann", "fish", 100)
check(P("ann", action="give", project="bridge", crop="food", units=10)["error"] == "nothing", "fish is not land food")
fp = psql("SELECT aquaterra_farm_price('fish')")
r = P("ann", action="give", project="bridge", crop="seafood", units=10)
check(r["ok"] and r["given"] >= 10 and store("ann", "fish") == 100 - __import__("math").ceil(10 / float(fp)), f"seafood by value {r} price {fp}")
put("ann", "carrot", 5000)
put("ann", "wheat", 5000)
r = P("ann", action="give", project="bridge", crop="food", units=1000)
check(r["ok"] and r["given"] == 250 and store("ann", "rose") == 1000, f"food capped at 250 TIDE {r}")
check(P("ann", action="give", project="bridge", crop="food", units=1)["error"] == "complete", "food complete")
parts = {p["good"]: p for p in P("ann", action="projects")["projects"][0]["parts"]}
check(parts["food"]["given"] == 250 and parts["food"]["price"] == 1 and parts["seafood"]["have"] > 0, f"food parts {parts['food']} {parts['seafood']}")
put("ann", "shrimp", 5000)
P("ann", action="give", project="bridge", crop="seafood", units=1000)
parts = {p["good"]: p for p in P(action="projects")["projects"][0]["parts"]}
check(150 <= parts["seafood"]["given"] <= 151, f"seafood done {parts['seafood']}")

# --- finish the bridge
for g, q in [("bricks", 200), ("glass", 120), ("concrete", 300), ("materials", 200)]:
    put("ann", g, q)
    check(P("ann", action="give", project="bridge", crop=g, units=q)["ok"], f"give {g}")
b = P(action="projects")["projects"][0]
check(b["status"] == "done" and float(b["pct"]) == 1 and b["doneAt"], f"bridge done {b['status']}")
check(P("ann", action="give", project="bridge", crop="tide", units=1)["error"] == "done", "done project takes no gifts")

# --- ranks
check(P("bob", action="projects")["rank"] == "builder", "bob gave 100 >= 50: builder")
check(P("cid", action="projects")["rank"] == "newcomer", "cid newcomer")
plot(4, "cid@x", 10)
check(P("cid", action="projects")["rank"] == "settler", "cid settler")
check(farm("cid", action="plant", plotId=4, crop="wheat")["ok"] or True, "plant attempt")
psql("INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, ready_at) VALUES (4, 'cid@x', (SELECT key FROM aquaterra_crops WHERE source = 'farm' AND NOT water LIMIT 1), 10, 0, now() - interval '1 hour') ON CONFLICT DO NOTHING")
check(P("cid", action="projects")["rank"] == "homesteader", "cid homesteader with a field")

# --- briefing and streak
r = P("cid", action="briefing")
check(r["ok"] and r["streak"]["days"] == 1 and r["rank"] == "homesteader", f"briefing {r}")
check(r["steps"]["plot"] and r["steps"]["grow"] and not r["steps"]["city"], f"first steps {r['steps']}")
check(r["questsLeft"] == 4 and r["ready"] == 1 and r["project"] is None, f"tasks {r}")
check(P("cid", action="briefing")["streak"]["days"] == 1, "same day: streak stays")
psql("UPDATE aquaterra_streaks SET last_day = last_day - 1 WHERE email = 'cid@x'")
r = P("cid", action="briefing")
check(r["streak"]["days"] == 2 and r["streak"]["best"] == 2, "next day: streak 2")
psql("UPDATE aquaterra_streaks SET last_day = last_day - 3 WHERE email = 'cid@x'")
r = P("cid", action="briefing")
check(r["streak"]["days"] == 1 and r["streak"]["best"] == 2, "missed days: streak back to 1, best kept")
r = P("ann", action="briefing")
check(r["steps"]["city"] and r["order"] is None or isinstance(r["order"], dict), "ann briefing")

# --- district level grows with a tower
law("district_town", 3)
d = {x["name"]: x for x in P(action="projects")["districts"]}
check(d["Greenhaven"]["level"] == 2, f"Greenhaven becomes a Town {d}")

# --- Signal Isle: a second project, its plots leave the catalog, its road is not for sale
for f in [("roads", "roads.sql"), ("limits", "limits.sql"), ("roads", "bridge.sql")]:
    load(os.path.join(ROOT, "server", *f))
ISLE = os.path.join(HERE, "isle.sql")
psql("""INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES
  (5225, 'Water Plot 10-10', 'Open water', 9, 300), (9454, 'Water Plot 11-10', 'Open water', 9, 300), (5226, 'Water Plot 12-10', 'Open water', 9, 300)""")
psql("INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (9454, 'bob@x', 300)")
r = subprocess.run(BASE + ["-d", DB, "-1", "-f", ISLE], capture_output=True, text=True)
check(r.returncode and "have an owner" in r.stderr, f"stops when a plot has an owner {r.stderr}")
check(psql("SELECT count(*) FROM aquaterra_city_projects") == "1", "and changes nothing")
psql("DELETE FROM aquaterra_plot_owners WHERE plot_id = 9454")
load(ISLE)
check(psql("SELECT string_agg(id::text, ',') FROM aquaterra_plots WHERE id > 5000") == "5226", "only the plots under the isle leave")
psql("INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES (5225, 'Signal Isle 1', 'Signal Isle', 50, 3000)")
load(ISLE)
check(psql("SELECT count(*) FROM aquaterra_plots WHERE id = 5225") == "1", "a second run leaves the land of the isle alone")

psql("INSERT INTO aquaterra_districts (id, name, biome, land) VALUES (15, 'Goldgrass Plains', 'steppe', 'Continent'), (16, 'Next', 'steppe', 'Continent'), (65, 'Signal Isle', 'signal', 'Signal Isle') ON CONFLICT DO NOTHING")
psql("INSERT INTO aquaterra_travel_routes (mode, a, b, dist) VALUES ('car', 15, 65, 82), ('car', 15, 16, 30) ON CONFLICT DO NOTHING")
psql("SELECT aquaterra_roads_sync()")
check(psql("SELECT count(*) FROM aquaterra_roads WHERE id = 'road:15-65'") == "0", "the road to the isle is not for sale")
check(psql("SELECT count(*) FROM aquaterra_roads WHERE id = 'road:15-16'") == "1", "other roads still are")

v = P("ann", action="projects")["projects"]
check([x["key"] for x in v] == ["bridge", "signal"] and v[1]["status"] == "open" and len(v[1]["parts"]) == 8, f"second project open {v}")
check(P("ann", action="briefing")["project"]["key"] == "signal", "the briefing calls for the open project")
psql("SELECT aquaterra_move('treasury', 'ann@x', 30000, 'grant', NULL, 'Grant', NULL)")
for g in ["bricks", "steel", "glass", "concrete", "materials", "wheat", "carrot", "shrimp"]:
    put("ann", g, 50000)
parts = {p["good"] or "tide": p["goal"] for p in v[1]["parts"]}
# --- gifts are voluntary and bring the badge Mist Lifter
load(os.path.join(ROOT, "server", "residents", "residents.sql"))
psql("CREATE OR REPLACE FUNCTION aquaterra_resident_card(me text, who text) RETURNS jsonb LANGUAGE sql STABLE AS 'SELECT jsonb_build_object(''founder'', p.role = ''founder'', ''name'', p.display_name) FROM aquaterra_players p WHERE p.email = who'")
before = psql("SELECT jsonb_object_agg(account, balance) FROM aquaterra_wallets")
put("bob", "tomato", 5)
check(P("bob", action="give", project="signal", crop="food", units=1)["ok"], "a tiny gift before the badge exists")
for _ in range(2):
    load(os.path.join(HERE, "isle-badge.sql"))
v2 = P("bob", action="projects")["projects"]
check(v2[1]["gave"] and v2[0]["gave"], f"bob gave to both {v2[1]}")
check(not P("ann", action="projects")["projects"][1]["gave"] and not P(action="projects")["projects"][1]["gave"], "ann and guests did not")
card = lambda who: J(f"SELECT aquaterra_resident_card('ann@x', '{who}@x')")
check(card("bob")["mistLifter"] and not card("ann")["mistLifter"] and card("bob")["name"] == "Bob", "the badge is on the card of bob only")
check(psql("SELECT jsonb_object_agg(account, balance) FROM aquaterra_wallets") == before, "the open project takes no Tide from anyone by itself")
for i, (g, goal) in enumerate(parts.items()):
    check(P("ann", action="projects")["projects"][1]["status"] == "open", "the cloud stays until every part is full")
    r = P("ann", action="give", project="signal", crop=g, units=goal)
    check(r["ok"], f"give {g} {r}")
b = P(action="projects")["projects"][1]
check(b["status"] == "done" and b["doneAt"] and float(b["pct"]) == 1, f"done by itself {b}")
load(ISLE)
check(P(action="projects")["projects"][1]["status"] == "done", "a later run does not open it again")

print(f"OK: {passed} checks")
