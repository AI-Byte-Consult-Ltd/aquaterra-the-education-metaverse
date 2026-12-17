"""End-to-end test of the Storehouse rent and warehouses, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/freight/test_freight.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_storage_test"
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
load(R("orbit", "orbit.sql"))
load(R("industry", "industry.sql"))
# only the State storehouse table and its put function (the rest of statestock.sql needs agency, roads, city)
_ss = open(R("statestock", "statestock.sql")).read()
psql(_ss[_ss.index("CREATE TABLE IF NOT EXISTS aquaterra_state_stock ("):_ss.index("-- The Orbit resource")])
load(R("freight", "freight.sql"))
for _ in range(2):
    load(os.path.join(HERE, "storage.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_storage(req)%'") == "1", "farm routes storage once")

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




psql("INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES (1, 'Alpha', 'plains', 'main', 0, 0) ON CONFLICT (id) DO NOTHING")
player("ann@x", "Ann", free=100)
player("bob@x", "Bob", free=5000)
v = call(action="storage")
check(v["ok"] and v["me"] is None and v["rules"]["free"] == 5000, "public view")
v = call("ann", action="storage")
check(v["me"]["used"] == 0 and v["me"]["space"] == 5000 and v["me"]["rent"] == 0, "empty store, no rent")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x', 'bricks', 25000), ('ann@x', 'wood', 1000)")
v = call("ann", action="storage")
check(v["me"]["used"] == 26000 and v["me"]["rent"] == 42, f"rent 21k over -> 42/day {v['me']['rent']}")
# nothing charged within the hour after the last settlement
a0 = bal("ann@x")
call("ann", action="market")
check(bal("ann@x") == a0, "no charge within an hour")
# two days later: 84 TIDE due, Ann has 100 free
psql("UPDATE aquaterra_storage SET settled_at = now() - interval '2 days' WHERE email = 'ann@x'")
t0 = bal("state:treasury")
call("ann", action="market")
check(bal("ann@x") == a0 - 84 and bal("state:treasury") == t0 + 84, "rent through any farm call")
# 3 more days: 126 due, 16 free left -> rest in goods (bricks, largest stock)
psql("UPDATE aquaterra_storage SET settled_at = now() - interval '3 days' WHERE email = 'ann@x'")
call("ann", action="storage")
check(bal("ann@x") == 0, "cash used up")
price = float(psql("SELECT aquaterra_farm_price('bricks')"))
taken = 25000 - int(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'ann@x' AND crop = 'bricks'"))
check(taken == -(-110 // price) or abs(taken * price - 110) < price + 0.01, f"goods for the rest {taken}")
check(int(psql("SELECT units FROM aquaterra_state_stock WHERE good = 'bricks'")) == taken, "goods to the State storehouse")
check(int(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'ann@x' AND crop = 'wood'")) == 1000, "other goods untouched")
# cap of 7 days
psql("INSERT INTO aquaterra_storage (email, settled_at) VALUES ('bob@x', now() - interval '40 days')")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('bob@x', 'wood', 6000)")
b0 = bal("bob@x")
v = call("bob", action="storage")
check(b0 - bal("bob@x") == 14, f"at most 7 days {b0 - bal('bob@x')}")
v = call("bob", action="warehousebuy")
check(v["ok"] and v["built"] == 1 and v["me"]["space"] == 10000 and v["me"]["rent"] == 0 and v["me"]["nextPrice"] == 800, "warehouse adds space")
check(b0 - 14 - 400 == bal("bob@x"), "warehouse price")
check(call("ann", action="warehousebuy")["error"] == "insufficient", "needs TIDE")
check(call(action="warehousebuy")["error"] == "session", "needs session")
print(f"OK {passed} checks")
