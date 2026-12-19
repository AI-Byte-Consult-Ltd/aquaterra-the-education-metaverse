"""Test of the Starter Pack in the Google Play app (server/play/starter.sql + play.sql), on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/play/test_starter.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_play_starter_test"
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
for f in ("schema.sql", "functions.sql", "api.sql"):
    load(os.path.join(ROOT, "server", "governance", f))
for part in ("travel/travel.sql", "treasury/treasury.sql", "exchange/exchange.sql", "limits/limits.sql", "heritage/heritage.sql",
             "msstore/msstore.sql", "handles/handles.sql", "promo/promo.sql", "funnel/funnel.sql", "play/play.sql"):
    load(os.path.join(ROOT, "server", part))
for _ in range(2):  # safe to run again, in the documented order
    load(os.path.join(HERE, "starter.sql"))
    load(os.path.join(HERE, "play.sql"))
    load(os.path.join(ROOT, "server", "funnel", "funnel.sql"))

S = {}
def player(email, nm):
    psql(f"INSERT INTO aquaterra_players (email, display_name, role) VALUES ({lit(email)}, {lit(nm)}, 'citizen')")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    S[nm] = tok
    J(f"SELECT aquaterra_economy({lit(json.dumps({'action': 'wallet', 'session': tok}))}::jsonb)")

def call(fn, who, **req):
    req["session"] = S.get(who, "")
    return J(f"SELECT {fn}({lit(json.dumps(req))}::jsonb)")
play = lambda who, **r: call("aquaterra_play", who, **r)
settle = lambda who, **r: call("aquaterra_play_settle", who, **r)
ms = lambda who, **r: call("aquaterra_store", who, **r)
ex = lambda who, **r: call("aquaterra_exchange", who, **r)
bal = lambda e: int(psql(f"SELECT balance FROM aquaterra_wallets WHERE account = {lit(e)}"))
skus = lambda r: [p["sku"] for p in r["packs"]]
OK = {"purchaseState": 0, "consumptionState": 0, "orderId": "GPA.1"}

psql("UPDATE aquaterra_store_settings SET value = 1 WHERE key IN ('play_enabled', 'store_enabled')")
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key IN ('card_enabled', 'crypto_enabled')")
player("a@x.io", "Ann"); player("b@x.io", "Ben")

# Listing
check(skus(play("", action="store_packs"))[0] == "tide_starter", "guests see the starter first in Play")
p = play("Ann", action="store_packs")
check(skus(p) == ["tide_starter", "tide_1000", "tide_5000", "tide_25000"] and p["packs"][0]["starter"] and p["packs"][0]["tide"] == 2500, f"play packs {p}")
check("tide_starter" not in skus(ms("Ann", action="store_packs")), "Microsoft Store never lists it")
check(ms("Ann", action="store_claim", sku="tide_starter", token="m" * 40)["error"] == "pack", "Microsoft Store cannot claim it")

# Buy in Play: claim -> verify -> settle
c = play("Ann", action="store_claim", sku="tide_starter", token="t" * 40)
check(c["ok"] and c["next"] == "play_verify", f"claim {c}")
b0 = bal("a@x.io")
s = settle("Ann", sku="tide_starter", token="t" * 40, g=OK)
check(s["ok"] and s["tide"] == 2500 and bal("a@x.io") == b0 + 2500, f"settle {s}")
check(settle("Ann", sku="tide_starter", token="t" * 40, g=OK).get("already"), "same token again: already, nothing more")
check(play("Ann", action="store_claim", sku="tide_starter", token="t" * 40).get("already"), "claim of the same token: already")
check("tide_starter" not in skus(play("Ann", action="store_packs")), "gone from the list once bought")
check(play("Ann", action="store_claim", sku="tide_starter", token="u" * 40)["error"] == "starter_used", "no second claim")
check(settle("Ann", sku="tide_starter", token="u" * 40, g=OK)["error"] == "starter_used", "no second credit")
check(bal("a@x.io") == b0 + 2500, "credited once")
check(not J(f"SELECT aquaterra_starter_json({lit('a@x.io')})")["open"], "website starter closed after Play starter")
check(ex("Ann", action="buy_card", pack=4)["error"] == "starter_used", "website refuses a second starter")

# The other way round: website starter blocks the Play one
o = ex("Ben", action="buy_card", pack=4)
psql(f"SELECT aquaterra_x_credit({o['order']['id']}, NULL)")
check("tide_starter" not in skus(play("Ben", action="store_packs")), "website starter hides the Play one")
check(play("Ben", action="store_claim", sku="tide_starter", token="v" * 40)["error"] == "starter_used", "Play refuses after website starter")
check(play("Ben", action="store_claim", sku="tide_1000", token="w" * 40)["ok"], "normal Play packs still sell")

# Switch off
psql("UPDATE aquaterra_exchange_params SET value = 0 WHERE key = 'starter_enabled'")
check("tide_starter" not in skus(play("", action="store_packs")), "starter_enabled = 0 hides it")
print(f"OK {passed} checks")
