"""End-to-end test of the City Freight: contracts, modes, hub share, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/freight/test_freight.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_freight_test"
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
for _ in range(2):
    load(os.path.join(HERE, "freight.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_freight(req)%'") == "1", "farm routes freight once")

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



for i, (n, x, land) in enumerate([("Alpha", 0, "main"), ("Beta", 300, "main"), ("Gamma", 900, "isle"), ("Delta", 600, "main")]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES ({i + 1}, '{n}', 'plains', '{land}', {x}, 0) ON CONFLICT (id) DO UPDATE SET cx = {x}, cy = 0, land = '{land}'")
player("ann@x", "Ann")
player("bob@x", "Bob")
player("hal@x", "Hal")
psql("INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES (1, '1 Mill Rd', 'Alpha', 10, 100), (2, '2 Mill Rd', 'Delta', 10, 100)")
psql("INSERT INTO aquaterra_works (plot_id, owner, kind, factor) VALUES (1, 'ann@x', 'brickworks', 1)")
psql("INSERT INTO aquaterra_travel_hubs (id, kind, district_id, name, x, y, price, owner) VALUES "
     "('station:1', 'station', 1, 'Alpha Central', 0, 0, 100, 'hal@x'), ('station:2', 'station', 2, 'Beta Halt', 300, 0, 100, NULL), "
     "('port:1', 'port', 1, 'Alpha Harbour', 0, 0, 100, NULL), ('port:3', 'port', 3, 'Gamma Quay', 900, 0, 100, NULL)")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x', 'bricks', 10000)")
psql("UPDATE aquaterra_freight_params SET value = 0 WHERE key = 'contracts_per_day'")

v = call(action="freight")
check(v["ok"] and v["me"] is None and len(v["modes"]) == 3 and v["contracts"] == [], "public view, no contracts")
psql("DELETE FROM aquaterra_freight_contracts")
psql("UPDATE aquaterra_freight_params SET value = 8 WHERE key = 'contracts_per_day'")
v = call(action="freight")
check(len(v["contracts"]) == 8, "8 contracts posted")
v = call(action="freight")
check(len(v["contracts"]) == 8, "posted once a day")
# fixed contracts for the checks
psql("DELETE FROM aquaterra_freight_contracts")
day = "(now() AT TIME ZONE 'UTC')::date"
psql(f"INSERT INTO aquaterra_freight_contracts (id, day, district_id, good, units, bonus_pct) VALUES (101, {day}, 2, 'bricks', 2000, 30), (102, {day}, 3, 'bricks', 1000, 40), (103, {day}, 4, 'bricks', 500, 20), (104, {day}, 1, 'bricks', 500, 20)")
check(call(action="freightsend", id=101)["error"] == "session", "needs session")
v = call("ann", action="freight")
o = v["me"]["origins"]
check(len(o) == 1 and o[0]["name"] == "Alpha" and o[0]["station"] and o[0]["port"], f"origin from company {o}")
r = o[0]["routes"]
check(r["101"]["modes"] == ["truck", "train"] and r["102"]["modes"] == ["ferry"] and r["103"]["modes"] == ["truck"] and r["104"]["modes"] == [], f"modes {r}")
check(call("bob", action="freightsend", id=101, item="truck", plotId=1, units=10)["error"] == "origin", "no company, no origin")
check(call("ann", action="freightsend", id=102, item="truck", plotId=1, units=10)["error"] == "mode", "no truck over the sea")
check(call("ann", action="freightsend", id=103, item="train", plotId=1, units=10)["error"] == "mode", "no station at Delta")
check(call("ann", action="freightsend", id=101, item="truck", plotId=1, units=1600)["error"] == "too_big", "truck max")
check(call("ann", action="freightsend", id=103, item="truck", plotId=1, units=600)["error"] == "full", "contract size")
check(call("ann", action="freightsend", id=101, item="train", plotId=1, units=0)["error"] == "units", "units")
price = float(psql("SELECT aquaterra_farm_price('bricks')"))
a0, h0, t0 = bal("ann@x"), bal("hal@x"), bal("state:treasury")
v = call("ann", action="freightsend", id=101, item="train", plotId=1, units=1500)
fee = -(-int(1500 * price * 2.5 * 300) // 10000)
check(v["ok"] and v["fee"] == fee and v["hours"] == 2.5, f"train fee {v.get('fee')} = {fee}, hours {v.get('hours')}")
share = int(fee * 0.2)
check(bal("hal@x") - h0 > 0 and bal("ann@x") == a0 - fee, "fee paid, station owner got a share")
check(t0 + fee - share <= bal("state:treasury") <= t0 + fee, "rest to the State Treasury (plus tax on the share)")
check(int(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'ann@x' AND crop = 'bricks'")) == 8500, "goods loaded")
check(call("ann", action="freightsend", id=101, item="train", plotId=1, units=600)["error"] == "full", "rest of contract only")
tv = call("ann", action="freightsend", id=101, item="truck", plotId=1, units=500)
check(tv["ok"] and tv["fee"] > fee / 3 * 500 / 1500 * 2, "truck dearer per unit than train")
check(call("ann", action="freightdone")["error"] == "not_ready", "not arrived")
psql("UPDATE aquaterra_freight_shipments SET ends_at = now() - interval '1 minute'")
a0 = bal("ann@x")
v = call("ann", action="freightdone")
expect = int(1500 * price * 1.3) + int(500 * price * 1.3)
check(v["ok"] and v["delivered"] == 2 and abs(v["tide"] - expect) <= 1, f"paid {v.get('tide')} ~ {expect}")
check(expect * 0.85 <= bal("ann@x") - a0 <= expect, "income tax taken")
check(v["me"]["earned"] > 0 and v["contracts"][-1]["filled"] == 2000, "earned and contract full")
psql("UPDATE aquaterra_freight_params SET value = 2 WHERE key = 'shipments_per_day'")
check(call("ann", action="freightsend", id=102, item="ferry", plotId=1, units=10)["error"] == "limit", "daily limit")
check(J("""SELECT aquaterra_freight('{"action": "nope", "session": "zz"}'::jsonb)""")["error"] == "session", "bad session")
print(f"OK {passed} checks")
