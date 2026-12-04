"""End-to-end test of the Star Caravan on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/caravan/test_caravan.py

Loads everything farms and industry need, then caravan.sql (twice), and trades with the merchant:
visit window, prices, limits, taxes to the State Treasury, the storehouse.
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_caravan_test"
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
for _ in range(2):
    load(os.path.join(HERE, "caravan.sql"))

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


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))


def car(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_caravan({lit(json.dumps(req))}::jsonb)")


def total():
    return int(psql("SELECT sum(balance) FROM aquaterra_wallets"))


player("ann@x", "Ann", free=2000)
player("bob@x", "Bob", free=0)
hour = int(psql("SELECT extract(hour FROM now() AT TIME ZONE 'utc')::int"))
check(int(psql("SELECT count(*) FROM aquaterra_caravan_slots")) == 3, "three visits a day by default")

# away: the only visit is three hours ahead
psql(f"DELETE FROM aquaterra_caravan_slots; INSERT INTO aquaterra_caravan_slots VALUES ({(hour + 3) % 24})")
st = car(action="status")
check(st["ok"] and not st["here"] and "goods" not in st and st["next"] > st["now"], f"away {st}")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x', 'wheat', 20000), ('ann@x', 'coffee', 10), ('ann@x', 'steel', 50)")
check(car("ann", action="sell", good="wheat", qty=10)["error"] == "away", "no trade while away")

# here: the visit started this hour
psql(f"DELETE FROM aquaterra_caravan_slots; INSERT INTO aquaterra_caravan_slots VALUES ({hour})")
st = car(action="status")
check(st["here"] and st["leaves"] > st["now"] >= st["arrived"], "here now")
goods = {g["key"]: g for g in st["goods"]}
check(len(goods) == int(psql("SELECT count(*) FROM aquaterra_crops WHERE price > 0")), "buys every good")
check(sum(g["wanted"] for g in goods.values()) == 4, "four wanted goods")
offers = [g for g in goods.values() if g["sell"] is not None]
check(len(offers) == 8, "sells eight goods")
check(all(g["sell"] > g["buy"] for g in offers), "always sells dearer than he buys")
check(all((1.4 <= g["buy"] / g["base"] <= 1.81) if g["wanted"] else (0.79 <= g["buy"] / g["base"] <= 1.16) for g in goods.values() if g["base"] >= 0.5), "price bands")
check(car(action="status")["goods"] == st["goods"], "same prices every request")
check(car(action="sell", good="wheat", qty=1)["error"] == "session", "trading needs a session")
check(car("ann", action="sell", good="nothing", qty=1)["error"] == "good", "unknown good")
check(car("ann", action="sell", good="coffee", qty=11)["error"] == "nothing", "cannot sell more than stored")

t0 = total(); tr0 = bal("state:treasury"); a0 = bal("ann@x")
r = car("ann", action="sell", good="coffee", qty=10)
gross = int(10 * goods["coffee"]["buy"])
check(r["ok"] and r["sold"] == 10 and r["tax"] == round(gross * 0.1) and r["tide"] == gross - r["tax"], f"sold coffee {r}")
check(bal("ann@x") - a0 == r["tide"] and bal("state:treasury") - tr0 == r["tax"], "seller paid, 10% to the State Treasury")
check(total() == t0, "Tide only moves")
check(store("ann", "coffee") == 0, "coffee left the storehouse")

# purse: at most caravan_purse a visit, when the law sets one (default 0 = no limit)
check(int(psql("SELECT value FROM aquaterra_gov_params WHERE key = 'caravan_purse'")) == 0, "no purse limit by default")
psql("UPDATE aquaterra_gov_params SET value = 300 WHERE key = 'caravan_purse'")
r = car("ann", action="sell", good="wheat", qty=20000)
check(r["ok"] and r["sold"] < 20000 and store("ann", "wheat") == 20000 - r["sold"], f"purse caps the units {r}")
me = car("ann", action="status")
check(me["gotThisVisit"] <= 300 and me["gotThisVisit"] > 250, f"purse {me['gotThisVisit']}")
check(car("ann", action="sell", good="steel", qty=50)["error"] == "purse", "purse spent")
# one TIDE left in the purse and a unit below one TIDE: a spent purse, not too little (bug of 2026-12-04)
cheap = next(g for g in goods.values() if 0.5 <= g["buy"] < 1 and g["demandLeft"] > 10)
player("cat@x", "Cat")
psql(f"INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('cat@x', {lit(cheap['key'])}, 821)")
psql(f"INSERT INTO aquaterra_caravan_deals (visit, email, side, good, qty, price, tide, tax) VALUES ({lit(st['visit'])}, 'cat@x', 'sell', 'wheat', 1, 1, 299, 0)")
check(car("cat", action="sell", good=cheap["key"], qty=821)["error"] == "purse", "299 of 300 paid: purse, not too_little")
check(store("cat", cheap["key"]) == 821, "nothing left the storehouse")
psql("DELETE FROM aquaterra_caravan_deals WHERE email = 'cat@x'")
r = car("cat", action="sell", good=cheap["key"], qty=821)
check(r["ok"] and 0 < r["sold"] <= 821 and r["tide"] + r["tax"] <= 300, f"fresh purse sells {r}")
# no limit per resident: purse 0, he takes all his demand allows
psql("UPDATE aquaterra_gov_params SET value = 0 WHERE key = 'caravan_purse'")
psql(f"UPDATE aquaterra_farm_barn SET units = 100000 WHERE email = 'cat@x' AND crop = {lit(cheap['key'])}")
dl = next(g for g in car(action="status")["goods"] if g["key"] == cheap["key"])["demandLeft"]
r = car("cat", action="sell", good=cheap["key"], qty=100000)
check(r["ok"] and r["sold"] == dl and r["tide"] + r["tax"] > 300, f"no purse: sells all he still wants {r}")
check(car("cat", action="sell", good=cheap["key"], qty=1)["error"] == "demand", "then his demand is full")

# buying from his holds
o = offers[0]
check(car("bob", action="buy", good=o["key"], qty=1)["error"] == "insufficient", "welcome Tide is for land")
psql("SELECT aquaterra_move('treasury', 'bob@x', 500, 'grant', NULL, 'Grant', NULL)")
b0 = bal("bob@x"); tr0 = bal("state:treasury")
r = car("bob", action="buy", good=o["key"], qty=3)
cost = -(-3 * o["sell"] // 1)
check(r["ok"] and r["bought"] == 3 and store("bob", o["key"]) == 3, f"bought {r}")
check(b0 - bal("bob@x") == r["tide"] + r["tax"] and bal("state:treasury") - tr0 == r["tax"] and r["tax"] == round(r["tide"] * 0.1), "import duty to the State Treasury")
left = next(g for g in car(action="status")["goods"] if g["key"] == o["key"])["stockLeft"]
check(left == o["stockLeft"] - 3, "stock goes down")
notsold = next(g for g in goods.values() if g["sell"] is None)
check(car("bob", action="buy", good=notsold["key"], qty=1)["error"] == "not_sold", "only what he brought")
psql(f"SELECT aquaterra_move('treasury', 'bob@x', 100000, 'grant', NULL, 'Grant', NULL)")
r = car("bob", action="buy", good=o["key"], qty=10 ** 8)
check(r["ok"] and r["bought"] == left, "takes what is left in stock")
check(car("bob", action="buy", good=o["key"], qty=1)["error"] == "stock", "sold out")
check(int(psql("SELECT count(*) FROM aquaterra_ledger WHERE kind = 'income' AND memo LIKE 'Star Caravan%'")) == 0, "no double income tax")
print(f"OK {passed} checks")
