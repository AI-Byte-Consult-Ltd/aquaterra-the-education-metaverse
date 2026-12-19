"""Test of the Starter Pack and referrals (server/funnel/funnel.sql), on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/funnel/test_funnel.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_funnel_test"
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
for _ in range(2):
    load(os.path.join(HERE, "funnel.sql"))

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
def ref(who, **req):
    req["session"] = S.get(who, "")
    return J(f"SELECT aquaterra_referral({lit(json.dumps(req))}::jsonb)")
bal = lambda e: int(psql(f"SELECT balance FROM aquaterra_wallets WHERE account = {lit(e)}"))
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key IN ('card_enabled', 'crypto_enabled')")
psql("INSERT INTO aquaterra_exchange_settings (key, value) VALUES ('deposit_address', '0x' || repeat('a', 40)) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value")

player("a@x.io", "Alice"); player("b@x.io", "Bob"); player("c@x.io", "Carol", "30")
ha = psql("SELECT handle FROM aquaterra_players WHERE email = 'a@x.io'")

# Starter Pack
s = J(f"SELECT aquaterra_starter_json({lit('b@x.io')})")
check(s["tide"] == 2500 and s["eurCents"] == 249 and s["open"], f"starter offered {s}")
o = ex("Bob", action="buy_crypto", pack=4, coin="usdt")
check(o["ok"] and o["order"]["tide"] == 2500, f"starter crypto order {o}")
check(ex("Bob", action="buy_crypto", pack=4, coin="usdt")["error"] == "starter_used", "one waiting starter at a time")
check(ex("Bob", action="buy_crypto", pack=1, coin="usdt")["ok"], "normal packs still sell")
check(ex("Bob", action="buy_crypto", pack=5, coin="usdt")["error"] == "pack", "pack 5 does not exist")
ex("Bob", action="cancel", id=o["order"]["id"])
check(J(f"SELECT aquaterra_starter_json({lit('b@x.io')})")["open"], "open again after cancel")
c = ex("Bob", action="buy_card", pack=4)
check(c["ok"] and c["order"]["amount"] == 249, f"starter card order {c}")

# Referral: Bob was invited by Alice
before_b = bal("b@x.io")
r = ref("Bob", action="ref_claim", ref="@" + ha.upper())
check(r["ok"] and r["tide"] == 250, f"claim {r}")
check(bal("b@x.io") == before_b + 250, "newcomer got 250")
check(ref("Bob", action="ref_claim", ref=ha)["error"] == "already", "only once")
check(ref("Alice", action="ref_claim", ref=ha)["error"] == "self", "not yourself")
check(ref("Carol", action="ref_claim", ref=ha)["error"] == "too_late", "old residents cannot claim")
hb = psql("SELECT handle FROM aquaterra_players WHERE email = 'b@x.io'")
check(ref("Alice", action="ref_claim", ref=hb)["error"] == "too_late", "no invite loops")
check(ref("Bob", action="ref_claim", ref="nobody_here")["error"] in ("not_found", "already"), "unknown handle")
check(ref("", action="ref_info")["error"] == "session", "needs sign-in")

# Bob pays the starter by card: Alice gets 1,000, once; promo bonus rows do not count twice
psql("INSERT INTO aquaterra_tide_promos (title, bonus_pct, starts_at, ends_at) VALUES ('Test', 50, now() - interval '1 hour', now() + interval '1 hour')")
before_a = bal("a@x.io"); before_b = bal("b@x.io")
psql(f"SELECT aquaterra_x_credit({c['order']['id']}, NULL)")
check(bal("b@x.io") == before_b + 2500 + 1250, "starter credited with promo bonus")
check(bal("a@x.io") == before_a + 1000, f"inviter rewarded once {bal('a@x.io') - before_a}")
check(not J(f"SELECT aquaterra_starter_json({lit('b@x.io')})")["open"], "starter closed after purchase")
check(ex("Bob", action="buy_card", pack=4)["error"] == "starter_used", "no second starter")
o2 = ex("Bob", action="buy_card", pack=1)
psql(f"SELECT aquaterra_x_credit({o2['order']['id']}, NULL)")
check(bal("a@x.io") == before_a + 1000, "second purchase pays no more")
i = ref("Alice", action="ref_info")
check(i["invited"] == 1 and i["rewarded"] == 1 and i["earned"] == 1000 and i["handle"] == ha, f"info {i}")
check(ref("Bob", action="ref_info")["invitedBy"].startswith("Alice"), "invitee sees who invited")
print(f"OK {passed} checks")
