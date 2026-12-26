"""End-to-end test of the Guestbooks, likes and the city chat, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/garage/test_social.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_social_test"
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
    load(os.path.join(HERE, "social.sql"))
    load(os.path.join(HERE, "bell.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_social(req)%'") == "1", "farm routes social once")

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




for i, (n, x) in enumerate([("Alpha", 0), ("Beta", 300)]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES ({i + 1}, '{n}', 'plains', 'main', {x}, 0) ON CONFLICT (id) DO UPDATE SET cx = {x}, cy = 0")
player("ann@x", "Ann")
player("bob@x", "Bob")
player("cat@x", "Cat")
player("dan@x", "Dan")
for pid, d, owner in [(10, "Alpha", "ann@x"), (11, "Alpha", "bob@x"), (12, "Beta", "cat@x"), (13, "Alpha", None)]:
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({pid}, '{pid} Main St', '{d}', 10, 1000)")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at, income_from) VALUES ({pid}, '{owner}', 1000, now(), now())")

v = call(action="social")
check(v["ok"] and v["me"] is None and v["room"] == "city" and v["messages"] == [], "public view")
check(call(action="chat", text="hi")["error"] == "session", "needs session")
v = call("ann", action="social")
check({p["id"] for p in v["visit"]} == {11}, f"visit plots in my district, not mine {[p['id'] for p in v['visit']]}")
check(call("ann", action="sign", plotId=10)["error"] == "own", "not own plot")
check(call("ann", action="sign", plotId=13)["error"] == "not_found", "owned plots only")
check(call("ann", action="sign", plotId=11, text="see http://spam.example")["error"] == "link", "no links")
b0 = bal("bob@x")
v = call("ann", action="sign", plotId=11, text="  Lovely\n<b>garden</b>!  ")
check(v["ok"] and v["signed"] == 11 and 1 <= bal("bob@x") - b0 <= 2, "signed, owner paid")
check(call("ann", action="sign", plotId=11)["error"] == "signed", "once a day per plot")
note = psql("SELECT note FROM aquaterra_guestbook WHERE plot_id = 11")
check(note == "Lovely b garden /b !", f"note cleaned: {note!r}")
v = call("bob", action="social")
check(v["me"]["visitors"] == 1 and v["me"]["guestbook"][0]["note"] == note and v["me"]["guestbook"][0]["visitor"].startswith("Ann"), "owner sees guestbook")
psql("UPDATE aquaterra_social_params SET value = 1 WHERE key = 'signs_per_day'")
check(call("ann", action="sign", plotId=12)["error"] == "limit", "daily sign limit")
psql("UPDATE aquaterra_social_params SET value = 10 WHERE key = 'signs_per_day'")

# likes
v = call("ann", action="like", plotId=12)
check(v["ok"] and v["liked"] == 12, "liked")
call("bob", action="like", plotId=12)
call("bob", action="like", plotId=11)
v = call("cat", action="social")
check([p["id"] for p in v["popular"]][:2] == [12, 11] and v["popular"][0]["likes"] == 2 and v["me"]["likes"] == 2, "popular plots")
v = call("ann", action="like", plotId=12)
check(v["unliked"] == 12 and v["popular"][0]["likes"] == 1, "like toggles")

# the bell: likes, Tide from residents, fees of guests
bell = lambda who, kind: J(f"SELECT COALESCE(json_agg(text ORDER BY id), '[]') FROM aquaterra_notices WHERE email = {lit(who)} AND kind = {lit(kind)}")
check(bell("cat@x", "like") == ["Ann likes your plot 12 Main St.", "Bob likes your plot 12 Main St."], f"likes ring {bell('cat@x', 'like')}")
call("ann", action="like", plotId=12)
call("ann", action="like", plotId=12)
check(len(bell("cat@x", "like")) == 2, "the heart pressed again and again rings once a day")
call("bob", action="like", plotId=11)
call("bob", action="like", plotId=11)
check(bell("bob@x", "like") == [], "my own like does not ring")
mv = lambda a, b, n, k, memo: psql(f"SELECT aquaterra_move({lit(a)}, {lit(b)}, {n}, {lit(k)}, 10, {memo}, {lit(a)})")
mv("cat@x", "ann@x", 1500, "transfer", "'For the tea'")
mv("cat@x", "ann@x", 5, "transfer", "NULL")
check(bell("ann@x", "transfer") == ['Cat sent you 1,500 TIDE. "For the tea"', "Cat sent you 5 TIDE."], f"Tide rings {bell('ann@x', 'transfer')}")
mv("cat@x", "ann@x", 9, "fare", "'Guest fee, 10 Main St'")
mv("cat@x", "ann@x", 4, "fare", "'Mooring, 10 Main St'")
mv("cat@x", "ann@x", 4, "fare", "'Bus'")
mv("treasury", "ann@x", 4, "transfer", "NULL")
check(bell("ann@x", "guest") == ["Cat visited 10 Main St and paid you 9 TIDE.", "Cat moored at your pier, 10 Main St, and paid you 4 TIDE."] and len(bell("ann@x", "transfer")) == 2,
      f"guests ring, buses and the state do not {bell('ann@x', 'guest')}")

# chat
check(call("ann", action="chat", text="   ")["error"] == "empty", "empty")
check(call("ann", action="chat", text="join t.me/scam now")["error"] == "link", "no links in chat")
v = call("ann", action="chat", text="Hello city!")
check(v["ok"] and v["messages"][-1]["msg"] == "Hello city!" and v["messages"][-1]["mine"], "city chat")
check(call("ann", action="chat", text="again")["error"] == "slow", "rate limit")
v = call("bob", action="chat", id=1, text="Alpha folks?")
check(v["room"] == "d:1" and v["roomName"] == "Alpha" and len(v["messages"]) == 1, "district room")
v = call("bob", action="social")
check(len(v["messages"]) == 1 and v["messages"][0]["msg"] == "Hello city!", "rooms are separate")
mid = v["messages"][0]["id"]
check(call("ann", action="chatreport", id=mid)["error"] == "not_found", "not own report")
for w in ["bob", "cat"]:
    call(w, action="chatreport", id=mid)
check(len(call("dan", action="social")["messages"]) == 1, "2 reports: still shown")
call("bob", action="chatreport", id=mid)
check(int(psql(f"SELECT reports FROM aquaterra_chat WHERE id = {mid}")) == 2, "one report per resident")
v = call("dan", action="chatreport", id=mid)
check(v["messages"] == [], "3 reports hide it")
bid = int(psql("SELECT id FROM aquaterra_chat WHERE email = 'bob@x'"))
check(call("ann", action="chatdelete", id=bid)["error"] == "not_found", "delete own only")
v = call("bob", action="chatdelete", id=bid)
check(v["ok"] and v["room"] == "d:1" and v["messages"] == [], "deleted")
print(f"OK {passed} checks")
