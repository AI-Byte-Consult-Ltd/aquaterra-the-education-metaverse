"""End-to-end test of the week streak prize and the explorer prize on a scratch Postgres.

  python3 server/rewards/test_rewards.py

Loads everything the briefing and travel need, projects.sql, then rewards.sql (twice).
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
PROJ = os.path.join(ROOT, "server", "projects")
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_rewards_test"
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
load(os.path.join(PROJ, "projects.sql"))
for i, n in enumerate(["Greenhaven", "Obsidian Ridge", "Coral Bay"]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES ({i + 1}, '{n}', 'temperate', 'Continent', {i * 10}, 0) ON CONFLICT DO NOTHING")
psql("INSERT INTO aquaterra_travel_routes (mode, a, b, dist) VALUES ('car', 1, 2, 50), ('car', 2, 3, 50)")
psql("UPDATE aquaterra_districts SET capital = (id = 1)")

S = {}


def player(email, name, free=0):
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ({lit(email)}, {lit(name)})")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account) VALUES ({lit(email)}) ON CONFLICT DO NOTHING")
    if free:
        psql(f"SELECT aquaterra_move('treasury', {lit(email)}, {free}, 'grant', NULL, 'Grant', NULL)")
    S[email.split('@')[0]] = tok


bal = lambda a: int(psql(f"SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = {lit(a)}), 0)"))
# the test runs in one real day: forget the prize of today before the next simulated day
nextday = lambda who, days=None: psql("DELETE FROM aquaterra_streak_prizes WHERE email = '" + who + "@x'; UPDATE aquaterra_streaks SET last_day = last_day - 1"
    + ("" if days is None else f", days = {days}") + " WHERE email = '" + who + "@x'")
law = lambda k, v: psql(f"UPDATE aquaterra_gov_params SET value = {v} WHERE key = '{k}'")


def req(fn, who, **kw):
    kw["session"] = S[who]
    return J(f"SELECT {fn}({lit(json.dumps(kw))}::jsonb)")


brief = lambda who: req("aquaterra_farm", who, action="briefing")
go = lambda who, to: req("aquaterra_travel", who, action="go", legs=[{"mode": "car", "to": to}])

player("ann@x", "Ann", free=1000)
player("old@x", "Old", free=1000)
# Old travelled before the prizes existed
psql("INSERT INTO aquaterra_locations (email, district_id) VALUES ('old@x', 2)")
psql("INSERT INTO aquaterra_trips (email, from_district, to_district, legs, fare, tax) VALUES ('old@x', 1, 2, '[]', 0, 0)")

for _ in range(2):
    r = subprocess.run(BASE + ["-d", DB, "-f", os.path.join(HERE, "rewards.sql")], capture_output=True, text=True)
    check(r.returncode == 0, f"rewards.sql loads: {r.stderr}")
    check(r.stdout.strip().splitlines()[-1] == "t|t", f"briefing and travel patched {r.stdout}")
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_projects' AND prosrc LIKE '%aquaterra_streak_week(me) || aquaterra_streak_week%'") == "0", "patched only once")
check(psql("SELECT count(*) FROM aquaterra_explorer_visits WHERE email = 'old@x' AND prize = 0") == "2", "the past counts as visited, unpaid")

# --- week streak
r = brief("ann")
check(r["ok"] and r["streak"]["days"] == 1 and r["streak"]["weekDay"] == 1 and r["streak"]["prize"] is None and r["streak"]["nextPrize"] == 100, f"day 1 {r['streak']}")
nextday("ann", 6)
a0, t0 = bal("ann@x"), bal("treasury")
r = brief("ann")["streak"]
check(r["days"] == 7 and r["weekDay"] == 7 and r["prize"] == 100, f"day 7 pays 100 {r}")
check(bal("ann@x") - a0 == 100 and t0 - bal("treasury") == 100, "paid from the Reserve")
check(psql("SELECT count(*) FROM aquaterra_ledger WHERE kind = 'streak_prize' AND to_account = 'ann@x'") == "1", "ledger kind streak_prize")
r = brief("ann")["streak"]
check(r["prize"] == 100 and bal("ann@x") - a0 == 100, "same day again: shown, not paid twice")
nextday("ann")
r = brief("ann")["streak"]
check(r["days"] == 8 and r["weekDay"] == 1 and r["prize"] is None and r["nextPrize"] == 150, f"week 2 starts, next 150 {r}")
nextday("ann", 13)
a0 = bal("ann@x")
r = brief("ann")["streak"]
check(r["days"] == 14 and r["prize"] == 150 and bal("ann@x") - a0 == 150, f"day 14 pays 150 {r}")
nextday("ann", 69)
check(brief("ann")["streak"]["prize"] == 500, "the ladder stops at streak_week_max")
psql("UPDATE aquaterra_streaks SET days = 20, last_day = last_day - 3 WHERE email = 'ann@x'")
r = brief("ann")["streak"]
check(r["days"] == 1 and r["nextPrize"] == 100, "a missed day starts the ladder again")
# empty Reserve: recorded as 0, honestly
nextday("ann", 6)
psql("UPDATE aquaterra_wallets SET balance = 10 WHERE account = 'treasury'")
r = brief("ann")["streak"]
check(r["prize"] == 0, f"empty Reserve pays 0 {r}")
psql("UPDATE aquaterra_wallets SET balance = 1000000 WHERE account = 'treasury'")

# --- explorer
r = brief("ann")["streak"]
check(r["districts"] == 3 and r["explorePrize"] == 25, f"explorer numbers {r}")
w = req("aquaterra_travel", "ann", action="where")
home = w["me"]["districtId"]
check(home == 1 and r["explored"] <= 1, f"Ann starts in Greenhaven {w} {r}")
a0 = bal("ann@x")
r = go("ann", 2)
check(r["ok"] and r["explorer"] == [{"district": 2, "name": "Obsidian Ridge", "prize": 25}], f"first visit pays {r.get('explorer')}")
check(bal("ann@x") == a0 - r["fare"] + 25, "prize in the wallet")
r = go("ann", 1)
check(r["ok"] and r["explorer"] == [], f"home again pays nothing {r.get('explorer')}")
r = go("ann", 2)
check(r["explorer"] == [], "second visit pays nothing")
r = go("ann", 3)
check(r["explorer"][0]["prize"] == 25, "Coral Bay pays")
check(brief("ann")["streak"]["explored"] == 3, "3 of 3 explored")
check(psql("SELECT count(*) FROM aquaterra_ledger WHERE kind = 'explore_prize' AND to_account = 'ann@x'") == "2", "two explorer prizes in the ledger")
# daily cap
law("explore_daily_max", 0)
psql("INSERT INTO aquaterra_locations (email, district_id) VALUES ('old@x', 2) ON CONFLICT DO NOTHING")
r = go("old", 3)
check(r["ok"] and r["explorer"] == [{"district": 3, "name": "Coral Bay", "prize": 0}], f"over the daily cap: visited, 0 {r.get('explorer')}")
# a broken prize never stops the trip
law("explore_daily_max", 5)
psql("DELETE FROM aquaterra_explorer_visits WHERE email = 'old@x' AND district_id = 2")
psql("UPDATE aquaterra_gov_params SET value = 'NaN' WHERE key = 'explore_district_prize'")
r = go("old", 2)
check(r["ok"], f"trip goes on even when the prize fails {r}")

print(f"OK: {passed} checks")
