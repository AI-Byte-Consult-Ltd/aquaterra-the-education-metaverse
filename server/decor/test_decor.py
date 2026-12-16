"""End-to-end test of Decor, Atelier and plot bundles on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/decor/test_decor.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_decor_test"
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
load(R("season", "season.sql"))
load(R("census", "census.sql"))
load(R("roads", "roads.sql"))
load(R("agency", "agency.sql"))
for _ in range(2):
    load(os.path.join(HERE, "decor.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_decor(req)%'") == "1", "farm routes decor once")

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


def call(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def plot(pid, name, owner=None, price=1000):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land) VALUES ({pid}, '{name}{pid}', 'plains', 'main') ON CONFLICT DO NOTHING")
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({pid}, '{pid} Main St', '{name}', 10, {price})")
    psql(f"INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES ({pid}, true, false, false, 'cottage')")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at, income_from) VALUES ({pid}, '{owner}', {price}, now() - interval '30 days', now())")


player("ann@x", "Ann", free=5000)
player("bob@x", "Bob", free=20000)
player("cat@x", "Cat", free=2000)
for i in range(4):
    plot(100 + i, "Alpha", "ann@x")
plot(200, "Beta", "ann@x", price=3000)
plot(300, "Gamma", "bob@x")

# public view
v = call(action="decor")
check(v["ok"] and v["me"] is None and len(v["items"]) == 12 and v["rules"]["slots"] == 3, "public view")
check(call(action="decorbuy", item="flag")["error"] == "session", "buy needs a session")

# buying decor
t0, a0 = bal("state:treasury"), bal("ann@x")
v = call("ann", action="decorbuy", item="fountain")
check(v["ok"] and len(v["me"]["owned"]) == 1 and bal("ann@x") == a0 - 250 and bal("state:treasury") == t0 + 250, "fountain bought, TIDE to the state")
fid = v["me"]["owned"][0]["id"]
check(call("ann", action="decorbuy", item="nope")["error"] == "not_found", "unknown item")
for k in ["statue", "beacon", "flag"]:
    v = call("ann", action="decorbuy", item=k)
ids = {o["item"]: o["id"] for o in v["me"]["owned"]}

# placing
check(call("ann", action="decorplace", id=fid, plotId=300)["error"] == "not_owner", "not on someone else's plot")
v = call("ann", action="decorplace", id=fid, plotId=100)
check(v["ok"] and v["me"]["owned"][0]["plotId"] == 100, "placed")
check(call("ann", action="decorplace", id=fid, plotId=100)["error"] == "placed", "already there")
call("ann", action="decorplace", id=ids["statue"], plotId=100)
call("ann", action="decorplace", id=ids["beacon"], plotId=100)
check(call("ann", action="decorplace", id=ids["flag"], plotId=100)["error"] == "full", "3 slots per plot")
p = {x["id"]: x for x in v["me"]["plots"]}
v = call("ann", action="decor")
p = {x["id"]: x for x in v["me"]["plots"]}
check(p[100]["decor"] == 3 and p[100]["bonus"] == 47, "bonus 10+12+25")
check(v["gallery"][0]["plotId"] == 100 and v["gallery"][0]["owner"].startswith("Ann"), "gallery")

# income: 3 days later
psql("UPDATE aquaterra_decor_owned SET placed_at = now() - interval '3 days'")
psql("UPDATE aquaterra_decor_collected SET at = now() - interval '3 days'")
v = call("ann", action="decor")
check(13.9 <= v["me"]["pending"] <= 14.2, f"pending 1000*1%*47%*3 = 14.1: {v['me']['pending']}")
a0 = bal("ann@x")
v = call("ann", action="decorcollect")
check(v["ok"] and v["collected"] == 14 and 12 <= bal("ann@x") - a0 <= 14, "collected with income tax")
check(call("ann", action="decorcollect")["error"] == "nothing", "nothing left")
# cap at 7 days
psql("UPDATE aquaterra_decor_owned SET placed_at = now() - interval '30 days'")
psql("UPDATE aquaterra_decor_collected SET at = now() - interval '30 days'")
check(32.8 <= call("ann", action="decor")["me"]["pending"] <= 33, "capped at 7 days")
v = call("ann", action="decorremove", id=ids["beacon"])
check(v["ok"] and v["collected"] == 32 and v["me"]["pending"] == 0, "removing settles the bonus")
check(call("ann", action="decorremove", id=ids["beacon"])["error"] == "nothing", "not placed")
check(call("bob", action="decorremove", id=fid)["error"] == "not_found", "not your decor")

# Atelier
check(call("cat", action="designadd", item="fountain", name="x", color="teal", price=300)["error"] == "name", "short name")
check(call("cat", action="designadd", item="fountain", name="Coral Spring", color="black", price=300)["error"] == "color", "colour from palette")
check(call("cat", action="designadd", item="fountain", name="Coral Spring", color="teal", price=100)["error"] == "price", "not below base")
check(call("cat", action="designadd", item="fountain", name="Coral Spring", color="teal", price=6000)["error"] == "price", "not above 20x")
c0, t0 = bal("cat@x"), bal("state:treasury")
v = call("cat", action="designadd", item="fountain", name="Coral Spring", color="teal", price=400)
check(v["ok"] and bal("cat@x") == c0 - 150 and bal("state:treasury") >= t0 + 150, "design fee")
did = v["design"]
check(call("ann", action="designadd", item="flag", name="coral spring", color="rose", price=30)["error"] == "taken", "name taken")
check(v["designs"][0]["royalty"] == 150 and v["designs"][0]["creator"].startswith("Cat"), "design card")
c0, b0, t0 = bal("cat@x"), bal("bob@x"), bal("state:treasury")
v = call("bob", action="designbuy", id=did)
check(v["ok"] and bal("bob@x") == b0 - 400, "bob paid 400")
check(135 <= bal("cat@x") - c0 <= 150, f"royalty to the designer minus income tax: {bal('cat@x') - c0}")
check(v["me"]["owned"][0]["name"] == "Coral Spring" and v["me"]["owned"][0]["bonusPct"] == 10, "copy carries base bonus")
v = call("cat", action="decor")
check(v["me"]["royalties"] == 150 and v["me"]["designs"][0]["sold"] == 1, "designer sees sales")
check(call("bob", action="designretire", id=did)["error"] == "not_found", "only the designer retires")
check(call("cat", action="designretire", id=did)["ok"], "retired")
check(call("bob", action="designbuy", id=did)["error"] == "not_found", "retired design not for sale")

# bundles
check(call("ann", action="bundleadd", plots="100", price=5000)["error"] == "count", "at least 2 plots")
check(call("ann", action="bundleadd", plots="100,300", price=5000)["error"] == "not_owner", "own plots only")
v = call("ann", action="bundleadd", plots="100,101,200", price=6000)
check(v["ok"] and v["bundles"][0]["title"] == "3 plots in Alpha, Beta" and v["bundles"][0]["registry"] == 5000, "bundle listed")
bid = v["bundle"]
check(call("ann", action="bundleadd", plots="101,102", price=100)["error"] == "listed", "plot in one bundle only")
check(call("ann", action="bundlebuy", id=bid)["error"] == "self", "not your own")
a0, b0 = bal("ann@x"), bal("bob@x")
v = call("bob", action="bundlebuy", id=bid)
check(v["ok"] and v["boughtBundle"] == bid, "bob bought the bundle")
owners = psql("SELECT string_agg(owner, ',' ORDER BY plot_id) FROM aquaterra_plot_owners WHERE plot_id IN (100, 101, 200)")
check(owners == "bob@x,bob@x,bob@x", "plots moved")
paid = psql("SELECT string_agg(price_paid::text, ',' ORDER BY plot_id) FROM aquaterra_plot_owners WHERE plot_id IN (100, 101, 200)")
check(paid == "1000,1000,3000", f"price split by registry, capped at registry: {paid}")
check(bob_spent := (b0 - bal("bob@x")) >= 6000, f"bob paid price + duty {bob_spent}")
check(bal("ann@x") - a0 > 5000, "ann got price minus fee and tax (plus settled income)")
check(psql("SELECT count(*) FROM aquaterra_decor_owned WHERE plot_id = 100") == "0", "ann's decor back in her storeroom")
check(call("cat", action="bundlebuy", id=bid)["error"] == "not_found", "sold once")
# a bundle whose plot was sold elsewhere is gone
v = call("bob", action="bundleadd", plots="100,300", price=9000)
psql("UPDATE aquaterra_plot_owners SET owner = 'ann@x' WHERE plot_id = 300")
check(call("cat", action="bundlebuy", id=v["bundle"])["error"] == "gone", "stale bundle gone")
v = call("bob", action="bundleadd", plots="100,101", price=50)
check(call("bob", action="bundlecancel", id=v["bundle"])["ok"], "cancel")
check(J("""SELECT aquaterra_decor('{"action": "nope", "session": "x"}'::jsonb)""")["error"] == "session", "bad session")

print(f"OK {passed} checks")
