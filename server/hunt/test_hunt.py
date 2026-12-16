"""End-to-end test of NICS Treasure Hunt on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/sea/test_hunt.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_hunt_test"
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
for _ in range(2):
    load(os.path.join(HERE, "hunt.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_hunt(req)%'") == "1", "farm routes hunt once")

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


def hunt(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))


def district(did, name, n, x0):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land) VALUES ({did}, '{name}', 'plains', 'main') ON CONFLICT (id) DO NOTHING")
    for i in range(n):
        pid = did * 100 + i
        psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price, ax, ay) VALUES ({pid}, '{pid} Main St', '{name}', 10, 1000, {x0 + (i % 5) * 4}, {(i // 5) * 4})")
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price, ax, ay) VALUES ({did * 100 + 99}, 'Water Plot {did}', '{name}', 10, 1000, {x0}, 40)")


def stand(who, did):
    psql(f"INSERT INTO aquaterra_locations (email, district_id) VALUES ('{who}@x', {did}) ON CONFLICT (email) DO UPDATE SET district_id = {did}")


district(1, "Alpha", 25, 0)
district(2, "Beta", 25, 100)
district(3, "Gamma", 3, 200)
player("ann@x", "Ann", free=500)
player("bob@x", "Bob")

v = hunt(action="hunt")
h = v["hunt"]
check(v["ok"] and v["me"] is None and h["open"], "public view starts a hunt")
check(h["districtId"] in (1, 2) and len(h["plots"]) == 25 and h["treasure"] is None, "hunt in a big district, water and secret hidden")
check(v["rules"]["ticket"] == 10 and v["rules"]["digs"] == 6, "rules")
check(int(psql("SELECT count(*) FROM aquaterra_hunts")) == 1, "one hunt")
hunt(action="hunt")
check(int(psql("SELECT count(*) FROM aquaterra_hunts")) == 1, "view does not start another")
D = h["districtId"]
OTHER = 3 - D
T = int(psql("SELECT plot_id FROM aquaterra_hunts"))
tx, ty = map(int, psql(f"SELECT ax || ',' || ay FROM aquaterra_plots WHERE id = {T}").split(","))

check(hunt(action="dig", plotId=T)["error"] == "session", "dig needs a session")
stand("ann", D)
check(hunt("ann", action="dig", plotId=T)["error"] == "no_digs", "no ticket, no digs")
check(hunt("bob", action="huntticket")["error"] == "insufficient", "welcome TIDE cannot buy a ticket")
a0 = bal("ann@x")
r = hunt("ann", action="huntticket")
check(r["ok"] and r["me"]["tickets"] == 1 and r["me"]["digsLeft"] == 6 and r["hunt"]["pool"] == 10, "ticket bought")
check(bal("ann@x") == a0 - 10 and bal("hunt:pool") == 10, "ticket money to the pool")
check(r["hunt"]["prize"] == 110, "prize = pool + base")

stand("ann", OTHER)
check(hunt("ann", action="dig", plotId=T)["error"] == "away", "dig only where you stand")
check(not hunt("ann", action="hunt")["me"]["here"], "view says away")
stand("ann", D)
check(hunt("ann", action="hunt")["me"]["here"], "view says here")
check(hunt("ann", action="dig", plotId=OTHER * 100)["error"] == "not_found", "plot of another district")
check(hunt("ann", action="dig", plotId=D * 100 + 99)["error"] == "not_found", "water plot")

# a plot straight west of the treasure (or east), same row
row = [int(x) for x in psql(f"SELECT id FROM aquaterra_plots WHERE ay = {ty} AND address NOT LIKE 'Water%' AND district = (SELECT name FROM aquaterra_districts WHERE id = {D}) AND id <> {T} ORDER BY abs(ax - {tx}) DESC").split()]
far = row[0]
fx = int(psql(f"SELECT ax FROM aquaterra_plots WHERE id = {far}"))
r = hunt("ann", action="dig", plotId=far)
check(r["ok"] and r["dig"]["dir"] == ("e" if fx < tx else "w"), "arrow points along the row")
dist = abs(fx - tx)
check(r["dig"]["heat"] == ("hot" if dist < 6 else "warm" if dist < 15 else "cool"), "heat by distance")
check(r["me"]["digsLeft"] == 5 and r["me"]["digs"][0]["plot"] == far and r["hunt"]["dug"] == [far], "dig counted")
check(hunt("ann", action="dig", plotId=far)["error"] == "dug", "same plot twice")
col = [int(x) for x in psql(f"SELECT id FROM aquaterra_plots WHERE ax = {tx} AND address NOT LIKE 'Water%' AND district = (SELECT name FROM aquaterra_districts WHERE id = {D}) AND id <> {T} ORDER BY id").split()]
cy = int(psql(f"SELECT ay FROM aquaterra_plots WHERE id = {col[0]}"))
r = hunt("ann", action="dig", plotId=col[0])
check(r["dig"]["dir"] == ("s" if cy < ty else "n"), "north is up on the map")

check(hunt("ann", action="huntticket")["ok"] and hunt("ann", action="huntticket")["ok"], "three tickets")
check(hunt("ann", action="huntticket")["error"] == "limit", "max tickets")
check(hunt("ann", action="hunt")["me"]["digsLeft"] == 16, "digs from three tickets")

stand("bob", D)
a0 = bal("ann@x")
r = hunt("ann", action="dig", plotId=T)
check(r["ok"] and r["dig"]["heat"] == "found" and r["dig"]["prize"] == 130, "treasure found, prize 30 + 100")
check(r["dig"]["find"] in ("prism", "seed"), "rare NICS find")
check(int(psql(f"SELECT qty FROM aquaterra_sea_items WHERE email = 'ann@x' AND find = '{r['dig']['find']}'")) == 1, "find in the museum box")
check(bal("hunt:pool") == 0, "pool paid out")
gain = bal("ann@x") - a0
check(120 <= gain <= 130, f"prize paid (income tax on the Reserve part): {gain}")
check(not r["hunt"]["open"] and r["hunt"]["treasure"] == T and r["hunt"]["winner"].startswith("Ann"), "hunt closed, treasure shown")
check(hunt("ann", action="huntticket")["error"] == "closed", "no tickets after the find")
check(hunt("bob", action="dig", plotId=far)["error"] == "closed", "no digs after the find")
check(hunt(action="hunt")["hunt"]["id"] == r["hunt"]["id"], "pause before the next hunt")
check(hunt("ann", action="hunt")["me"]["wins"] == 1 and len(hunt(action="hunt")["winners"]) == 1, "winners list")

# next hunt after the pause: another district, nothing carried
psql("UPDATE aquaterra_hunts SET closed_at = now() - interval '1 hour'")
v = hunt(action="hunt")
check(v["hunt"]["open"] and v["hunt"]["districtId"] == OTHER and v["hunt"]["pool"] == 0, "next hunt elsewhere, empty pool")
check(hunt("ann", action="hunt")["me"]["tickets"] == 0, "tickets are per hunt")

# nobody finds it: the pool waits for the next hunt
check(hunt("ann", action="huntticket")["ok"], "ticket in hunt 2")
psql("UPDATE aquaterra_hunts SET ends_at = now() - interval '1 minute' WHERE closed_at IS NULL")
v = hunt(action="hunt")
check(not v["hunt"]["open"] and v["hunt"]["winner"] is None and v["hunt"]["treasure"] is not None, "expired hunt shows the plot")
psql("UPDATE aquaterra_hunts SET closed_at = now() - interval '1 hour' WHERE winner IS NULL")
v = hunt(action="hunt")
check(v["hunt"]["open"] and v["hunt"]["pool"] == 10 and v["hunt"]["districtId"] == D, "pool carried to hunt 3")
check(bal("hunt:pool") == 10, "carry stays in the pool wallet")
check(int(psql("SELECT count(*) FROM aquaterra_hunts")) == 3, "three hunts")

print(f"OK {passed} checks")
