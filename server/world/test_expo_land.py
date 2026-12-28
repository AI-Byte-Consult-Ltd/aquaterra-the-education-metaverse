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


def fails(sql):
    r = subprocess.run(BASE + ["-d", DB, "-c", "BEGIN; " + sql + "; ROLLBACK"], capture_output=True, text=True)
    return r.stderr if r.returncode else ""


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

for f in ("server/build/piers.sql", "server/tech/tech.sql", "server/farm/growth.sql", "server/farm/seaweed.sql", "server/build/islands.sql", "server/city/city.sql", "server/city/crews.sql"):
    load(os.path.join(ROOT, f))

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
plot(1, "ann@x", 10)
psql("INSERT INTO aquaterra_expo_land VALUES (1)")
check(farm("ann", action="plant", plotId=1, crop="wheat")["ok"], "only the sea is refused: a field on dry ground is free")
check(psql("SELECT aquaterra_ind_factor(1, 'timber') IS NOT NULL") == "t", "and so is a company on it")
psql("DELETE FROM aquaterra_expo_land WHERE plot_id = 1")

# islands and piers
check("place" in fails("INSERT INTO aquaterra_island_permits (plot_id, email, ends_at) VALUES (5141, 'ann@x', now())"), "no permit for an island")
check("place" in fails("INSERT INTO aquaterra_island_works (parent, email, cells, need, days) VALUES (5141, 'ann@x', '[]', '{}', 1)"), "no island")
check(fails("INSERT INTO aquaterra_island_permits (plot_id, email, ends_at) VALUES (4, 'ann@x', now())") == "", "in the open sea as before")
psql("UPDATE aquaterra_build_sites SET waters = '{4,5141}' WHERE plot_id = 1")
check("not_coastal" in fails("INSERT INTO aquaterra_piers (plot_id, level, built_by) VALUES (1, 1, 'ann@x')"), "no pier into it")
psql("UPDATE aquaterra_build_sites SET waters = '{4}' WHERE plot_id = 1")
check(fails("INSERT INTO aquaterra_piers (plot_id, level, built_by) VALUES (1, 1, 'ann@x')") == "", "a pier elsewhere stands")

# the platform moves with its crew, its price and its oil
plot(5179, "ann@x", 20, water=True, buildable=False)
check(farm("ann", action="plant", plotId=5179, crop=FISH)["ok"], "fish grow on the new place")
psql("UPDATE aquaterra_works SET since = now() - interval '24 hours' WHERE plot_id = 5316")
psql("INSERT INTO aquaterra_crews (plot_id, owner, workers) VALUES (5316, 'ann@x', 3)")
units, oil, pend = int(psql("SELECT units FROM aquaterra_farm_fields WHERE plot_id = 5179")), store("ann", "oil"), int(psql("SELECT aquaterra_ind_pending(w) FROM aquaterra_works w"))
fish, tide = store("ann", FISH), bal("ann@x")
for _ in range(2):
    load(os.path.join(HERE, "expo-land-rig.sql"))
check(psql("SELECT plot_id || ':' || kind || ':' || cost_paid FROM aquaterra_works") == "5179:oilrig:400", "it stands on the new place")
check(pend > 0 and store("ann", "oil") == oil + pend and store("ann", FISH) == fish + units and bal("ann@x") == tide, "oil and fish are in the storehouse, no Tide moves")
check(psql("SELECT plot_id || ':' || workers FROM aquaterra_crews") == "5179:3", "the crew came along")
check(psql("SELECT count(*) FROM aquaterra_works JOIN aquaterra_expo_land USING (plot_id)") == "0", "nothing is left under the ground")

# expo-ground.sql: the plots become land, with homes, fields and companies on the free tiles and nothing on a monument
for i in (5310, 5360, 5171):
    plot(i, "ann@x", 64, water=True, buildable=False)
    psql(f"INSERT INTO aquaterra_expo_land (plot_id) VALUES ({i})")
psql("DELETE FROM aquaterra_farm_fields")
size = psql("SELECT string_agg(id || ':' || tiles || ':' || price, ',' ORDER BY id) FROM aquaterra_plots")
other = psql("SELECT string_agg(to_jsonb(p)::text, ',' ORDER BY id) FROM aquaterra_plots p WHERE NOT EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = p.id)")
for _ in range(2):
    load(os.path.join(HERE, "expo-ground.sql"))
check(rows("SELECT address FROM aquaterra_plots WHERE id IN (5310, 5316) ORDER BY id") == ["Expo Hills 5310-1", "Expo Park 5316-1"], "addresses of land")
check(psql("SELECT count(*) FROM aquaterra_expo_land e WHERE aquaterra_farm_water(e.plot_id)") == "0" and psql("SELECT aquaterra_farm_water(4)") == "t", "none of them is water, the open sea is")
check(psql("SELECT string_agg(id || ':' || tiles || ':' || price, ',' ORDER BY id) FROM aquaterra_plots") == size, "size and price stay")
check(psql("SELECT string_agg(to_jsonb(p)::text, ',' ORDER BY id) FROM aquaterra_plots p WHERE NOT EXISTS (SELECT 1 FROM aquaterra_expo_land e WHERE e.plot_id = p.id)") == other, "no other plot changes")
r = farm("ann", action="plant", plotId=5171, crop="wheat")
check(not r["ok"], "no wheat on a monument")
check(not farm("ann", action="plant", plotId=5310, crop=FISH)["ok"], "no fish on dry ground")
r = farm("ann", action="plant", plotId=5310, crop="wheat")
check(r["ok"], f"wheat on free ground {r}")
check(psql("SELECT units = aquaterra_farm_yield('wheat', 35) AND seed_paid = aquaterra_farm_seed('wheat', 35) FROM aquaterra_farm_fields WHERE plot_id = 5310") == "t", "seeds and harvest of 35 tiles, not of 64")
check(farm("ann", action="plant", plotId=1, crop="wheat")["ok"] and psql("SELECT units = aquaterra_farm_yield('wheat', 10) FROM aquaterra_farm_fields WHERE plot_id = 1") == "t", "any other land counts all its tiles")
check('"tiles": 35' in json.dumps(farm("ann", action="me")), "the farm page shows the free ground")
can = lambda i, w="true": int(psql(f"SELECT count(*) FROM aquaterra_works_types t WHERE {w} AND aquaterra_ind_factor({i}, t.key) IS NOT NULL"))
check(can(5171) == 0, "no company on a monument")
check(can(5360) > 2 and can(5360, "t.place = 'water'") == 0, "companies of land on free ground, none of the sea")
KIND = psql("SELECT min(key) FROM aquaterra_works_types t WHERE aquaterra_ind_factor(5360, t.key) IS NOT NULL")
psql("UPDATE aquaterra_wallets SET balance = balance + 100000 WHERE account = 'ann@x'")
r = ind("ann", action="setup", plotId=5360, works=KIND)
check(r["ok"], f"a company {KIND} {r}")
check(psql("SELECT round(aquaterra_ind_per_day(w), 4) = round(t.rate * 26 * w.factor * aquaterra_ind_law('industry_rate_pct') / 100.0 * aquaterra_crew_rate(w.owner, w.plot_id), 4) FROM aquaterra_works w JOIN aquaterra_works_types t ON t.key = w.kind WHERE plot_id = 5360") == "t", "it works on 26 tiles")
check(build("ann", action="build", plotId=5171, kind="cottage", design=1)["error"] == "not_buildable", "no house on a monument")
r = build("ann", action="build", plotId=5212, kind="tower", design=1)
check(not r["ok"], f"no skyscraper beside them {r}")
r = build("ann", action="build", plotId=5212, kind="cottage", design=1)
check(r["ok"], f"a home on free ground {r}")
check("place" in fails("INSERT INTO aquaterra_island_permits (plot_id, email, ends_at) VALUES (5310, 'ann@x', now())"), "still no island raised there")
print(f"expo land: {passed} checks passed")
