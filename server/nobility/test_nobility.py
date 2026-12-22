"""Titles and coats of arms: buying, rising, one duke for each district, free arms.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/nobility/test_nobility.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
ECONOMY = os.environ.get("ECONOMY_SQL", os.path.join(SERVER, "economy", "economy.sql"))
DB = "aquaterra_nobility_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]


def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:300]}\n{r.stderr}")
    return r.stdout.strip()


def load(*p):
    r = subprocess.run(BASE + ["-d", DB, "-f", os.path.join(SERVER, *p)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"{p}: {r.stderr}")


lit = lambda s: "'" + s.replace("'", "''") + "'"
passed = 0


def check(cond, msg):
    global passed
    if not cond:
        raise SystemExit("FAIL: " + msg)
    passed += 1


psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
R = lambda *p: os.path.join(SERVER, *p)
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
load(R("guilds", "guilds.sql"))
load(R("governance", "functions.sql"))
load(R("governance", "api.sql"))
for _ in range(2):
    load(R("nobility", "nobility.sql"))

S = {}


def player(name, role="citizen", tide=0):
    e = name.lower() + "@x"
    psql(f"INSERT INTO aquaterra_players (email, display_name, role) VALUES ('{e}', '{name}', '{role}')")
    S[name] = hashlib.sha256(e.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to('{S[name]}', 'UTF8')), 'hex'), '{e}', now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account, balance) VALUES ('{e}', {tide})")
    psql(f"INSERT INTO aquaterra_residents (email, district_id, chosen) VALUES ('{e}', 0, true)")


def call(fn, who, **kw):
    return json.loads(psql(f"SELECT aquaterra_{fn}({lit(json.dumps(dict(kw, session=S[who])))}::jsonb)"))


bal = lambda a: int(psql(f"SELECT balance FROM aquaterra_wallets WHERE account = '{a}'"))
law = lambda k: float(psql(f"SELECT value FROM aquaterra_gov_params WHERE key = '{k}'"))
status = lambda pid: psql(f"SELECT status FROM aquaterra_gov_proposals WHERE id = {pid}")


def public(**kw):
    return json.loads(psql(f"SELECT aquaterra_gov({lit(json.dumps(kw))}::jsonb)"))


ARMS = {"field": "waves", "a": "blue", "b": "sea", "charge": "ship", "c": "gold"}
buy = lambda who, rank, price, **kw: call("gov", who, **{**dict(action="title_buy", rank=rank, price=price, tradition="europe", arms=ARMS), **kw})
total = lambda: int(psql("SELECT sum(balance) FROM aquaterra_wallets"))

psql("INSERT INTO aquaterra_districts (id, name, land, biome, capital) VALUES (0, 'First Light City', 'main', 'plains', true), (1, 'Skyport', 'main', 'plains', false) ON CONFLICT DO NOTHING")
player("Ana", tide=3000)
player("Bo", tide=250000)
player("Cy", tide=250000)
player("Poor", tide=499)
money, reserve = total(), bal("treasury")

# reading is open to everyone, buying is not
r = public(action="titles")
check(r["ok"] and r["me"] is None and r["nobles"] == [], "guests see the ladder")
check([x["price"] for x in r["steps"]] == [500, 1200, 2500, 6000, 15000, 40000, 100000], "seven steps with the agreed prices")
check(public(action="title_buy", rank="knight", price=500, tradition="europe", arms=ARMS)["error"] == "session", "a guest cannot buy")

# refusals take no money
check(buy("Poor", "knight", 500)["error"] == "insufficient", "499 is not 500")
check(buy("Ana", "king", 500)["error"] == "rank", "there is no such title")
check(buy("Ana", "knight", 400)["error"] == "price", "the price must be the one shown")
check(buy("Ana", "knight", None)["error"] == "price", "no price, no purchase")
check(buy("Ana", "knight", 500, tradition="mars")["error"] == "arms", "unknown tradition")
check(buy("Ana", "knight", 500, tradition=None)["error"] == "arms", "missing tradition")
for bad in [None, {}, "x", {**ARMS, "charge": "<b>"}, {**ARMS, "a": "pink"}, {k: v for k, v in ARMS.items() if k != "c"}]:
    check(buy("Ana", "knight", 500, arms=bad)["error"] == "arms", f"bad arms {bad}")
check(call("gov", "Ana", action="title_arms", tradition="japan", arms=ARMS)["error"] == "rank", "no title, no arms")
check(bal("ana@x") == 3000 and bal("treasury") == reserve, "refusals cost nothing")

# buying, and rising for the difference
r = buy("Ana", "knight", 500, arms={**ARMS, "evil": "x"})
check(r["ok"] and r["me"]["rank"] == "knight" and r["me"]["paid"] == 500 and r["me"]["free"] == 2500, "knighted")
check(r["me"]["arms"] == ARMS, "only the five keys are kept")
check(bal("treasury") == reserve + 500, "the TIDE went to the Reserve")
check(buy("Ana", "knight", 500)["error"] == "rank", "the same step is not sold twice")
check(buy("Ana", "baron", 2500)["error"] == "price", "the full price is not the difference")
r = buy("Ana", "baron", 2000, tradition="india")
check(r["ok"] and r["me"]["rank"] == "baron" and r["me"]["paid"] == 2500 and bal("ana@x") == 500, "a baron paid 2500 in all")
check(buy("Ana", "baronet", 700)["error"] == "rank", "nobody buys a step down")
r = call("gov", "Ana", action="title_arms", tradition="japan", arms={**ARMS, "charge": "star"})
check(r["ok"] and r["me"]["tradition"] == "japan" and r["me"]["arms"]["charge"] == "star" and r["me"]["rank"] == "baron" and bal("ana@x") == 500, "arms and tradition change for free")

check(r["me"]["form"] == "m" and call("gov", "Ana", action="title_arms", tradition="europe", form="f", arms=ARMS)["me"]["form"] == "f", "a baron may be a baroness")

# TIDE that is locked cannot be spent on a title
src = psql("SELECT pg_get_functiondef('aquaterra_locked(text)'::regprocedure)")
psql("CREATE OR REPLACE FUNCTION aquaterra_locked(%s text) RETURNS bigint LANGUAGE sql STABLE AS 'SELECT 249600::bigint'" % psql("SELECT proargnames[1] FROM pg_proc WHERE proname = 'aquaterra_locked'"))
check(buy("Bo", "knight", 500)["error"] == "insufficient", "locked TIDE is not spent")
psql(src)

# one duke for a district
r = buy("Bo", "duke", 100000)
check(r["ok"] and r["me"]["rank"] == "duke" and r["me"]["district"] == "First Light City", "duke of the home district")
r = call("gov", "Cy", action="titles")
check(r["me"]["duchyTaken"] is True, "the second one sees that the duchy is taken")
before = bal("cy@x")
check(buy("Cy", "duke", 100000)["error"] == "taken" and bal("cy@x") == before, "a second duke is refused and pays nothing")
psql("UPDATE aquaterra_residents SET district_id = 1 WHERE email = 'cy@x'")
check(buy("Cy", "duke", 100000)["ok"], "another district has its own duke")
psql("UPDATE aquaterra_residents SET district_id = 1 WHERE email = 'bo@x'")
check([x["district"] for x in public(action="titles")["nobles"]][:2] == ["First Light City", "Skyport"], "a duke who moves keeps the duchy")

# a deleted account leaves the roll and frees the duchy
psql("UPDATE aquaterra_nobles SET email = 'former-1@deleted.invalid' WHERE email = 'bo@x'")
player("Di", tide=100000)
check(call("gov", "Di", action="titles")["me"]["duchyTaken"] is False, "the duchy of a deleted account is free")
check(buy("Di", "duke", 100000)["ok"], "and can be bought")

r = public(action="titles")
check([x["name"] for x in r["nobles"]] == ["Cy", "Di", "Ana"], "highest first, then the oldest")
check("@x" not in json.dumps(r), "no emails in public")
check(psql("SELECT count(*) FROM aquaterra_gov_votes") == "0" and "Ana took the title of Baron." in psql("SELECT string_agg(text, '|') FROM aquaterra_gov_log WHERE kind = 'title'"), "written in the journal")
check(total() == money + 100000 and bal("treasury") == reserve + 2500 + 300000, "no TIDE is made or lost")
print(f"OK: {passed} checks")
