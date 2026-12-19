"""End-to-end test of the Name Auction, on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/naming/test_naming.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_naming_test"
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
load(R("travel", "boats.sql"))
for d in [(1, 'Alpha'), (2, 'Beta')]:
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land) VALUES ({d[0]}, '{d[1]}', 'plains', 'main') ON CONFLICT (id) DO NOTHING")
plots = [(1, '1 Coral Street', 'Alpha', 0, 0), (2, '2 Coral Street', 'Alpha', 1, 0), (3, '5 Harbor Lane', 'Beta', 5, 5),
         (4, '1 Nova Way', 'Beta', 9, 9), (5, 'Isle 1, Pearl Atolls', 'Beta', 20, 20), (6, 'Isle 2, Pearl Atolls', 'Beta', 30, 30),
         (7, 'Isle 3, Pearl Atolls', 'Beta', 40, 40), (8, 'Lot 4, Driftstone Isles', 'Alpha', 50, 50), (9, 'Water Plot 1-1', 'Open water', 60, 60)]
for p in plots:
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price, ax, ay) VALUES ({p[0]}, '{p[1]}', '{p[2]}', 10, 500, {p[3]}, {p[4]})")
for h in [('port:a', 1, 'Alpha Harbour', 0, 1), ('port:b', 2, 'Beta Docks', 31, 31), ('port:c', 2, 'Gull Pier', 59, 59), ('port:d', 1, 'Old Quay', 8, 8)]:
    psql(f"INSERT INTO aquaterra_travel_hubs (id, kind, district_id, name, x, y, price) VALUES ('{h[0]}', 'port', {h[1]}, '{h[2]}', {h[3]}, {h[4]}, 10)")
psql("INSERT INTO aquaterra_travel_hubs (id, kind, district_id, name, x, y, price) VALUES ('st:a', 'station', 1, 'Alpha Station', 2, 2, 10)")
for _ in range(2):
    load(os.path.join(HERE, "naming.sql"))
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_naming(req)%'") == "1", "farm routes naming once")

S = {}


def player(email, name, free=5000):
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ({lit(email)}, {lit(name)})")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account) VALUES ({lit(email)}) ON CONFLICT DO NOTHING")
    psql(f"SELECT aquaterra_move('treasury', {lit(email)}, {free}, 'grant', NULL, 'Grant', NULL)")
    S[email.split('@')[0]] = tok


def bal(acct):
    return int(psql(f"SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = {lit(acct)}), 0)"))


def call(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")





player("ann@x", "Ann", free=30000)
player("bob@x", "Bob", free=30000)
player("cat@x", "Cat", free=1500)
player("info@x", "Founder")
psql("UPDATE aquaterra_players SET role = 'founder' WHERE email = 'info@x'")

v = call(action="naming")
check(v["ok"] and v["me"] is None, "public view")
lots = v["open"]
kinds = sorted(l["kind"] for l in lots)
check(kinds == ["island"] * 3 + ["port"] * 3 + ["street"] * 3, f"round 1: 3 of each {kinds}")
check(all(l["round"] == 1 for l in lots) and len({l["label"] for l in lots}) == 9, "unique lots")
check("Lot 4, Driftstone Isles" not in [l["label"] for l in lots] and "Alpha Station" not in [l["label"] for l in lots], "only islands of their own and ports")
st = next(l for l in lots if l["kind"] == "street")
isl = next(l for l in lots if l["kind"] == "island")
port = next(l for l in lots if l["kind"] == "port")
check(st["min"] == 1000 and isl["min"] == 2000 and port["min"] == 2500, "reserves")
check(port["plot"] is not None, "port has a plot to show")
check(call(action="namingbid", id=st["id"], units=1000)["error"] == "session", "needs session")
check(call("ann", action="namingbid", id=st["id"], units=999)["error"] == "low", "below reserve")
check(call("cat", action="namingbid", id=isl["id"], units=2000)["error"] == "insufficient", "money")
a0, e0 = bal("ann@x"), bal("naming:escrow")
v = call("ann", action="namingbid", id=st["id"], units=1000)
check(v["ok"] and bal("ann@x") == a0 - 1000 and bal("naming:escrow") == e0 + 1000, "bid held in escrow")
s = next(l for l in v["open"] if l["id"] == st["id"])
check(s["mine"] and s["leader"].startswith("Ann") and s["min"] == 1050 and s["bids"] == 1, f"leader, next min {s['min']}")
check(call("bob", action="namingbid", id=st["id"], units=1040)["error"] == "low", "step 5%")
b0 = bal("bob@x")
v = call("bob", action="namingbid", id=st["id"], units=1500)
check(v["ok"] and bal("ann@x") == a0 and bal("bob@x") == b0 - 1500 and bal("naming:escrow") == e0 + 1500, "outbid refunded at once")
b0 = bal("bob@x")
v = call("bob", action="namingbid", id=st["id"], units=1600)
check(v["ok"] and bal("bob@x") == b0 - 100, "raising own bid pays the difference")
check(v["me"]["held"] == 1600, "held shown")
# lead limit
others = [l for l in lots if l["id"] != st["id"]]
call("bob", action="namingbid", id=others[0]["id"], units=others[0]["min"])
call("bob", action="namingbid", id=others[1]["id"], units=others[1]["min"])
check(call("bob", action="namingbid", id=others[2]["id"], units=others[2]["min"])["error"] == "limit", "max 3 leads")
# anti-snipe
psql(f"UPDATE aquaterra_naming_lots SET ends_at = now() + interval '1 minute' WHERE id = {st['id']}")
v = call("ann", action="namingbid", id=st["id"], units=1700)
s = next(l for l in v["open"] if l["id"] == st["id"])
check(s["ends"] - v["now"] >= 590, "late bid moves the end 10 min")
# end of round
s0 = bal("state:treasury")
psql("UPDATE aquaterra_naming_lots SET ends_at = now() - interval '1 second'")
v = call("ann", action="naming")
check(bal("state:treasury") == s0 + 1700 + others[0]["min"] + others[1]["min"] and bal("naming:escrow") == 0, "winning bids to the State Treasury")
check(len(v["hall"]) == 3 and len(v["open"]) >= 6 and v["open"][0]["round"] == 2, "hall + new round")
check(st["id"] not in [l["id"] for l in v["open"]] and st["label"] not in [l["label"] for l in v["open"] if l["kind"] == "street"], "sold street not on sale again")
check(len(v["me"]["toName"]) == 1 and v["raised"] == 1700 + others[0]["min"] + others[1]["min"], "Ann may name")
check(call("bob", action="namingset", id=st["id"], name="Sunny Way")["error"] == "not_found", "only the winner")
for bad in ["ab", "x" * 29, "Fuck Street", "<b>hi</b>", "www.spam.com", "1234", "NICS Road"]:
    check(call("ann", action="namingset", id=st["id"], name=bad)["error"] == "name", f"bad name {bad}")
v = call("ann", action="namingset", id=st["id"], name="  Ann's   Sunny Way ")
check(v["ok"] and v["named"] == "Ann's Sunny Way" and v["me"]["toName"] == [], "named")
check(call("ann", action="namingset", id=st["id"], name="Other")["error"] == "named", "once")
pid = st["plot"]
j = J(f"SELECT aquaterra_naming_for_plot({pid})")
check(j["name"] == "Ann's Sunny Way" and j["kind"] == "street", "plot card sees the street name")
other_on_street = int(psql(f"SELECT id FROM aquaterra_plots WHERE address LIKE '%' || {lit(st['label'])} AND id <> {pid} LIMIT 1") or 0)
if other_on_street:
    check(J(f"SELECT aquaterra_naming_for_plot({other_on_street})")["name"] == "Ann's Sunny Way", "every plot of the street")
check(call("ann", action="namingclear", id=st["id"])["error"] == "forbidden", "only the Founder clears")
v = call("info", action="namingclear", id=st["id"])
check(v["ok"] and len(v["me"]["toName"]) == 0 and len(call("ann", action="naming")["me"]["toName"]) == 1, "cleared, winner may name again")
# unsold lots return in a later round
psql("UPDATE aquaterra_naming_lots SET ends_at = now() - interval '1 second' WHERE settled_at IS NULL")
v = call(action="naming")
check(v["open"][0]["round"] == 3 and len(v["open"]) >= 3, "round 3 opens, unsold lots come back")
print(f"OK {passed} checks")
