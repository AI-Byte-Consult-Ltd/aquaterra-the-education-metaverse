"""End-to-end test of the Market News: events move prices, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/freight/test_freight.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_events_test"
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
load(R("tech", "tech.sql"))
load(R("tech", "craft.sql"))
for _ in range(2):
    load(os.path.join(HERE, "events.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_news(req)%'") == "1", "farm routes news once")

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





base = float(psql("SELECT aquaterra_farm_price('wheat')"))
check(base == float(psql("SELECT aquaterra_price_base('wheat')")), "no event, base price")
v = call(action="news")
check(v["ok"] and len(v["active"]) == 1, f"one event posted {v.get('active')}")
check(call(action="news")["active"][0]["id"] == v["active"][0]["id"] and int(psql("SELECT count(*) FROM aquaterra_market_events")) == 1, "once a day")
psql("DELETE FROM aquaterra_market_events")
psql("INSERT INTO aquaterra_market_events (kind, pct, starts_at, ends_at) VALUES ('drought', 35, now() - interval '1 hour', now() + interval '1 day')")
check(abs(float(psql("SELECT aquaterra_farm_price('wheat')")) - round(base * 1.35, 3)) < 0.002, "drought lifts wheat")
check(float(psql("SELECT aquaterra_farm_price('fish')")) == float(psql("SELECT aquaterra_price_base('fish')")), "fish untouched")
psql("INSERT INTO aquaterra_market_events (kind, pct, starts_at, ends_at) VALUES ('bumper', -20, now() - interval '1 hour', now() + interval '1 day')")
check(abs(float(psql("SELECT aquaterra_farm_price('wheat')")) - round(base * 1.35 * 0.8, 3)) < 0.002, "events multiply")
psql("INSERT INTO aquaterra_market_events (kind, pct, starts_at, ends_at) VALUES ('boom', 30, now() - interval '1 hour', now() + interval '1 day'), ('goldrush', 400, now() - interval '1 hour', now() + interval '1 day')")
check(float(psql("SELECT aquaterra_farm_price('gold')")) == round(float(psql("SELECT aquaterra_price_base('gold')")) * 2, 3), "capped at x2")
check(float(psql("SELECT aquaterra_farm_price('furniture')")) == float(psql("SELECT aquaterra_price_base('furniture')")), "crafted untouched")
v = call(action="news")
d = {e["kind"]: e for e in v["active"]}
check(len(v["active"]) == 4 and any(g["good"] == "bricks" and g["price"] > g["base"] for g in d["boom"]["goods"]), "news shows goods before and now")
psql("UPDATE aquaterra_market_events SET ends_at = now() - interval '1 minute' WHERE kind = 'drought'")
check(abs(float(psql("SELECT aquaterra_farm_price('wheat')")) - round(base * 0.8, 3)) < 0.002, "ended event no longer counts")
v = call(action="news")
check(len(v["past"]) == 1 and v["past"][0]["kind"] == "drought", "past events")
# a new day: one more event when fewer than 3 run
psql("DELETE FROM aquaterra_market_events WHERE kind IN ('boom', 'goldrush')")
psql("UPDATE aquaterra_market_events SET starts_at = starts_at - interval '2 days'")
call(action="market")
check(int(psql("SELECT count(*) FROM aquaterra_market_events WHERE ends_at > now()")) == 2, "posted by any farm call")
# farm.sql rerun keeps events in the price
load(R("farm", "farm.sql"))
psql("INSERT INTO aquaterra_market_events (kind, pct, starts_at, ends_at) VALUES ('festival', 40, now() - interval '1 hour', now() + interval '1 day')")
check(float(psql("SELECT aquaterra_farm_price('rose')")) > float(psql("SELECT aquaterra_price_base('rose')")), "farm.sql rerun keeps the hook")
print(f"OK {passed} checks")
