"""Test of Tide bought in the Microsoft Store app, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/msstore/test_msstore.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_msstore_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]

def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:200]}\n{r.stderr}")
    return r.stdout.strip()

def load(path):
    r = subprocess.run(BASE + ["-d", DB, "-f", path], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"{path}: {r.stderr}")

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
load(os.path.join(ROOT, "server", "governance", "base-tables.sql"))
load(ECONOMY)
GOV = os.path.join(ROOT, "server", "governance")
for f in ("schema.sql", "functions.sql", "api.sql"):
    load(os.path.join(GOV, f))
for part in ("travel/travel.sql", "treasury/treasury.sql", "exchange/exchange.sql", "limits/limits.sql", "heritage/heritage.sql"):
    load(os.path.join(ROOT, "server", part))
check("aquaterra_swap_locked" in psql("SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_locked'"), "heritage lock in place")
for _ in range(2):
    load(os.path.join(HERE, "msstore.sql"))
check("aquaterra_swap_locked" in psql("SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_locked_base'"), "old lock kept as base")

S = {}
def player(email, nm):
    psql(f"INSERT INTO aquaterra_players (email, display_name, role) VALUES ({lit(email)}, {lit(nm)}, 'citizen')")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    S[nm] = tok
    eco(nm, action="wallet")

def eco(who, **req):
    req["session"] = S[who]
    return J(f"SELECT aquaterra_economy({lit(json.dumps(req))}::jsonb)")
def st(who, **req):
    req["session"] = S.get(who, "")
    return J(f"SELECT aquaterra_store({lit(json.dumps(req))}::jsonb)")
bal = lambda who: eco(who, action="wallet")["balance"]
locked = lambda who: eco(who, action="wallet")["locked"]

player("ann@x", "ann")
player("bob@x", "bob")
check(bal("ann") == 1000 and locked("ann") == 1000, "welcome coins locked")

r = st("", action="store_packs")
check(r["ok"] and not r["enabled"] and len(r["packs"]) == 3, "packs listed, store off")
r = st("ann", action="store_claim", sku="tide_1000", token="t" * 40)
check(r["error"] == "store_off", "off by default")
psql("UPDATE aquaterra_store_settings SET value = 1 WHERE key = 'store_enabled'")

check(st("", action="store_claim", sku="tide_1000", token="t" * 40)["error"] == "session", "needs login")
check(st("ann", action="store_claim", sku="nope", token="t" * 40)["error"] == "pack", "unknown pack")
check(st("ann", action="store_claim", sku="tide_1000", token="short")["error"] == "token", "short token")

r = st("ann", action="store_claim", sku="tide_5000", token="A" * 40)
check(r["ok"] and r["tide"] == 5000 and r["balance"] == 6000, "credited 5000")
r = st("ann", action="store_claim", sku="tide_5000", token="A" * 40)
check(r["ok"] and r.get("already") and r["balance"] == 6000, "same token credits once")
check(st("bob", action="store_claim", sku="tide_5000", token="A" * 40)["status"] == 409, "token of another resident")
check(locked("ann") == 6000, "store Tide locked with welcome coins")
check(psql("SELECT kind FROM aquaterra_ledger ORDER BY id DESC LIMIT 1") == "store_purchase", "ledger kind")

# cannot send store Tide to another resident
r = eco("ann", action="transfer", to="bob@x", amount=100)
check(not r["ok"], "store Tide cannot be sent: " + json.dumps(r))
# cannot sell on the market
free = int(psql("SELECT aquaterra_x_free('ann@x')"))
check(free == 0, "nothing free to sell or withdraw")

# spending in the world: first welcome coins, then store Tide
spent = 2000
psql(f"SELECT aquaterra_move('ann@x', 'treasury', {spent}, 'plot_purchase', NULL, 'land', 'ann@x')")
# out to the world = land + any duty the sale charged; welcome coins (1000) are used up first
out = int(psql("SELECT sum(amount) FROM aquaterra_ledger WHERE from_account = 'ann@x'"))
check(locked("ann") == 5000 - (out - 1000), f"spent {out}: locked {locked('ann')}")
psql("SELECT aquaterra_move('ann@x', 'state:treasury', 500, 'tax', NULL, 'tax', NULL)")
check(int(psql("SELECT aquaterra_store_locked('ann@x')")) == 5000 - (out + 500 - 1000), "any world spending unlocks store Tide")

# income or gifts stay free: bob grants ann 300 is impossible (bob locked); give via treasury grant
psql("SELECT aquaterra_move('treasury', 'ann@x', 500, 'grant', NULL, 'test', NULL)")
check(int(psql("SELECT aquaterra_x_free('ann@x')")) == 500, "earned Tide stays free: " + psql("SELECT aquaterra_x_free('ann@x')"))

# daily cap
psql("UPDATE aquaterra_store_settings SET value = 2 WHERE key = 'store_daily_claims'")
check(st("ann", action="store_claim", sku="tide_1000", token="B" * 40)["ok"], "second claim ok")
check(st("ann", action="store_claim", sku="tide_1000", token="C" * 40)["error"] == "daily_limit", "daily cap")

# welcome coins spent on the deal duty and on travel are gone, not "still locked": what a newcomer earns next is free
player("dan@x", "dan")
psql("INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES (9901, '1 Newcomer Lane', 'First Light City', 4, 600) ON CONFLICT DO NOTHING")
psql("SELECT aquaterra_move('dan@x', 'treasury', 600, 'plot_purchase', 9901, 'land', 'dan@x')")
psql("SELECT aquaterra_move('dan@x', 'state:treasury', 20, 'fare', NULL, 'ride', 'dan@x')")
check(bal("dan") == 1000 - 600 - 12 - 20 and locked("dan") == bal("dan"), f"locked {locked('dan')} is exactly what is left {bal('dan')}")
psql("SELECT aquaterra_move('treasury', 'dan@x', 50, 'grant', NULL, 'test', NULL)")
check(int(psql("SELECT aquaterra_x_free('dan@x')")) == 50, "the first 50 Tide earned are all free")
psql("SELECT aquaterra_move('dan@x', 'state:treasury', 10, 'farm_seed', NULL, 'seeds', 'dan@x')")
check(int(psql("SELECT aquaterra_x_free('dan@x')")) == 40, "other spending comes from free Tide and unlocks nothing")
print(f"OK {passed} checks")
