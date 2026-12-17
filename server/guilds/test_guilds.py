"""End-to-end test of the Guilds: treasury, dividends, joint factories, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/freight/test_freight.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_guilds_test"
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
    load(os.path.join(HERE, "guilds.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_guilds(req)%'") == "1", "farm routes guilds once")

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
player("ann@x", "Ann", free=10000)
player("bob@x", "Bob", free=3000)
player("cat@x", "Cat", free=500)
v = call(action="guilds")
check(v["ok"] and v["me"] is None and v["ranking"] == [] and len(v["kinds"]) == 8, f"public view {len(v['kinds'])}")
check(call("ann", action="guildcreate", name="ab")["error"] == "name", "name too short")
t0 = bal("state:treasury")
v = call("ann", action="guildcreate", name="Tide Traders")
check(v["ok"] and v["me"]["guild"]["isLeader"] and bal("state:treasury") == t0 + 1000, "founded for 1000")
gid = v["founded"]
check(call("cat", action="guildcreate", name="Tide Traders")["error"] in ("taken", "insufficient"), "name taken or no money")
check(call("ann", action="guildjoin", id=gid)["error"] == "member", "one guild")
check(call("bob", action="guildjoin", id=gid)["ok"] and call("cat", action="guildjoin", id=gid)["ok"], "join")
check(call("ann", action="guildleave")["error"] == "leader", "leader leaves last")
v = call("ann", action="guilddeposit", units=6000)
check(v["ok"] and v["me"]["guild"]["cash"] == 6000, "deposit")
call("bob", action="guilddeposit", units=2000)
check(call("bob", action="guildbuild", item="timber")["error"] == "leader_only", "leader builds")
check(call("ann", action="guildbuild", item="brickworks")["error"] == "not_found", "only extraction")
v = call("ann", action="guildbuild", item="timber")
check(v["ok"] and v["me"]["guild"]["cash"] == 8000 - 1200, "timber factory for 1200")
fid = v["built"]
check(call("bob", action="guildcollect")["error"] == "not_ready", "nothing yet")
psql("UPDATE aquaterra_guild_factories SET since = now() - interval '12 hours'")
v = call("bob", action="guildcollect")
check(v["ok"] and v["collected"] == 40 and v["me"]["guild"]["stock"][0]["units"] == 40, f"member collects 80/day x 0.5 {v.get('collected')}")
psql("UPDATE aquaterra_guild_factories SET since = now() - interval '10 days'")
v = call("bob", action="guildcollect")
check(v["collected"] == 160, "cap 48 h")
v = call("ann", action="guildlevel", id=fid)
check(v["ok"] and v["level"] == 2 and v["me"]["guild"]["cash"] == 6800 - 2400, "level 2 costs 2x")
check(v["me"]["guild"]["factories"][0]["perDay"] == 120, "level adds 50%")
price = float(psql("SELECT aquaterra_farm_price('wood')"))
g0 = bal(f"guild:{gid}")
v = call("ann", action="guildsell", crop="wood", units=200)
check(v["ok"] and v["tide"] == int(200 * price) and bal(f"guild:{gid}") > g0, "sold to the Reserve into the treasury")
psql("UPDATE aquaterra_guild_params SET value = 250 WHERE key = 'sell_per_day'")
check(call("ann", action="guildsell", crop="wood", units=0)["error"] == "units", "units")
check(call("ann", action="guildsell", crop="wood", units=100)["error"] == "limit", "daily sell limit")
a0, b0, c0 = bal("ann@x"), bal("bob@x"), bal("cat@x")
cash = bal(f"guild:{gid}")
v = call("ann", action="guildpay", units=4000)
check(v["ok"] and v["paid"] == 4000 and bal("ann@x") - a0 == 3000 and bal("bob@x") - b0 == 1000 and bal("cat@x") == c0, "dividends by stake")
check(call("ann", action="guildpay", units=999999)["error"] == "treasury", "treasury limit")
check(len(call(action="guilds")["ranking"]) == 1, "ranking")
call("bob", action="guildleave"); call("cat", action="guildleave")
a0 = bal("ann@x"); cash = bal(f"guild:{gid}")
v = call("ann", action="guildleave")
check(v["ok"] and v["refund"] == cash and bal("ann@x") == a0 + cash and v["ranking"] == [], "last leader closes the guild")
check(call("bob", action="guildcreate", name="Tide Traders")["ok"], "name free again")
print(f"OK {passed} checks")
