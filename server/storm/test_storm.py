"""End-to-end test of the Storm Watch co-op event, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/garage/test_storm.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_storm_test"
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
for _ in range(2):
    load(os.path.join(HERE, "storm.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_storm(req)%'") == "1", "farm routes storm once")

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



for i, (n, x) in enumerate([("Alpha", 0), ("Beta", 300), ("Gamma", 2000)]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES ({i + 1}, '{n}', 'plains', 'main', {x}, 0) ON CONFLICT (id) DO UPDATE SET cx = {x}, cy = 0")
player("ann@x", "Ann")
player("bob@x", "Bob")
player("cat@x", "Cat")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x', 'coffee', 1000)")
price = float(psql("SELECT aquaterra_farm_price('coffee')"))

v = call(action="storm")
st = v["storm"]
check(v["ok"] and v["me"] is None and st["id"] == 1 and st["target"] == 3000 and st["points"] == 0, f"storm 1 open {st}")
check(st["district"] in ("Alpha", "Beta", "Gamma") and st["ends"] - st["starts"] == 3 * 86400, "district and 3 days")
check(call(action="stormshift")["error"] == "session", "needs session")
v = call("ann", action="stormshift")
check(v["ok"] and v["added"] == 40 and v["me"]["shiftDone"] and v["storm"]["points"] == 40, "shift")
check(call("ann", action="stormshift")["error"] == "shift_done", "one shift a day")
check(call("ann", action="stormgive", crop="tea", units=5)["error"] == "nothing", "goods in store")
check(call("ann", action="stormgive", crop="coffee", units=0)["error"] == "units", "units > 0")
v = call("ann", action="stormgive", crop="coffee", units=1000)
gp = int(1000 * price)
check(v["ok"] and v["added"] == gp and v["me"]["given"] == gp, f"goods {gp}")
check(int(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'ann@x' AND crop = 'coffee'")) == 0, "goods taken")
b0, t0 = bal("bob@x"), bal("state:treasury")
v = call("bob", action="stormfund", units=500)
check(v["ok"] and bal("bob@x") == b0 - 500 and bal("state:treasury") == t0 + 500, "tide to treasury")
check(call("cat", action="stormfund", units=999999)["error"] == "insufficient", "no money")
call("cat", action="stormshift")
v = call(action="storm")
check(v["storm"]["points"] == 40 + gp + 500 + 40 and v["storm"]["helpers"] == 3, "total")
check([t["name"].split()[0] for t in v["storm"]["top"]][:2] == (["Ann", "Bob"] if gp + 40 > 500 else ["Bob", "Ann"]), "leaderboard")

# goal reached: push it over and end the storm
need = 3000 - v["storm"]["points"]
if need > 0:
    call("bob", action="stormfund", units=need)
pts = {w: int(psql(f"SELECT sum(points) FROM aquaterra_storm_gifts WHERE email = '{w}@x'")) for w in ["ann", "bob", "cat"]}
psql("UPDATE aquaterra_storms SET starts_at = starts_at - interval '3 days', ends_at = now() - interval '1 second'")
psql("UPDATE aquaterra_storm_params SET value = value - 3 * 86400 WHERE key = 'first_start'")
before = {w: bal(f"{w}@x") for w in pts}
v = call(action="storm")
check(v["storm"]["id"] == 2 and v["storm"]["points"] == 0, "next storm opens")
check(v["past"][0]["reached"] is True and v["weathered"] == 1, "storm 1 weathered")
r = {e: (int(p), int(t)) for e, p, t in (x.split("|") for x in psql("SELECT email, place, tide FROM aquaterra_storm_rewards WHERE storm_id = 1").split())}
check(r["cat@x"][1] == 40 + 75, f"cat: shift back + top3 {r}")
ann_exp = int(gp + 40 + gp * 0.25) + (300 if r["ann@x"][0] == 1 else 150)
check(r["ann@x"][1] == ann_exp, f"ann reward {r['ann@x']} vs {ann_exp}")
gain = bal("ann@x") - before["ann"]
check(ann_exp * 0.85 <= gain <= ann_exp, "paid as income")
call(action="storm")
check(int(psql("SELECT count(*) FROM aquaterra_storm_rewards")) == 3, "settled once")
v = call("ann", action="storm")
check(v["me"]["last"]["tide"] == ann_exp and v["me"]["earned"] == ann_exp and v["me"]["points"] == 0 and not v["me"]["shiftDone"], "my last storm")

# goal missed: half the goal -> half back, no bonus
call("ann", action="stormshift")
call("bob", action="stormfund", units=1460)
psql("UPDATE aquaterra_storm_params SET value = value - 3 * 86400 WHERE key = 'first_start'")
psql("UPDATE aquaterra_storms SET ends_at = now() - interval '1 second' WHERE id = 2")
call(action="storm")
r = dict(x.split("|") for x in psql("SELECT email, tide FROM aquaterra_storm_rewards WHERE storm_id = 2").split())
check(int(r["bob@x"]) == 730 and int(r["ann@x"]) == 20, f"half back {r}")
check(J("SELECT aquaterra_storm('{\"action\": \"stormfund\"}'::jsonb)")["error"] == "session", "session")

# the goal grows with residents who come back, not with everyone who ever signed up
for i in range(30):
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ('look{i}@x', 'Look {i}')")
psql("DELETE FROM aquaterra_ledger WHERE actor IS NOT NULL")
psql("INSERT INTO aquaterra_ledger (kind, from_account, to_account, amount, actor, at) SELECT 'fare', 'look' || i || '@x', 'treasury', 1, 'look' || i || '@x', now() FROM generate_series(0, 29) i")
check(psql("SELECT aquaterra_storm_active()") == "0", "one visit does not count")
psql("INSERT INTO aquaterra_ledger (kind, from_account, to_account, amount, actor, at) SELECT 'fare', 'look' || i || '@x', 'treasury', 1, 'look' || i || '@x', now() - interval '2 days' FROM generate_series(0, 9) i")
check(psql("SELECT aquaterra_storm_active()") == "10", "ten residents came back")
psql("UPDATE aquaterra_storm_params SET value = value - 3 * 86400 WHERE key = 'first_start'")
check(call(action="storm")["storm"]["target"] == 6000, "goal of 10 active residents")

# --- damage (2026-12-26): only from damage_from on, only without 100 points, never for newcomers
check(int(psql("SELECT count(*) FROM aquaterra_storm_damage")) == 0, "storms before the rule did no damage") if psql("SELECT aquaterra_storm_param('damage_from')") != "1" else None
psql("DELETE FROM aquaterra_storm_damage")
psql("INSERT INTO aquaterra_crops (key, grp, hours, seed_per_tile, yield_per_tile, price, sort, source) VALUES ('tools', 'crafted', 1, 0, 0, 2.30, 201, 'craft') ON CONFLICT DO NOTHING")
load(R("roads", "roads.sql"))
load(os.path.join(HERE, "storm.sql"))
for _ in range(2):
    load(os.path.join(HERE, "defender.sql"))
cur = call(action="storm")["storm"]
did, dname = cur["districtId"], cur["district"]
psql("UPDATE aquaterra_players SET created_at = now() - interval '30 days' WHERE email IN ('ann@x', 'bob@x')")
for i, w in enumerate(["ann", "bob", "cat"]):
    pid = 9001 + i
    psql(f"INSERT INTO aquaterra_plots (id, address, district, ax, ay, tiles, price) VALUES ({pid}, 'Storm Road {i}', '{dname}', {i}, 0, 64, 100)")
    psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({pid}, '{w}@x', 100)")
    psql(f"INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, planted_at, ready_at) VALUES ({pid}, '{w}@x', 'coffee', 100, 1, now() - interval '1 hour', now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_buildings (plot_id, kind, level, invested, ready_at, income_from) VALUES ({pid}, 'cottage', 0, 1000, now() - interval '9 days', now() - interval '1 day')")
psql(f"INSERT INTO aquaterra_roads (id, a, b, dist, name, price, owner) VALUES ('road:t', {did}, 99, 10, 'Test Road', 2000, 'ann@x')")
units = lambda i: int(psql(f"SELECT units FROM aquaterra_farm_fields WHERE plot_id = {9001 + i}"))
psql(f"SELECT aquaterra_storm_warn({cur['id']})")
check(int(psql(f"SELECT count(*) FROM aquaterra_notices WHERE email = 'ann@x' AND text LIKE 'Storm {cur['name']} is heading for%'")) == 1, "Ann is warned")
check(int(psql(f"SELECT count(*) FROM aquaterra_notices WHERE email = 'cat@x' AND text LIKE 'Storm {cur['name']} is heading for%'")) == 0, "Cat is new here and is spared")
v = call("bob", action="stormfund", units=100)
check(v["me"]["safe"] is True and v["me"]["atRisk"] == 1 and v["rules"]["damage"] is True and v["rules"]["safePoints"] == 100, f"Bob is protected {v['me']} {v['rules']}")
check(call("ann", action="storm")["me"]["safe"] is False, "Ann is not")
psql(f"UPDATE aquaterra_storms SET ends_at = now() - interval '1 second' WHERE id = {cur['id']}")
psql("UPDATE aquaterra_storm_params SET value = value - 3 * 86400 WHERE key = 'first_start'")
v = call("ann", action="storm")
check(units(0) == 70 and units(1) == 100 and units(2) == 100, f"30% of the harvest of Ann only {units(0)} {units(1)} {units(2)}")
rep = v["me"]["repairs"]
check(len(rep) == 1 and rep[0]["plotId"] == 9001 and rep[0]["tools"] == 3 and rep[0]["haveTools"] == 0, f"one house to repair {rep}")
check(rep[0]["tide"] == 75 + 3 * 4, f"7.5% of 1000 and three tools at the depot price {rep}")
check(float(psql("SELECT cond FROM aquaterra_roads WHERE id = 'road:t'")) == 70, "her road is worn")
psql("UPDATE aquaterra_buildings SET income_from = now() - interval '1 day' WHERE plot_id IN (9001, 9002)")
pend = lambda p: int(psql(f"SELECT aquaterra_build_pending(b) FROM aquaterra_buildings b WHERE plot_id = {p}"))
psql("UPDATE aquaterra_build_params SET value = 40 WHERE key = 'cottage_income'")
check(pend(9001) == 20 and pend(9002) == 40, f"a damaged house earns half {pend(9001)} {pend(9002)}")
check(int(psql(f"SELECT count(*) FROM aquaterra_notices WHERE email = 'ann@x' AND text LIKE 'Storm {cur['name']} hit%'")) == 1, "Ann reads what happened")
call(action="storm")
check(units(0) == 70, "hit once")
check(call("bob", action="stormrepair", plotId=9001)["error"] == "not_found", "only the owner repairs")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x', 'tools', 2) ON CONFLICT (email, crop) DO UPDATE SET units = 2")
b0 = bal("ann@x"); t0 = bal("state:treasury")
v = call("ann", action="stormrepair", plotId=9001)
check(v["ok"] and v["repaired"] == 9001 and v["me"]["repairs"] == [], f"repaired {v}")
check(bal("state:treasury") >= t0 + 79 and int(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'ann@x' AND crop = 'tools'")) == 0, "two own tools, one bought")
psql("UPDATE aquaterra_buildings SET income_from = now() - interval '1 day' WHERE plot_id = 9001")
check(pend(9001) == 40, "the full income is back")
check(call("ann", action="stormrepair", plotId=9001)["error"] == "not_found", "nothing left to repair")
print(f"OK {passed} checks")
