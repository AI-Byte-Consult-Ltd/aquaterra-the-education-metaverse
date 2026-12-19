"""Test of the Founding Citizen seats (server/founders/founders.sql), on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/founders/test_founders.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_founders_test"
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
for part in ("msstore/msstore.sql", "handles/handles.sql", "promo/promo.sql"):
    load(os.path.join(ROOT, "server", part))
load(os.path.join(ROOT, "server", "funnel", "funnel.sql"))
for _ in range(2):
    load(os.path.join(HERE, "founders.sql"))

S = {}
def player(email, nm, age="0"):
    psql(f"INSERT INTO aquaterra_players (email, display_name, role, created_at) VALUES ({lit(email)}, {lit(nm)}, 'citizen', now() - interval '{age} days')")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    S[nm] = tok
    eco(nm, action="wallet")

def eco(who, **req):
    req["session"] = S[who]
    return J(f"SELECT aquaterra_economy({lit(json.dumps(req))}::jsonb)")
def ex(who, **req):
    req["session"] = S.get(who, "")
    return J(f"SELECT aquaterra_exchange({lit(json.dumps(req))}::jsonb)")
bal = lambda e: int(psql(f"SELECT balance FROM aquaterra_wallets WHERE account = {lit(e)}"))
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key IN ('card_enabled', 'crypto_enabled')")
psql("INSERT INTO aquaterra_exchange_settings (key, value) VALUES ('deposit_address', '0x' || repeat('a', 40)) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value")

player("a@x.io", "Alice"); player("b@x.io", "Bob"); player("c@x.io", "Carol")


fj = lambda e: J(f"SELECT aquaterra_founders_json({lit(e)})")
f = fj("a@x.io")
check(f["tide"] == 3000 and f["eurCents"] == 999 and f["left"] == 100 and f["open"] and f["mine"] is None, f"offer {f}")
check(J("SELECT aquaterra_founders('{}'::jsonb)")["list"] == [], "empty list for guests")
o = ex("Alice", action="buy_crypto", pack=5, coin="usdt")
check(o["ok"] and o["order"]["tide"] == 3000, f"crypto seat order {o}")
check(ex("Alice", action="buy_crypto", pack=5, coin="usdt")["error"] == "founder_closed", "one waiting seat at a time")
check(fj("b@x.io")["left"] == 99, "a waiting crypto order holds a seat")
c = ex("Bob", action="buy_card", pack=5)
check(c["ok"] and c["order"]["amount"] == 999 and c["description"].startswith("Founding Citizen seat"), f"card seat order {c}")
check(ex("Bob", action="buy_card", pack=5)["ok"], "card checkout may be opened again")
check(fj("c@x.io")["left"] == 98, "card checkout holds one seat per resident")
before = bal("b@x.io")
psql(f"SELECT aquaterra_x_credit({c['order']['id']}, NULL)")
check(bal("b@x.io") == before + 3000, "seat brings 3,000 Tide")
check(fj("b@x.io")["mine"] == 1, "Bob is Founding Citizen #1")
check(ex("Bob", action="buy_card", pack=5)["error"] == "founder_closed", "one seat per resident")
psql(f"SELECT aquaterra_x_credit({o['order']['id']}, NULL)")
check(fj("a@x.io")["mine"] == 2, "Alice is #2")
l = J("SELECT aquaterra_founders('{}'::jsonb)")["list"]
check([x["n"] for x in l] == [1, 2] and l[0]["name"].startswith("Bob") and "x.io" not in json.dumps(l), f"public list {l}")
check(fj("c@x.io")["taken"] == 2 and fj("c@x.io")["left"] == 98, "counts after sales")
psql("UPDATE aquaterra_exchange_params SET value = 2 WHERE key = 'founders_seats'")
check(not fj("c@x.io")["open"] and ex("Carol", action="buy_card", pack=5)["error"] == "founder_closed", "sold out")
check(ex("Carol", action="buy_card", pack=1)["ok"], "normal packs still sell")
check(ex("Carol", action="buy_card", pack=4)["ok"], "starter still sells")
print(f"OK {passed} checks")
