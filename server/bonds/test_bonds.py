"""End-to-end test of the Offices and district bonds, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/garage/test_bonds.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_bonds_test"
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
load(R("governance", "base-tables.sql"))
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load(R("governance", f))
load(R("travel", "travel.sql"))
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load(R("arcade", f))
load(R("treasury", "treasury.sql"))
load(R("build", "build.sql"))
load(R("farm", "farm.sql"))
load(R("exchange", "exchange.sql"))
load(R("heritage", "heritage.sql"))
load(R("residents", "residents.sql"))
for _ in range(2):
    load(os.path.join(HERE, "bonds.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_bonds(req)%'") == "1", "farm routes bonds once")

S = {}


def player(email, name, free=5000):
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ({lit(email)}, {lit(name)})")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account) VALUES ({lit(email)}) ON CONFLICT DO NOTHING")
    psql(f"SELECT aquaterra_move('treasury', {lit(email)}, {free}, 'grant', NULL, 'Grant', NULL)")
    psql(f"INSERT INTO aquaterra_locations (email, district_id) VALUES ({lit(email)}, 1)")
    S[email.split('@')[0]] = tok


def bal(acct):
    return int(psql(f"SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = {lit(acct)}), 0)"))


def call(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")




for i, (n, x) in enumerate([("Alpha", 0), ("Beta", 300), ("Gamma", 2000)]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES ({i + 1}, '{n}', 'plains', 'main', {x}, 0) ON CONFLICT (id) DO UPDATE SET cx = {x}, cy = 0")
player("ann@x", "Ann", free=30000)
player("bob@x", "Bob")
player("cat@x", "Cat")

v = call(action="bonds")
check(v["ok"] and v["me"] is None and len(v["districts"]) == 3 and len(v["rules"]["terms"]) == 3, "public view")
check(call(action="bondbuy", id=1, units=100, qty=7)["error"] == "session", "needs session")
check(call("ann", action="bondbuy", id=9, units=100, qty=7)["error"] == "not_found", "district")
check(call("ann", action="bondbuy", id=1, units=100, qty=10)["error"] == "term", "term 7/14/28")
check(call("ann", action="bondbuy", id=1, units=150, qty=7)["error"] == "units", "multiples of 100")
check(call("ann", action="bondbuy", id=1, units=20100, qty=7)["error"] == "limit", "max outstanding")
check(call("cat", action="bondbuy", id=1, units=9000, qty=7)["error"] == "insufficient", "money")
a0, r0 = bal("ann@x"), bal("treasury")
v = call("ann", action="bondbuy", id=2, units=10000, qty=14)
check(v["ok"] and bal("ann@x") == a0 - 10000 and bal("treasury") == r0 + 10000, "bond bought, money to Reserve")
check(v["me"]["outstanding"] == 10000 and v["me"]["bonds"][0]["coupon"] == 700, "coupon 0.5%/day x 14")
check(v["districts"][0]["name"] == "Beta" and v["districts"][0]["bonds"] == 10000, "district backed")
check(call("ann", action="bondredeem")["error"] == "not_ready", "not matured")
psql("UPDATE aquaterra_bonds SET matures_at = now() - interval '1 minute'")
a0 = bal("ann@x")
v = call("ann", action="bondredeem")
check(v["ok"] and v["redeemed"] == 1 and v["tide"] == 10700, "redeemed")
check(10000 + 700 * 0.85 <= bal("ann@x") - a0 <= 10700, "principal back, coupon taxed")
check(v["me"]["coupons"] == 700 and v["me"]["outstanding"] == 0, "coupon shown")

# offices
call("ann", action="bondbuy", id=2, units=20000, qty=28)
b0, s0 = bal("bob@x"), bal("state:treasury")
v = call("bob", action="officeopen", id=2)
check(v["ok"] and bal("bob@x") == b0 - 800 and bal("state:treasury") == s0 + 800, "office opened")
check(call("bob", action="officeopen", id=2)["error"] == "owned", "one per district")
rate = v["me"]["offices"][0]["rate"]
check(abs(rate - min(60, 10 + 20000 * 0.0005)) < 0.01, f"rate {rate}")
check(call("bob", action="officecollect")["error"] == "not_ready", "nothing yet")
psql("UPDATE aquaterra_offices SET settled_at = now() - interval '2 days'")
v = call("cat", action="officeopen", id=2)
check(v["ok"], "second office in Beta")
check(int(psql("SELECT earned FROM aquaterra_offices WHERE email = 'bob@x'")) == 40, "bob settled before the share changed")
psql("UPDATE aquaterra_offices SET settled_at = now() - interval '10 days'")
v = call("cat", action="bonds")
check(abs(v["me"]["offices"][0]["rate"] - 15) < 0.01 and v["me"]["offices"][0]["pending"] == 105, "share halves, capped at 7 days")
b0 = bal("bob@x")
v = call("bob", action="officecollect")
check(v["ok"] and v["collected"] == 105 and 89 <= bal("bob@x") - b0 <= 105, "collected as income")
call("bob", action="officeopen", id=1)
v = call("bob", action="bonds")
r = {o["district"]: o["rate"] for o in v["me"]["offices"]}
check(abs(r["Alpha"] - 10.5) < 0.01 and abs(r["Beta"] - 15.75) < 0.01, f"network bonus 5% {r}")
for w in ["ann", "dan", "eve", "fay"]:
    if w != "ann":
        player(f"{w}@x", w.title())
    call(w, action="officeopen", id=2)
check(call("bob", action="officeopen", id=2)["error"] == "owned" and int(psql("SELECT count(*) FROM aquaterra_offices WHERE district_id = 2")) == 5, "5 seats")
player("gus@x", "Gus")
check(call("gus", action="officeopen", id=2)["error"] == "full", "full")
print(f"OK {passed} checks")
