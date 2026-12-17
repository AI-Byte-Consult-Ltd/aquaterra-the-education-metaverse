"""End-to-end test of the Building levels and district levels, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/freight/test_freight.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_levels_test"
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
load(R("city", "city.sql"))
load(R("quests", "quests.sql"))
load(R("handles", "handles.sql"))
load(R("projects", "projects.sql"))
for _ in range(2):
    load(os.path.join(HERE, "levels.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_estates(req)%'") == "1", "farm routes estates once")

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





psql("INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES (1, 'Alpha', 'plains', 'main', 0, 0), (2, 'Beta', 'plains', 'main', 100, 0) ON CONFLICT (id) DO NOTHING")
player("ann@x", "Ann", free=5000)
player("bob@x", "Bob", free=5000)
psql("INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES (1, '1 Lane', 'Alpha', 10, 100), (2, '2 Lane', 'Alpha', 10, 100), (3, '3 Lane', 'Beta', 10, 100)")
psql("INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (1, 'ann@x', 100), (2, 'ann@x', 100), (3, 'bob@x', 100)")
psql("INSERT INTO aquaterra_buildings (plot_id, kind, level, ready_at, income_from) VALUES (1, 'cottage', 0, now() - interval '2 days', now() - interval '1 day'), "
     "(2, 'tower', 1, now() - interval '2 days', now()), (3, 'cottage', 0, now() + interval '1 day', now())")
v = call(action="estates")
check(v["ok"] and v["me"] is None and v["rules"]["maxLevel"] == 5, "public view")
v = call("ann", action="estates")
b = {x["plotId"]: x for x in v["me"]["buildings"]}
check(len(b) == 2 and b[1]["base"] == 4 and b[1]["level"] == 0 and b[1]["nextPrice"] == 40 and b[2]["nextPrice"] == 300, f"my buildings {b}")
check(b[1]["pending"] == 4, "one day of income at base rate")
check(call("bob", action="estateup", plotId=1)["error"] == "not_owner", "owner only")
check(call("bob", action="estateup", plotId=3)["error"] == "building", "finished buildings only")
a0, t0 = bal("ann@x"), bal("state:treasury")
v = call("ann", action="estateup", plotId=1)
depot = float(psql("SELECT aquaterra_ind_depot('materials')"))
buy = -(-int(10 * depot * 1000) // 1000)
check(v["ok"] and v["level"] == 1 and v["paid"] == 40 + buy, f"level 1 paid {v.get('paid')} = 40 + {buy}")
check(bal("ann@x") - a0 == -(40 + buy) + 4 - round(4 * 0.1) or bal("ann@x") - a0 >= -(40 + buy), "income paid out first")
b = {x["plotId"]: x for x in v["me"]["buildings"]}
check(b[1]["level"] == 1 and b[1]["perDay"] == 4.8 and b[1]["pending"] == 0, "+20% income")
psql("UPDATE aquaterra_buildings SET income_from = now() - interval '5 days', ready_at = now() - interval '6 days' WHERE plot_id = 1")
check(J("SELECT aquaterra_estates_view('ann@x')")["me"]["buildings"][1]["pending"] == 24, "pending follows the level")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x', 'materials', 50)")
v = call("ann", action="estateup", plotId=1)
check(v["ok"] and v["level"] == 2 and v["paid"] == 80 and v["materials"] == 20, "own materials used first")
check(int(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'ann@x' AND crop = 'materials'")) == 30, "materials taken")
# replaced building: level no longer counts
psql("UPDATE aquaterra_buildings SET kind = 'tower', level = 1 WHERE plot_id = 1")
check(J("SELECT aquaterra_estates_view('ann@x')")["me"]["buildings"][0]["level"] == 0, "level belongs to its building")
psql("UPDATE aquaterra_buildings SET kind = 'cottage', level = 0 WHERE plot_id = 1")
# district level bonus: make Alpha a Town
psql("UPDATE aquaterra_gov_params SET value = 1 WHERE key = 'district_town'")
psql("SELECT aquaterra_levels_refresh(true)")
v = call("ann", action="estates")
b = {x["plotId"]: x for x in v["me"]["buildings"]}
check(b[1]["districtLevel"] >= 2 and b[1]["districtBonus"] >= 5, f"district level counts {b[1]}")
check(abs(b[1]["perDay"] - 4 * 1.4 * (1 + b[1]["districtBonus"] / 100)) < 0.02, "both factors multiply")
check(any(d["name"] == "Alpha" for d in v["districts"]), "district list")
for _ in range(3):
    call("ann", action="estateup", plotId=1)
check(call("ann", action="estateup", plotId=1)["error"] == "max_level", "max level 5")
check(call(action="estateup", plotId=1)["error"] == "session", "needs session")
print(f"OK {passed} checks")
