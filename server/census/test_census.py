"""End-to-end test of Census and district rating on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/sea/test_census.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_census_test"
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
R = lambda *p: os.path.join(ROOT, "server", *p)
load(os.path.join(GOV, "base-tables.sql"))
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load(os.path.join(GOV, f))
load(R("travel", "travel.sql"))
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load(R("arcade", f))
load(R("treasury", "treasury.sql"))
load(R("build", "build.sql"))
load(R("build", "piers.sql"))
load(R("farm", "farm.sql"))
load(R("exchange", "exchange.sql"))
load(R("heritage", "heritage.sql"))
load(R("orbit", "orbit.sql"))
load(R("industry", "industry.sql"))
load(R("city", "city.sql"))
load(R("quests", "quests.sql"))
load(R("residents", "residents.sql"))
load(R("handles", "handles.sql"))
load(R("projects", "projects.sql"))
load(R("tech", "tech.sql"))
load(R("tech", "craft.sql"))
load(R("travel", "boats.sql"))
load(R("career", "career.sql"))
load(R("farm", "farm.sql"))
load(R("sea", "sea.sql"))
load(R("hunt", "hunt.sql"))
load(R("season", "season.sql"))
for _ in range(2):
    load(os.path.join(HERE, "census.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_census(req)%'") == "1", "farm routes census once")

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


def census(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))




def district(did, name):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land) VALUES ({did}, '{name}', 'plains', 'main') ON CONFLICT (id) DO NOTHING")


def plot(pid, name, owner=None, starter="cottage"):
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({pid}, '{pid} Main St', '{name}', 10, 1000)")
    psql(f"INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES ({pid}, true, false, false, '{starter}')")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({pid}, '{owner}', 1000)")


player("ann@x", "Ann")
player("bob@x", "Bob")
player("cat@x", "Cat")
for i, n in enumerate(["Alpha", "Beta", "Gamma", "Delta"]):
    district(i + 1, n)
for i in range(3):
    plot(100 + i, "Alpha", "ann@x")
plot(103, "Alpha", "bob@x")
plot(200, "Beta", "bob@x")
plot(300, "Gamma")
plot(400, "Delta")

a0, b0 = bal("ann@x"), bal("bob@x")
v = census(action="census")
check(v["ok"] and v["taken"] == 1 and v["census"]["n"] == 1, "first look takes census 1")
d = {x["name"]: x for x in v["districts"]}
check(len(v["districts"]) == 4 and v["districts"][0]["name"] == "Alpha" and d["Alpha"]["rank"] == 1, "Alpha first")
check(d["Alpha"]["owners"] == 2 and d["Alpha"]["plots"] == 4 and d["Alpha"]["score"] > d["Beta"]["score"] > 0, "owners and score")
check(d["Gamma"]["score"] == 0 and d["Alpha"]["level"] >= 1, "empty district scores 0")
check(v["me"] is None and d["Alpha"]["mine"] == 0, "public view")
aw = {(x["kind"], x["district"]): x for x in v["awards"]}
check(("top", "Alpha") in aw and aw[("top", "Alpha")]["tide"] == 200 and len(aw) == 1, "top prize, no rising at the first census")
gain_a, gain_b = bal("ann@x") - a0, bal("bob@x") - b0
check(gain_a + gain_b <= 200 and 130 <= gain_a <= 150 and 45 <= gain_b <= 50, f"prize by plots: {gain_a} {gain_b}")
v = census("ann", action="census")
check(v["taken"] is None and v["me"]["won"] == 150 and v["districts"][0]["mine"] == 3, "not again before 7 days, my share")
check(int(psql("SELECT count(*) FROM aquaterra_census")) == 4, "one census written")

# Delta grows: cat builds there; a week later Delta has climbed
for i in range(4):
    plot(410 + i, "Delta", "cat@x")
psql("UPDATE aquaterra_census SET at = now() - interval '8 days'")
c0 = bal("cat@x")
v = census("cat", action="census")
d = {x["name"]: x for x in v["districts"]}
check(v["taken"] == 2 and d["Delta"]["was"] == 3 and d["Delta"]["rank"] == 2, "census 2, Delta climbed")
aw = {x["kind"]: x for x in v["awards"]}
check(aw["rising"]["district"] == "Delta" and aw["rising"]["tide"] == 100, "rising prize")
check(85 <= bal("cat@x") - c0 <= 100 and v["me"]["last"] == 100, "rising prize to Delta landowners")
check(J("""SELECT aquaterra_census('{"action": "nope"}'::jsonb)""")["error"] == "action", "unknown action")

print(f"OK {passed} checks")
