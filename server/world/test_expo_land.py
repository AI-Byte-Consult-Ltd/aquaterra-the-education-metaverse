"""The ground of Expo Park and Expo Hills (expo-land.sql, expo-land-clear.sql): nothing grows or stands under it.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/world/test_expo_land.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_expo_test"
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
for _ in range(2):
    load(os.path.join(ROOT, "server", "industry", "industry.sql"))
    load(os.path.join(ROOT, "server", "industry", "handover.sql"))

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


def ind(who=None, **kw):
    return farm(who, **kw)


def build(who, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    req["session"] = S[who]
    return J(f"SELECT aquaterra_build({lit(json.dumps(req))}::jsonb)")


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))


def farm(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def plot(pid, owner, tiles=10, buildable=True, starter="none", water=False, district="Greenhaven"):
    addr = f"Water Plot {pid}-1" if water else f"{pid} Field Road"
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({pid}, '{addr}', '{district}', {tiles}, {tiles * 60})")
    psql(f"INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES ({pid}, {buildable}, false, false, '{starter}')")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({pid}, {lit(owner)}, {tiles * 60})")



for i, (n, b) in enumerate([("Greenhaven", "temperate"), ("Obsidian Ridge", "volcanic"), ("Amber Sands", "desert"), ("Forgeworks", "industrial")]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land) VALUES ({i + 1}, '{n}', '{b}', 'Continent') ON CONFLICT DO NOTHING")
player("ann@x", "Ann", free=5000)
player("bob@x", "Bob", free=0)
plot(4, "ann@x", 20, water=True, buildable=False)
for i in (5141, 5212, 5316):
    plot(i, "ann@x", 20, water=True, buildable=False)
plot(5140, "bob@x", 20, water=True, buildable=False)
FISH = psql("SELECT key FROM aquaterra_crops WHERE key = 'fish'")
rows = lambda sql: psql(sql).splitlines()

# before the rule: farms and a platform under the ground, as it was
for i in (4, 5141, 5212):
    check(farm("ann", action="plant", plotId=i, crop=FISH)["ok"], f"a sea farm on {i}")
check(ind("ann", action="setup", plotId=5316, works="oilrig")["ok"], "a platform")
psql("INSERT INTO aquaterra_farm_fields SELECT (jsonb_populate_record(f, jsonb_build_object('plot_id', 5140, 'owner', 'bob@x'))).* FROM aquaterra_farm_fields f WHERE plot_id = 5141")
for _ in range(2):
    load(os.path.join(HERE, "expo-land.sql"))
check(psql("SELECT count(*) FROM aquaterra_farm_fields") == "4" and psql("SELECT count(*) FROM aquaterra_works") == "1", "the rule alone takes nothing away")

# the farms go, every owner is paid the whole harvest
due = {w: int(psql(f"SELECT ceil(sum(units * aquaterra_farm_price(crop))) FROM aquaterra_farm_fields WHERE owner = '{w}@x' AND plot_id <> 4")) for w in ("ann", "bob")}
was = {w: bal(w + "@x") for w in ("ann", "bob")}
reserve, whole = bal("treasury"), psql("SELECT sum(balance) FROM aquaterra_wallets")
for _ in range(2):
    load(os.path.join(HERE, "expo-land-clear.sql"))
check(all(due[w] > 0 and bal(w + "@x") == was[w] + due[w] for w in due) and bal("treasury") == reserve - sum(due.values()), f"paid once {due}")
check(psql("SELECT sum(balance) FROM aquaterra_wallets") == whole, "no Tide appears")
check(rows("SELECT plot_id FROM aquaterra_farm_fields") == ["4"] and psql("SELECT count(*) FROM aquaterra_ledger WHERE kind = 'compensation'") == "2", "only the farm in the open sea is left")
check(psql("SELECT count(*) FROM aquaterra_plot_owners WHERE owner = 'ann@x'") == "4", "the land stays with its owner")

# nothing new
psql("DELETE FROM aquaterra_farm_fields")
psql("UPDATE aquaterra_wallets SET balance = balance + 5000 WHERE account = 'bob@x'")
check(farm("ann", action="plant", plotId=5141, crop=FISH)["error"] == "land" and farm("ann", action="plant", plotId=5212, crop=FISH)["error"] == "land", "no sea farm under the ground")
check(farm("bob", action="plant", plotId=5140, crop=FISH)["error"] == "land", "for nobody")
check(ind("bob", action="setup", plotId=5140, works="oilrig")["error"] == "place" and ind("ann", action="setup", plotId=5141, works="oilrig")["error"] == "place", "no platform either")
check(farm("ann", action="plant", plotId=4, crop=FISH)["ok"], "the open sea is free")
psql("UPDATE aquaterra_works SET since = now() - interval '24 hours' WHERE plot_id = 5316")
check(ind("ann", action="produce")["ok"], "a platform from before works on until it is decided")
print(f"expo land: {passed} checks passed")
