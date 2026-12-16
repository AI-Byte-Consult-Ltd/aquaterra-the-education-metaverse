"""End-to-end test of Seasons and the Season Pass on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/sea/test_season.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_season_test"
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
for _ in range(2):
    load(os.path.join(HERE, "season.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_season(req)%'") == "1", "farm routes season once")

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


def season(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))



def log(table, kind, n, who="ann@x"):
    for _ in range(n):
        psql(f"INSERT INTO {table} (email, kind) VALUES ('{who}', '{kind}')")


player("ann@x", "Ann", free=1000)
player("bob@x", "Bob")

v = season(action="season")
check(v["ok"] and v["me"] is None and v["season"]["n"] == 1 and v["season"]["key"] == "tides", "public view, season 1")
check(len(v["missions"]) == 9 and len(v["levels"]) == 20, "9 missions, 20 levels")
check(v["levels"][4]["free"]["find"] == "rare" and v["levels"][9]["gold"]["find"] == "relic", "find rewards")
check(season(action="checkin")["error"] == "session", "check-in needs a session")

r = season("ann", action="checkin")
check(r["ok"] and r["checkin"] == 20 and r["me"]["xp"] == 20 and r["me"]["checkedIn"], "check-in")
check(season("ann", action="checkin")["error"] == "done", "one check-in a day")
check(season("ann", action="seasonclaim")["error"] == "nothing", "nothing to claim at level 0")

log("aquaterra_farm_log", "harvest", 10)
log("aquaterra_sea_log", "haul", 11)
r = season("ann", action="season")
check(r["me"]["xp"] == 170 and r["me"]["counts"]["haul"] == 11, "mission not done until the target")
log("aquaterra_sea_log", "haul", 1)
r = season("ann", action="season")
check(r["me"]["xp"] == 320 and r["me"]["level"] == 3, "two missions done: level 3")

a0 = bal("ann@x")
r = season("ann", action="seasonclaim")
check(r["ok"] and r["claimed"]["rewards"] == 3 and r["claimed"]["tide"] == 30, "three free rewards")
check(27 <= bal("ann@x") - a0 <= 30, "reward paid from the Reserve")
check(season("ann", action="seasonclaim")["error"] == "nothing", "claimed once")

check(season("bob", action="seasonpass")["error"] == "insufficient", "welcome TIDE cannot buy the pass")
t0 = bal("state:treasury")
r = season("ann", action="seasonpass")
check(r["ok"] and r["me"]["gold"], "Gold Pass bought")
check(bal("state:treasury") == t0 + 300, "pass price to the State Treasury")
check(season("ann", action="seasonpass")["error"] == "owned", "one pass a season")
r = season("ann", action="seasonclaim")
check(r["claimed"]["rewards"] == 3 and r["claimed"]["tide"] == 75, "gold rewards for levels already reached")

log("aquaterra_sea_log", "comb", 7)
log("aquaterra_sea_log", "set", 1)
r = season("ann", action="season")
check(r["me"]["level"] == 6, "level 6")
r = season("ann", action="seasonclaim")
check(r["claimed"]["rewards"] == 6 and r["claimed"]["tide"] == 3 * 10 + 3 * 25 and len(r["claimed"]["finds"]) == 1, "levels 4-6 on both tracks, a rare find on 5")
f = r["claimed"]["finds"][0]
check(psql(f"SELECT rarity FROM aquaterra_sea_finds WHERE key = '{f}'") == "3", "rare find")
check(len(r["me"]["claimed"]) == 12, "12 claims")
check(psql("SELECT aquaterra_season_level(99999)") == "20", "level cap")
check(r["leaders"][0]["name"].startswith("Ann") and r["leaders"][0]["gold"], "leaders")

# the next season starts from zero
psql("UPDATE aquaterra_season_params SET value = value - 29 * 86400 WHERE key = 'first_start'")
for t in ["aquaterra_farm_log", "aquaterra_sea_log"]:
    psql(f"UPDATE {t} SET at = now() - interval '2 days'")
r = season("ann", action="season")
check(r["season"]["n"] == 2 and r["season"]["key"] == "embers", "season 2")
check(r["me"]["xp"] == 0 and r["me"]["claimed"] == [] and not r["me"]["gold"], "season 2 from zero")
check(season("ann", action="seasonclaim")["error"] == "nothing", "nothing in season 2 yet")

print(f"OK {passed} checks")
