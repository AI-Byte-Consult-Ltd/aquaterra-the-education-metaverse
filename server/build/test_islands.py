"""End-to-end test of islands that residents raise from the sea, on a scratch Postgres.

  vite-node scripts/land-registry.ts, export-districts.ts, export-travel.ts, export-build-sites.ts, export-farm-neighbours.ts
  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/build/test_islands.py

Loads the economy, the Commonwealth, travel, farms, industry, the agency and islands.sql (twice: safe to run again)
with the real map files, then asks for permits, gives TIDE and goods in parts, raises land, sells one tile and digs
stone, checking every TIDE.
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRV = os.path.join(ROOT, "server")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_islands_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]


def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db], input=sql, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:200]}\n{r.stderr}")
    return r.stdout.strip()


def load(*path):
    f = path[0] if len(path) == 1 else os.path.join(SRV, *path)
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
load("governance", "base-tables.sql")
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load("governance", f)
load("travel", "travel.sql")
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load("arcade", f)
load("treasury", "treasury.sql")
load("exchange", "exchange.sql")
load("travel", "boats.sql")
load("travel", "water.sql")
load("build", "build.sql")
load("build", "piers.sql")
load("roads", "roads.sql")
load("heritage", "heritage.sql")
load("orbit", "orbit.sql")
load("farm", "farm.sql")
load("industry", "industry.sql")
load("limits", "limits.sql")
load("agency", "agency.sql")
load("tech", "tech.sql")
load("farm", "growth.sql")
for _ in range(2):
    load("build", "islands.sql")

pub = lambda *p: json.load(open(os.path.join(ROOT, "public", *p)))
districts, travel, sites, near, reg = pub("world", "districts.json"), pub("world", "travel.json"), pub("world", "build-sites.json"), pub("world", "farm-neighbours.json"), pub("land-registry.json")["plots"]
J(f"SELECT aquaterra_gov_tick({lit(json.dumps(districts))}::jsonb)")
psql("INSERT INTO aquaterra_plots (id, address, district, tiles, price) SELECT (e->>0)::int, e->>1, e->>2, (e->>3)::int, (e->>4)::bigint FROM jsonb_array_elements(" + lit(json.dumps(reg)) + "::jsonb) e ON CONFLICT DO NOTHING")
check(J(f"SELECT aquaterra_travel_sync({lit(json.dumps(travel))}::jsonb)")["ok"], "travel synced with the ring")
check(J(f"SELECT aquaterra_build_sync({lit(json.dumps(sites))}::jsonb)")["ok"], "building sites synced")
check(int(psql(f"SELECT aquaterra_farm_near_sync({lit(json.dumps(near))}::jsonb)")) > 40000, "neighbours synced")
check(int(psql("SELECT count(*) FROM aquaterra_island_water")) == len(sites["land"]), "where land may rise is known")

S = {}


def player(name, role="citizen"):
    email = f"{name}@x"
    psql(f"INSERT INTO aquaterra_players (email, display_name, role) VALUES ({lit(email)}, {lit(name.title())}, {lit(role)})")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account, balance, welcomed_at) VALUES ({lit(email)}, 0, now()) ON CONFLICT DO NOTHING")
    S[name] = tok


def call(fn, who, **req):
    if who:
        req["session"] = S[who]
    return J(f"SELECT {fn}({lit(json.dumps(req))}::jsonb)")


isl = lambda who, action, **req: call("aquaterra_island", who, action=action, **req)
grant = lambda who, n: psql(f"SELECT aquaterra_move('treasury', '{who}@x', {n}, 'grant', NULL, 'test', 'test')")
stock = lambda who, **g: [psql(f"SELECT aquaterra_farm_put('{who}@x', '{k}', {n})") for k, n in g.items()]
store = lambda who, k: int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))
bal = lambda acct: int(psql(f"SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = {lit(acct)}), 0)"))
total = lambda: int(psql("SELECT sum(balance) FROM aquaterra_wallets"))
own = lambda who, *ids: [psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({i}, '{who}@x', 1020)") for i in ids]

for nm in ("ava", "ben", "cat"):
    player(nm)
player("fay", "founder")
psql("DELETE FROM aquaterra_council")
psql("INSERT INTO aquaterra_council (seat, name, title, kind, email) VALUES (1, 'Fay', 'Founder', 'founder', 'fay@x'), (2, 'NICS AI', 'AI', 'ai', NULL), (3, 'Ben', 'Councillor', 'elected', 'ben@x')")

# four full plots of the ring in a two by two square, and one on the square map by the coast
by = {p[1]: p for p in reg}
W = [by[f"Water Plot Outer {c}-{r}"] for c, r in ((40, 5), (41, 5), (40, 6), (41, 6))]
check(all(p[3] == 64 and p[4] == 1020 and p[2] == "Open water" for p in W), f"whole plots of the ring at 1 020 TIDE {W}")
A = {a[0]: a for a in travel["anchors"]}
w0 = W[0][0]
check(A[w0][2] < 0 and A[w0][3] == -1, "beyond the old edge, on the water")
corner = lambda pid: (A[pid][1] // 8 * 8, A[pid][2] // 8 * 8)


def ragged(pid, n, kind, skip=0):
    """n tiles in a staircase: never a rectangle."""
    x0, y0 = corner(pid)
    out = [[x0 + 1 + i, y0 + 1 + j, kind] for j in range(6) for i in range(6) if i <= j + 1]
    return out[skip:skip + n]


# buying a plot of the ring: from a district with a port, like any open water
grant("cat", 5000)
port = psql("SELECT district_id FROM aquaterra_travel_hubs WHERE kind = 'port' ORDER BY 1 LIMIT 1")
check(psql(f"SELECT aquaterra_travel_may_buy('cat@x', 'Open water')") in ("t", "f"), "the port rule answers")
own("ava", *[p[0] for p in W])

# --- before the permit
one = [[*corner(w0), "beach"]]
check(isl(None, "islands")["lots"] == [] and len(isl(None, "islands")["rules"]["kinds"]) == 6, "public list, empty")
check(isl(None, "island_me")["error"] == "session", "sign in first")
check(isl("ben", "island_permit", plotId=w0)["error"] == "not_owner", "only the owner asks")
psql("DELETE FROM aquaterra_tech_progress WHERE era = 3")
check(isl("ava", "island_permit", plotId=w0)["error"] == "era", "the Ocean Age first")
psql("INSERT INTO aquaterra_tech_progress (realm, era, funded_at, done_at) VALUES ('founding', 3, now(), now())")
check(isl("ava", "island_start", plotId=w0, cells=one)["error"] == "permit", "no work without a permit")
p = isl("ava", "island_plan", plotId=w0, cells=one)
check(p["need"] == {"tide": 500, "sand": 40, "stone": 40} and p["days"] == 1, f"one tile of beach {p}")

# --- the Council: three seats, NICS says yes at once, one more makes most
r = isl("ava", "island_permit", plotId=w0)
check(r["status"] == "open", f"asked {r}")
check(isl("ava", "island_permit", plotId=w0)["error"] == "permit_open", "asked once")
check(isl("ava", "island_me")["council"] is False and isl("ava", "island_vote", plotId=w0, yes=True)["error"] == "forbidden", "only the Council votes")
v = isl("fay", "island_me")["votes"]
check(len(v) == 1 and v[0]["yes"] == 1 and v[0]["mine"] is None and v[0]["who"] == "Ava", f"the seat sees the ask {v}")
check(isl("fay", "island_vote", plotId=w0, yes=True)["status"] == "granted", "two of three")
# a no from both residents refuses; asked again, time decides
w1 = W[1][0]
isl("ava", "island_permit", plotId=w1)
isl("fay", "island_vote", plotId=w1, yes=False)
check(isl("ben", "island_vote", plotId=w1, yes=False)["status"] == "refused", "two of three against")
isl("ava", "island_permit", plotId=w1)
psql(f"UPDATE aquaterra_island_permits SET ends_at = now() WHERE plot_id = {w1} AND status = 'open'")
check([q["status"] for q in isl("ava", "island_me")["permits"] if q["plotId"] == w1] == ["granted"], "after 72 hours most of the votes cast decide")
# a councillor cannot vote on their own plot
wb = by["Water Plot Outer 50-6"][0]
own("ben", wb)
isl("ben", "island_permit", plotId=wb)
check(isl("ben", "island_vote", plotId=wb, yes=True)["error"] == "own_permit", "not on their own")
for q in W[2:]:
    psql(f"INSERT INTO aquaterra_island_permits (plot_id, email, status, ends_at) VALUES ({q[0]}, 'ava@x', 'granted', now())")

# --- the shape
x0, y0 = corner(w0)
sq = [[x0 + i, y0 + j, "meadow"] for i in range(3) for j in range(3)]
check(isl("ava", "island_plan", plotId=w0, cells=sq)["error"] == "shape", "no square")
check(isl("ava", "island_plan", plotId=w0, cells=[[x0 + i, y0 + j, "beach"] for i in range(8) for j in range(6)])["error"] == "too_big", "70 percent of the plot at most")
check(isl("ava", "island_plan", plotId=w0, cells=[[x0 - 1, y0, "beach"]])["error"] == "cells", "not on the water next door")
check(isl("ava", "island_plan", plotId=w0, cells=one + one)["error"] == "cells", "a tile once")
check(isl("ava", "island_plan", plotId=w0, cells=[[x0, y0, "lava"]])["error"] == "cells", "known ground only")
check(isl("ava", "island_plan", plotId=w0, cells=[[x0, y0, "mountain"]])["error"] == "group", "a mountain needs four islands")
m = {q[0]: q[1] for q in sites["land"]}
coast = next(q for q in reg if m.get(q[0]) and m[q[0]] != "0" * 16 and q[3] == 64)
own("cat", coast[0])
cx, cy = corner(coast[0])
bits = bin(int(m[coast[0]], 16))[2:].zfill(64)
bad, good = bits.index("0"), bits.index("1")
check(isl("cat", "island_plan", plotId=coast[0], cells=[[cx + bad % 8, cy + bad // 8, "beach"]])["error"] == "cells", "four tiles off a coast stay water")
check(isl("cat", "island_plan", plotId=coast[0], cells=[[cx + good % 8, cy + good // 8, "beach"]])["ok"], "beyond them land may rise")

# --- the work: 10 tiles of meadow and one of forest
cells = ragged(w0, 10, "meadow") + ragged(w0, 1, "forest", skip=10)
need = {"tide": 16800, "stone": 660, "sand": 825, "concrete": 165, "steel": 55, "wood": 30}
r = isl("ava", "island_start", plotId=w0, cells=cells)
check(r["ok"] and r["need"] == need and r["days"] == 3, f"what it takes {r}")
check(isl("ava", "island_start", plotId=w1, cells=[[*corner(w1), "beach"]])["error"] == "busy", "one work at a time")
check(isl("ava", "island_give", plotId=w0)["error"] == "nothing_to_give", "nothing in the store")
grant("ava", 10000)
stock("ava", stone=700, sand=500)
t0, s0 = total(), bal("state:treasury")
r = isl("ava", "island_give", plotId=w0, good="stone", qty=100)
check(r["work"]["given"] == {"stone": 100} and store("ava", "stone") == 600, "a part of one good")
r = isl("ava", "island_give", plotId=w0)
check(r["work"]["given"] == {"tide": 10000, "stone": 660, "sand": 500} and r["work"]["status"] == "open", f"all I have {r['work']['given']}")
check(bal("ava@x") == 0 and bal("island:escrow") == 10000 and bal("state:treasury") == s0 and store("ava", "stone") == 40, "TIDE waits in escrow, no more stone than needed")
r = isl("ava", "island_cancel", plotId=w0)
check(r["ok"] and bal("ava@x") == 10000 and store("ava", "stone") == 700 and store("ava", "sand") == 500 and bal("island:escrow") == 0, "called off: everything is back")
isl("ava", "island_start", plotId=w0, cells=cells)
grant("ava", 6800)
stock("ava", sand=325, concrete=165, steel=55, wood=30)
t0 = total()
r = isl("ava", "island_give", plotId=w0)
check(r["work"]["status"] == "building" and bal("ava@x") == 0 and bal("state:treasury") == s0 + 16800 and total() == t0, "all there: the work starts, the State Treasury has the TIDE")
check(isl("ava", "island_cancel", plotId=w0)["error"] == "building", "too late to call off")
check(isl(None, "islands")["lots"] == [] and isl(None, "islands")["works"][0]["pct"] == 100, "the map shows the work")
psql("UPDATE aquaterra_island_works SET ready_at = now() - interval '1 minute' WHERE status = 'building'")
lots = isl(None, "islands")["lots"]
check(len(lots) == 1 and lots[0]["id"] == 20000 and lots[0]["parent"] == w0 and lots[0]["address"] == "Island Lot 1, Outer 40-5" and len(lots[0]["cells"]) == 11, f"the island stands {lots}")
row = psql("SELECT p.tiles, p.price, o.price_paid, o.owner, p.district, p.isle FROM aquaterra_plots p JOIN aquaterra_plot_owners o ON o.plot_id = p.id WHERE p.id = 20000")
check(row == "11|660|660|ava@x|Open water|100020000", f"a plot of the registry {row}")
check(psql(f"SELECT tiles FROM aquaterra_plots WHERE id = {w0}") == "53", "the water around it is smaller by the land")
check(psql("SELECT aquaterra_farm_water(20000)") == "f" and psql(f"SELECT aquaterra_farm_water({w0})") == "t", "land is land, water is water")
again = sites | {"sites": sites["sites"]}
check(J(f"SELECT aquaterra_build_sync({lit(json.dumps(again))}::jsonb)")["ok"] and psql("SELECT buildable FROM aquaterra_build_sites WHERE plot_id = 20000") == "t", "the hourly sync keeps the island")

# --- raise a tile further: only the difference
x, y, _ = cells[4]
r = isl("ava", "island_plan", plotId=20000, cells=[[x, y, "hill"]])
check(r["need"] == {"tide": 1500, "stone": 50, "concrete": 15, "steel": 5} and r["days"] == 1, f"meadow to hill {r}")
check(isl("ava", "island_plan", plotId=20000, cells=[[x, y, "beach"]])["error"] == "lower", "never down")
check(isl("ava", "island_plan", plotId=20000, cells=[[x0 + 7, y0 + 7, "beach"]])["error"] == "cells", "new land starts from the water plot")

# --- part one tile and sell it
tile = [cells[0][:2]]
check(isl("ben", "island_split", plotId=20000, cells=tile)["error"] == "not_owner", "only mine")
check(isl("ava", "island_split", plotId=20000, cells=[c[:2] for c in cells])["error"] == "all_cells", "something stays")
check(isl("ava", "island_split", plotId=20000, cells=[[x0 + 7, y0 + 7]])["error"] == "cells", "only tiles of the lot")
r = isl("ava", "island_split", plotId=20000, cells=tile)
check(r["ok"] and r["lot"] == 20001 and r["address"] == "Island Lot 2, Outer 40-5", f"a lot of one tile {r}")
check(psql("SELECT string_agg(p.tiles || ':' || p.price || ':' || o.price_paid, ' ' ORDER BY p.id) FROM aquaterra_plots p JOIN aquaterra_plot_owners o ON o.plot_id = p.id WHERE p.id >= 20000 AND p.id < 30000") == "10:600:600 1:60:60", "worth is parted with the land")
grant("cat", 9000)
t0 = total()
a = call("aquaterra_agency", "ava", action="list_add", kind="plot", ref="20001", price=2500)
check(a["ok"], f"for sale at the agency {a}")
check(isl("ava", "island_start", plotId=20001, cells=[[*tile[0], "hill"]])["error"] == "listed", "no work on land for sale")
lid = psql("SELECT id FROM aquaterra_agency_listings WHERE ref = '20001' AND status = 'open'")
b = call("aquaterra_agency", "cat", action="buy", id=int(lid))
check(b["ok"] and psql("SELECT owner FROM aquaterra_plot_owners WHERE plot_id = 20001") == "cat@x" and total() == t0, f"one tile sold {b}")
c = call("aquaterra_build", "cat", action="build", plotId=20001, kind="cottage", design=1)
check(c["ok"], f"a house on one tile of an island {c}")
check(isl("cat", "island_start", plotId=20001, cells=[[*tile[0], "hill"]])["error"] == "occupied", "not under a house")

# --- a name
check(isl("ava", "island_name", plotId=20000, name="Nics Rock")["error"] == "name" and isl("ava", "island_name", plotId=20000, name="Ab")["error"] == "name", "names are checked")
check(isl("ava", "island_name", plotId=20000, name="Ava's  Rest")["name"] == "Ava's Rest" and isl(None, "islands")["lots"][0]["name"] == "Ava's Rest", "a name on the map")
check(isl("ben", "island_name", plotId=20000, name="Mine")["error"] == "not_owner" and isl("fay", "island_name", plotId=20000, name="")["name"] is None, "the founder may take it off")


# --- four touching islands: mountains, and stone to dig
def raise_(pid, cells):
    r = isl("ava", "island_start", plotId=pid, cells=cells)
    check(r["ok"], f"start {pid} {r}")
    grant("ava", r["need"]["tide"])
    stock("ava", **{k: v for k, v in r["need"].items() if k != "tide"})
    check(isl("ava", "island_give", plotId=pid)["work"]["status"] == "building", "given in one go")
    psql("UPDATE aquaterra_island_works SET ready_at = now() - interval '1 minute' WHERE status = 'building'")


for q in W[1:]:
    raise_(q[0], [[*corner(q[0]), "beach"]])
isl(None, "islands")
check(int(psql(f"SELECT aquaterra_island_group({w0}, 'ava@x')")) == 4, "four plots with land touch")
check(psql("SELECT aquaterra_ind_biome(20000)") == "island" and psql("SELECT aquaterra_ind_factor(20000, 'quarry') IS NULL") == "t", "no stone on a meadow")
raise_(20000, [[*c[:2], "mountain"] for c in cells[1:5]])
isl(None, "islands")
check(psql("SELECT aquaterra_ind_biome(20000)") == "island mountains" and float(psql("SELECT aquaterra_ind_factor(20000, 'quarry')")) > 1, "rock in the mountain")
grant("ava", 5000)
q = call("aquaterra_farm", "ava", action="setup", plotId=20000, works="quarry")
check(q["ok"], f"a quarry on the island {q}")
check(isl("ava", "island_split", plotId=20000, cells=[cells[2][:2]])["error"] == "occupied", "not under a company")
check(bal("island:escrow") == 0, "escrow empty at the end")

# --- the water is sold while the work runs: the land goes to the new owner, the old island stays
isl("ava", "island_start", plotId=w0, cells=[[x0 + 7, y0 + 7, "beach"]])
grant("ava", 500)
stock("ava", stone=40, sand=40)
isl("ava", "island_give", plotId=w0)
psql(f"UPDATE aquaterra_plot_owners SET owner = 'cat@x' WHERE plot_id = {w0}")
psql("UPDATE aquaterra_island_works SET ready_at = now() - interval '1 minute' WHERE status = 'building'")
isl(None, "islands")
check(psql(f"SELECT string_agg(o.owner || ':' || p.tiles, ' ' ORDER BY p.id) FROM aquaterra_island_lots i JOIN aquaterra_plots p ON p.id = i.plot_id JOIN aquaterra_plot_owners o ON o.plot_id = p.id WHERE i.parent = {w0}") == "ava@x:10 cat@x:2", "new land joins the lot of the owner of the water")
print(f"ok: {passed} checks")
