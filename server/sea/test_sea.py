"""End-to-end test of Sea & Finds (fishing, finds, plot collections) on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/sea/test_sea.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_sea_test"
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
for _ in range(2):
    load(os.path.join(HERE, "sea.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_sea(req)%'") == "1", "farm routes sea once")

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


def sea(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))


def plot(pid, district, owner=None, water=False, isle=1, coastal=False, price=1000):
    addr = f"Water Plot {pid}" if water else f"{pid} Main St"
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price, isle) VALUES ({pid}, '{addr}', '{district}', 10, {price}, {'-1' if water else isle})")
    psql(f"INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, coastal) VALUES ({pid}, true, false, false, {str(coastal).lower()})")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at) VALUES ({pid}, {lit(owner)}, {price}, now() - interval '30 days')")


player("ann@x", "Ann", free=5000)
player("bob@x", "Bob", free=50)

# public view
v = sea(action="sea")
check(v["ok"] and v["me"] is None, "public view")
check(len(v["sets"]) == 6 and all(len(s["finds"]) == 5 for s in v["sets"]), "6 sets of 5 finds")
check([b["key"] for b in v["boats"]] == ["dinghy", "trawler", "explorer"], "boats")
check(sea(action="fish", boat="dinghy", ground="shallows")["error"] == "session", "fish needs a session")

# boats
check(sea("ann", action="fish", boat="dinghy", ground="shallows")["error"] == "no_boat", "no boat yet")
t0 = bal("state:treasury")
r = sea("ann", action="boatbuy", boat="dinghy")
check(r["ok"] and r["bought"] == "dinghy" and r["me"]["boats"] == ["dinghy"], "dinghy bought")
check(bal("state:treasury") == t0 + 120, "boat price to the State Treasury")
check(sea("ann", action="boatbuy", boat="dinghy")["error"] == "owned", "one boat of a kind")
check(sea("bob", action="boatbuy", boat="trawler")["error"] == "insufficient", "welcome TIDE cannot buy a boat")
check(sea("ann", action="boatbuy", boat="yacht")["error"] == "not_found", "unknown boat")

# fishing
check(sea("ann", action="fish", boat="dinghy", ground="open")["error"] == "boat_small", "open sea needs a trawler")
r = sea("ann", action="fish", boat="dinghy", ground="reef")
check(r["ok"] and r["sailed"]["ground"] == "reef" and len(r["me"]["trips"]) == 1, "sailed to the reef")
check(bal("ann@x") == 1000 + 5000 - 120 - 1, "reef fuel paid")
check(sea("ann", action="fish", boat="dinghy", ground="shallows")["error"] == "at_sea", "one trip a boat")
check(sea("ann", action="haul", boat="dinghy")["error"] == "not_ready", "not back yet")
psql("UPDATE aquaterra_sea_trips SET ends_at = now() - interval '1 minute'")
psql("SELECT setseed(0.42)")
r = sea("ann", action="haul", boat="dinghy")
check(r["ok"] and set(r["hauled"]["catch"]) == {"shrimp", "fish"}, "reef catch")
check(store("ann", "fish") == r["hauled"]["catch"]["fish"] and store("ann", "fish") >= 2, "catch in the storehouse")
check(r["me"]["trips"] == [] and r["me"]["haulsToday"] == 1, "boat is back")
check(sea("ann", action="haul", boat="dinghy")["error"] == "not_found", "nothing to haul twice")

# a pier adds to the catch
fish_before = store("ann", "fish")
plot(900, "Harbour", "ann@x", coastal=True)
psql("INSERT INTO aquaterra_piers (plot_id, level, ready_at) VALUES (900, 1, now() - interval '1 hour')")
check(sea("ann")["me"]["pier"] if False else sea("ann", action="sea")["me"]["pier"], "pier counted")
total = 0
for _ in range(20):
    sea("ann", action="fish", boat="dinghy", ground="shallows")
    psql("UPDATE aquaterra_sea_trips SET ends_at = now() - interval '1 minute' WHERE hauled_at IS NULL")
    r = sea("ann", action="haul", boat="dinghy")
    if not r["ok"]:
        check(r["error"] == "limit", "daily haul limit")
        break
    total += sum(r["hauled"]["catch"].values())
check(sea("ann", action="sea")["me"]["haulsToday"] == 12, "12 hauls a day")
check(total >= 11 * 5 * 0.7 * 1.2 - 11, "pier catch")

# finds
r = sea("ann", action="comb")
check(r["ok"] and "combed" in r, "walk along the shore")
check(sea("ann", action="comb")["error"] == "done", "once a day")
psql("DELETE FROM aquaterra_sea_items WHERE email = 'ann@x'")
check(sea("ann", action="bankset", set="shells")["error"] == "incomplete", "set not complete")
for f in ["cowrie", "scallop", "conch", "nautilus", "pearl"]:
    psql(f"SELECT aquaterra_sea_give('ann@x', '{f}')")
psql("SELECT aquaterra_sea_give('ann@x', 'cowrie')")
b0 = bal("ann@x")
r = sea("ann", action="bankset", set="shells")
check(r["ok"] and r["banked"]["tide"] == 120 and r["banked"]["times"] == 1, "set banked")
check(bal("ann@x") == b0 + 120 - 12, "set reward is income (10% tax)" if True else "")
check(r["me"]["items"] == {"cowrie": 1} and r["me"]["banked"] == {"shells": 1}, "finds used, spare kept")
r = sea("ann", action="findsell", find="cowrie", qty=2)
check(r["error"] == "qty", "cannot sell more than held")
b0 = bal("ann@x")
r = sea("ann", action="findsell", find="cowrie", qty=1)
check(r["ok"] and r["sold"]["tide"] == 2 and bal("ann@x") == b0 + 2, "spare sold to the Museum")
check(sea("ann", action="findsell", find="pearl")["error"] == "qty", "none left")
check(r["leaders"][0]["name"].startswith("Ann") and r["leaders"][0]["sets"] == 1, "leaders")

# rolls stay inside the sets
psql("SELECT setseed(0.1)")
keys = psql("SELECT string_agg(DISTINCT aquaterra_sea_roll(ARRAY['nics'], 60), ',') FROM generate_series(1, 400)").split(",")
check(set(keys) == {"shard", "buoy", "core", "prism", "seed"}, "rolls cover the set")
rare = int(psql("SELECT count(*) FROM (SELECT aquaterra_sea_roll(ARRAY['deep'], 0) k FROM generate_series(1, 2000)) x WHERE k = 'krakeneye'"))
check(20 < rare < 160, f"legendary is rare ({rare}/2000)")

# collections
check(sea("ann", action="collect")["error"] == "nothing", "no collection yet")
psql("UPDATE aquaterra_sea_params SET value = extract(epoch FROM now() - interval '30 days') WHERE key = 'sea_start'")
for i in range(4):
    plot(100 + i, "Gatsbyville", "ann@x", isle=1)
for i in range(3):
    plot(200 + i, "Bay", "ann@x", water=True)
plot(300, "Halcyon", "ann@x", isle=7)
plot(301, "Stormcrest", "ann@x", isle=9)
plot(302, "Gatsbyville", "bob@x", isle=1)
v = sea("ann", action="sea")["me"]
check(v["collections"].get("neighbours") == 4, "4 plots in a district")
check(v["collections"].get("harbour") == 3, "3 water plots")
check(v["collections"].get("islands") == 3, "3 isles, one plot each")
check(v["collections"].get("explorer") == 5, "5 districts")
check("coast" not in v["collections"] and "quarter" not in v["collections"], "not complete ones")
check(v["progress"]["district"] == 4 and v["progress"]["bestDistrict"] == "Gatsbyville" and v["progress"]["water"] == 3, "progress")
# bonus: best per plot, 7 days at most: 4 x 10% (neighbours 5, explorer 5 for one -> max 5... harbour 10)
exp = (4 * 5 + 3 * 10 + 2 * 10 + 1 * 5) / 100 * 10 * 7  # plot income 10 a day each
# plots: 4 Gatsbyville (5%, one also explorer 5%) , 3 water 10% (one also explorer), 300 & 301 islands 10%, 900 Harbour islands? isle 1 -> dearest of isle 1
check(abs(v["pending"] - float(psql("SELECT round(aquaterra_sea_pending('ann@x'), 2)"))) < 0.02, "pending shown")
check(v["pending"] > 30, f"bonus waits ({v['pending']})")
b0 = bal("ann@x")
r = sea("ann", action="collect")
check(r["ok"] and r["collected"] == int(v["pending"]), "collected")
check(bal("ann@x") == b0 + r["collected"] - round(r["collected"] * 0.1), "collection bonus is income")
check(sea("ann", action="collect")["error"] == "nothing", "starts again from now")
check(sea("bob", action="sea")["me"]["collections"] == {}, "Bob has none")
psql("UPDATE aquaterra_sea_collected SET at = now() - interval '100 days'")
check(float(psql("SELECT aquaterra_sea_pending('ann@x')")) <= v["pending"] * 1.01 + 1, "capped at 7 days")

print("OK", passed, "checks")
