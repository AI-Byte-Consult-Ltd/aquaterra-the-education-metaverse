"""End-to-end test of the city technology tree on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/tech/test_tech.py

Loads everything farms need, then orbit and industry.sql (twice), sets up companies, collects,
builds with materials and demolishes for salvage.
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_tech_test"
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
load(os.path.join(ROOT, "server", "limits", "limits.sql")) if os.path.exists(os.path.join(ROOT, "server", "limits", "limits.sql")) else None
for _ in range(2):
    load(os.path.join(HERE, "tech.sql"))
    load(os.path.join(HERE, "craft.sql"))
load(os.path.join(ROOT, "server", "build", "build.sql"))
load(os.path.join(ROOT, "server", "farm", "farm.sql"))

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




player("ann@x", "Ann", welcome=0, free=30000)
player("bob@x", "Bob", welcome=1000)

t = farm(action="tech")
check(t["ok"] and t["current"] == 3, "ocean era is the one being researched")
check([e["key"] for e in t["eras"]] == ["stone", "medieval", "steam", "electric", "ocean", "space", "nics"], "eras in order")
check([e["done"] for e in t["eras"]] == [True, True, True, True, False, False, False], "founding lands: up to electric open")
check({r["realm"] for r in t["realms"]} == {"founding", "incognita"}, "Terra Incognita is a realm of its own")
check(t["store"] is None, "no storehouse without a session")

r = farm("bob", action="techgive", era=3, units=500)
check(not r["ok"] and r["error"] == "insufficient", "welcome coins cannot be given")
r = farm("ann", action="techgive", era=4, units=10)
check(not r["ok"] and r["error"] == "era", "only the current era takes gifts")

before = bal("ann@x")
r = farm("ann", action="techgive", era=3, units=99999)
check(r["ok"] and r["gave"]["tide"] == 15000, "gift capped at what the era still needs")
check(bal("ann@x") == before - 15000 and bal("state:research") == 15000, "TIDE goes to the research fund")
check(farm("ann", action="techgive", era=3, units=5)["error"] == "full", "full TIDE goal")

psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x','steel',500),('ann@x','glass',200),('ann@x','concrete',150),('ann@x','fish',99)")
r = farm("ann", action="techgive", era=3, crop="steel", qty=400)
check(r["ok"] and r["gave"]["qty"] == 150 and store("ann", "steel") == 350, "goods capped and taken from the storehouse")
check(farm("ann", action="techgive", era=3, crop="gold", qty=1)["error"] == "good", "only goods of the goal")
check(farm("ann", action="techgive", era=3, crop="fish", qty=100)["error"] == "insufficient", "not more than in store")
for g, q in [("glass", 200), ("concrete", 150), ("fish", 99)]:
    farm("ann", action="techgive", era=3, crop=g, qty=q)
t = farm(action="tech")
check(t["eras"][4]["fundedAt"] is None, "not funded with one fish missing")
psql("UPDATE aquaterra_farm_barn SET units = 1 WHERE email='ann@x' AND crop='fish'")
t = farm("ann", action="techgive", era=3, crop="fish", qty=1)
check(t["eras"][4]["fundedAt"] is not None and not t["eras"][4]["done"] and t["current"] == 4, "goal met: NICS researches, next era takes gifts")
check(t["eras"][4]["patrons"][0]["name"] == "Ann", "patrons listed")

# building an era design
plot(1, "ann@x")
r = build("ann", action="build", plotId=1, kind="cottage", design=300001)
check(not r["ok"] and r["error"] == "era_locked", "ocean design locked while research runs")
r = build("ann", action="build", plotId=1, kind="cottage", design=100002)
check(r["ok"], "steam design builds")
psql("UPDATE aquaterra_tech_progress SET done_at = now() - interval '1 second' WHERE realm = 'founding' AND era = 3")
check(farm(action="tech")["eras"][4]["done"], "ocean open after research")
plot(2, "ann@x")
check(build("ann", action="build", plotId=2, kind="cottage", design=300001)["ok"], "ocean design builds once open")
# existing buildings untouched by later reruns
load(os.path.join(HERE, "tech.sql"))
check(psql("SELECT design FROM aquaterra_buildings WHERE plot_id = 1") == "100002", "rerun keeps buildings")
check(farm(action="tech")["eras"][4]["done"], "rerun keeps research")

# --- Workshop: recipes, discovery, crafting, automatic lines ---
c = farm(action="crafts")
check(c["ok"] and all(not r["known"] and r["inputs"] is None for r in c["recipes"]), "recipes hidden from guests")
psql("UPDATE aquaterra_farm_barn SET units = 100 WHERE email='ann@x' AND crop='steel'")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x','wood',41),('ann@x','iron',10),('ann@x','copper',5),('ann@x','oil',4),('ann@x','fish',5),('ann@x','glass',3) ON CONFLICT (email, crop) DO UPDATE SET units = EXCLUDED.units")
c = farm("ann", action="crafts")
check(set(c["discovered"]) >= {"furniture", "tools", "engine"}, "recipes discovered when every ingredient is in store")
check("seapod" in c["discovered"], "ocean recipe found once the ocean era is open")
check("nicscore" not in c["discovered"], "NICS recipe waits for its era")
r = farm("ann", action="craft", crop="furniture", qty=10)
check(r["ok"] and store("ann", "furniture") == 10 and store("ann", "wood") == 1 and store("ann", "iron") == 0, "crafting takes inputs and adds the product")
check(farm("ann", action="craft", crop="furniture", qty=1)["error"] == "insufficient", "no crafting without inputs")
check(farm("ann", action="craft", crop="car", qty=1)["error"] == "unknown", "unknown recipe cannot be crafted")
r = farm("ann", action="craft", crop="engine", qty=2)
check(r["ok"] and store("ann", "engine") == 2 and "car" in r["discovered"], "engine made, the car recipe opens up")
b0 = bal("ann@x")
r = farm("ann", action="autoline", plotId=1, crop="engine")
check(r["ok"] and bal("ann@x") == b0 - 150, "automatic line costs the set-up fee")
check(farm("bob", action="autoline", plotId=1, crop="engine")["error"] == "not_owner", "only on own plots")
psql("UPDATE aquaterra_craft_lines SET since = now() - interval '5 hours' WHERE plot_id = 1")
psql("UPDATE aquaterra_farm_barn SET units = 7 WHERE email='ann@x' AND crop = 'copper'")
psql("UPDATE aquaterra_farm_barn SET units = 40 WHERE email='ann@x' AND crop = 'oil'")
r = farm("ann", action="crafts")
check(r["auto"].get("engine") == 7 and store("ann", "engine") == 9, "line crafted up to what the store held (rate 2/h, 5 h, copper for 7)")
check(r["lines"][0]["made"] == 7, "line counts what it made")
check(farm("ann", action="autoline", plotId=1)["ok"] and farm("ann", action="crafts")["lines"] == [], "line removed")

# --- the tree grows: a sixth era added later ---
psql("INSERT INTO aquaterra_tech_eras (era, key, tide_goal, goods_goal, research_hours, pos) VALUES (8, 'future', 10, '{}', 1, 8)")
psql("INSERT INTO aquaterra_tech_progress (realm, era, funded_at, done_at) VALUES ('founding', 4, now(), now()), ('founding', 5, now(), now())")
t = farm(action="tech")
check(t["current"] == 8 and len(t["eras"]) == 8 and t["eras"][-1]["key"] == "future", "a new era joins the end of the tree")
check(build("ann", action="build", plotId=2, kind="cottage", design=800001, replace=True)["error"] == "era_locked", "era 8 designs wait for it")
load(os.path.join(HERE, "tech.sql"))
check(len(farm(action="tech")["eras"]) == 8, "rerun keeps added eras")

# --- a new land starts in the Stone Age ---
psql("INSERT INTO aquaterra_districts (id, name, biome, land) VALUES (47, 'Veiled Reach', 'incognita', 'Terra Incognita') ON CONFLICT DO NOTHING")
plot(500, "ann@x", district="Veiled Reach")
t = farm("ann", action="tech", realm="incognita")
check(t["realm"] == "incognita" and t["current"] == 7, "Terra Incognita researches the Middle Ages first")
check([e["done"] for e in t["eras"]][:3] == [True, False, False], "only the Stone Age is open there")
check(build("ann", action="build", plotId=500, kind="cottage", design=3)["error"] == "era_locked", "no modern homes in the Stone Age")
check(build("ann", action="build", plotId=500, kind="tower", design=600001)["error"] in ("kind", "tower_site"), "no skyscrapers in the Stone Age")
check(build("ann", action="build", plotId=500, kind="cottage", design=600002)["ok"], "a Stone Age home builds there")
check(build("ann", action="demolish", plotId=2)["ok"], "the old home comes down first")
check(build("ann", action="build", plotId=2, kind="cottage", design=700001)["ok"], "Middle Ages homes build in the founding lands")
check(farm("ann", action="techgive", realm="incognita", era=7, units=1500)["ok"], "gifts go to the realm's own research")
t = farm(action="tech", realm="incognita")
check(t["eras"][1]["tideIn"] == 1500 and farm(action="tech")["eras"][1]["tideIn"] == 0, "each realm counts its own gifts")
print(f"OK {passed} checks")
