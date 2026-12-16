"""End-to-end test of the Garage: vehicles, trade routes and races, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/garage/test_garage.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_garage_test"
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
    load(os.path.join(HERE, "garage.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_garage(req)%'") == "1", "farm routes garage once")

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
player("ann@x", "Ann")
player("bob@x", "Bob", free=20000)
player("cat@x", "Cat")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x', 'coffee', 1000)")

v = call(action="garage")
check(v["ok"] and v["me"] is None and len(v["vehicles"]) == 5, "public view")
check(call(action="vehiclebuy", item="car")["error"] == "session", "needs session")
a0, t0 = bal("ann@x"), bal("state:treasury")
v = call("ann", action="vehiclebuy", item="car")
check(v["ok"] and v["me"]["garage"] == ["car"] and bal("ann@x") == a0 - 600 and bal("state:treasury") == t0 + 600, "car bought")
check(call("ann", action="vehiclebuy", item="car")["error"] == "owned", "once")
check(v["me"]["here"]["name"] == "Alpha" and len(v["me"]["destinations"]) == 2, "destinations from here")
d = {x["name"]: x for x in v["me"]["destinations"]}
check(d["Beta"]["dist"] == 300 and d["Beta"]["premium"] == 17 and d["Gamma"]["premium"] == 40, "distance premium")

check(call("ann", action="routego", item="truck", id=2, crop="coffee", units=10)["error"] == "no_vehicle", "own vehicle only")
check(call("ann", action="routego", item="car", id=2, crop="coffee", units=700)["error"] == "hold", "hold limit")
check(call("ann", action="routego", item="car", id=2, crop="tea", units=10)["error"] == "nothing", "goods in store")
check(call("ann", action="routego", item="car", id=1, crop="coffee", units=10)["error"] == "not_found", "not to here")
v = call("ann", action="routego", item="car", id=2, crop="coffee", units=500)
check(v["ok"] and v["hours"] == 3 and v["me"]["runs"][0]["units"] == 500, "run started, 300 tiles / 100 per h")
check(int(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'ann@x' AND crop = 'coffee'")) == 500, "goods loaded")
check(call("ann", action="routego", item="car", id=3, crop="coffee", units=10)["error"] == "busy", "one trip per vehicle")
check(call("ann", action="routedone")["error"] == "not_ready", "not arrived yet")
prem = v["premium"]
psql("UPDATE aquaterra_trade_runs SET ends_at = now() - interval '1 minute'")
a0 = bal("ann@x")
v = call("ann", action="routedone")
price = float(psql("SELECT aquaterra_farm_price('coffee')"))
expect = int(500 * price * (1 + prem / 100))
check(v["ok"] and v["delivered"] == 1 and v["tide"] == expect, f"paid {v.get('tide')} = {expect}")
check(expect * 0.85 <= bal("ann@x") - a0 <= expect, "income tax taken")
check(v["me"]["earned"] == expect, "earned shown")

# races
check(call("ann", action="raceenter", item="truck")["error"] == "no_vehicle", "race own vehicle")
call("bob", action="vehiclebuy", item="jet")
check(call("bob", action="raceenter", item="jet")["error"] == "no_race", "no jets in races")
call("bob", action="vehiclebuy", item="scooter")
call("cat", action="vehiclebuy", item="truck")
for w, k in [("ann", "car"), ("bob", "scooter"), ("cat", "truck")]:
    check(call(w, action="raceenter", item=k)["ok"], f"{w} entered")
check(call("ann", action="raceenter", item="car")["error"] == "entered", "once a day")
v = call(action="garage")
check(v["race"]["pool"] == 30 and len(v["race"]["runners"]) == 3, "pool and runners")
psql("UPDATE aquaterra_race_entries SET day = day - 1")
before = {w: bal(f"{w}@x") for w in ["ann", "bob", "cat"]}
v = call(action="garage")
res = v["lastRace"]["results"]
check([r["place"] for r in res] == [1, 2, 3] and sum(r["prize"] for r in res) == 30 + 50, f"prizes {res}")
gains = sum(bal(f"{w}@x") - before[w] for w in before)
check(70 <= gains <= 80, f"paid out minus tax {gains}")
check(bal("race:pool") == 0, "pool emptied")
v = call(action="garage")
check(int(psql("SELECT count(*) FROM aquaterra_races")) == 1, "race run once")
check(J("""SELECT aquaterra_garage('{"action": "nope", "session": "zz"}'::jsonb)""")["error"] == "session", "bad session")
print(f"OK {passed} checks")
