"""Test of calling a resident in the City Square, land prices, the player card of the staff, plots of the
new continents that change hands, and the tools of a house taken down. On a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/social/test_people.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_people_test"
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
load(R("roads", "roads.sql"))
load(R("farm", "farm.sql"))
load(R("exchange", "exchange.sql"))
load(R("heritage", "heritage.sql"))
load(R("residents", "residents.sql"))
load(R("industry", "industry.sql"))
load(R("tech", "tech.sql"))
load(R("tech", "craft.sql"))
load(R("orbit", "orbit.sql"))
load(R("agency", "agency.sql"))
load(R("handles", "handles.sql"))
load(os.path.join(HERE, "social.sql"))
psql("""CREATE TABLE IF NOT EXISTS aquaterra_streaks (email text, days int, last_day date);
CREATE TABLE IF NOT EXISTS aquaterra_store_purchases (account text, status text);
CREATE TABLE IF NOT EXISTS aquaterra_nics_ideas (email text);
CREATE TABLE IF NOT EXISTS aquaterra_rainbow_cells (plot_id int, email text);
CREATE TABLE IF NOT EXISTS aquaterra_prism_cells (plot_id int, email text);""")
for _ in range(2):
    load(os.path.join(HERE, "mentions.sql"))
    load(R("agency", "land_prices.sql"))
    load(R("retention", "retention.sql"))
    load(R("account", "playercard.sql"))
    load(R("rainbowland", "follow_owner.sql"))
    load(R("build", "salvage_tools.sql"))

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





fn = lambda name, who=None, **kw: J(f"SELECT {name}({lit(json.dumps({**kw, **({'session': S[who]} if who else {})}))}::jsonb)")
notes = lambda who: psql(f"SELECT text FROM aquaterra_notices WHERE email = '{who}@x' AND kind = 'mention' ORDER BY id DESC")

for i, (n, x) in enumerate([("Alpha", 0), ("Beta", 300)]):
    psql(f"INSERT INTO aquaterra_districts (id, name, biome, land, cx, cy) VALUES ({i + 1}, '{n}', 'plains', 'main', {x}, 0) ON CONFLICT (id) DO UPDATE SET name = '{n}', cx = {x}, cy = 0")
for n in ["ann", "bob", "cat", "dan"]:
    player(f"{n}@x", n.title())
    psql(f"UPDATE aquaterra_players SET handle = '{n}_{'bot' if n == 'dan' else 'a'}' WHERE email = '{n}@x'")

# (the chat allows one message in a few seconds, so the tests clear it in between)
check(call("ann", action="chat", text="Hello @bob_a and @cat_a, come over")["ok"], "a message with two names")
check("Ann @ann_a called you in the City Square" in notes("bob") and notes("cat") != "" and notes("ann") == "", "both get a notice, the writer does not")
psql("DELETE FROM aquaterra_chat")
check(call("ann", action="chat", text="Good morning @ann_a and @nobody_x")["ok"] and notes("ann") == "", "never oneself, an unknown name is just text")
psql("DELETE FROM aquaterra_chat")
check(call("ann", action="chat", text="Thanks @dan_bot, good game")["ok"], "a resident called _bot is not a link")
psql("DELETE FROM aquaterra_chat")
check(not call("ann", action="chat", text="Join @other_bot now")["ok"], "a Telegram bot still is")
for i in range(7):
    psql("DELETE FROM aquaterra_chat")
    call("cat", action="chat", text=f"Number {i} for @bob_a")
check(int(psql("SELECT count(*) FROM aquaterra_notices WHERE email = 'bob@x' AND text LIKE 'Cat @cat_a called%'")) == 5, "five calls an hour at most")
f = fn("aquaterra_chatfind", "ann", text="@b")
check([x["handle"] for x in f["found"]] == ["bob_a", "dan_bot"], f"names that begin with the text come first {f}")
check("@x" not in json.dumps(f), "no emails")
check(fn("aquaterra_chatfind", text="b")["error"] == "session" and fn("aquaterra_chatfind", "ann", text="%")["found"] == [], "signed in, no wildcards")

# the player card
check(fn("aquaterra_playercard", "ann", text="bob")["error"] == "forbidden", "staff only")
psql("UPDATE aquaterra_players SET role = 'founder' WHERE email = 'ann@x'")
check([x["handle"] for x in fn("aquaterra_playercard", "ann", text="bob")["found"]] == ["bob_a"], "search by name")
card = fn("aquaterra_playercard", "ann", handle="bob_a")
check(card["ok"] and card["card"]["name"] == "Bob" and "bob@x" not in json.dumps(card), f"the card has no email {card}")

# land prices
def plot(pid, district, owner, x=0):
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price, ax, ay) VALUES ({pid}, 'Lot {pid}', '{district}', 2, 800, {x}, 0) ON CONFLICT (id) DO UPDATE SET district = '{district}', tiles = 2, price = 800, ax = {x}, ay = 0")
    psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({pid}, '{owner}@x', 800) ON CONFLICT (plot_id) DO UPDATE SET owner = '{owner}@x'")


for pid, d, x, price in [(9101, "Alpha", 0, 800), (9102, "Alpha", 0, 2400), (9103, "Open water", 290, 400)]:
    plot(pid, d, "bob", x)
    psql(f"INSERT INTO aquaterra_agency_listings (kind, ref, seller, title, price, status) VALUES ('plot', '{pid}', 'bob@x', 'Lot', {price}, 'open')")
check(J("SELECT aquaterra_land_prices()")["goods"] == [], "no deals, no average")
psql("""INSERT INTO aquaterra_farm_trades (crop, price, qty, tide, tax, buyer, seller, at) VALUES
('rose', 1, 30, 30, 3, 'bob@x', 'cat@x', now()), ('rose', 2, 10, 20, 2, 'bob@x', 'cat@x', now() - interval '29 days'),
('rose', 90, 10, 900, 90, 'bob@x', 'cat@x', now() - interval '31 days')""")
check(J("SELECT aquaterra_land_prices()")["goods"] == [{"key": "rose", "avg": 1.25, "units": 40}], "average by units, 30 days, no names")
d = {x["name"]: x for x in J("SELECT aquaterra_land_prices()")["districts"]}
check(d["Alpha"]["land"] == 2 and d["Alpha"]["landN"] == 2 and d["Alpha"]["water"] is None, f"3200 TIDE over 1600 square metres {d['Alpha']}")
check(d["Beta"]["water"] == 0.5 and d["Beta"]["land"] is None, f"water counts for the nearest district {d['Beta']}")

# a cell follows its plot
plot(1000007, "Alpha", "bob")
psql("INSERT INTO aquaterra_rainbow_cells (plot_id, email) VALUES (1000007, 'bob@x')")
psql("UPDATE aquaterra_plot_owners SET owner = 'cat@x' WHERE plot_id = 1000007")
check(psql("SELECT email FROM aquaterra_rainbow_cells") == "cat@x", "the cell has the new owner")

# tools of a house taken down
check(psql("SELECT string_agg(aquaterra_salvage_tools(x)::text, ',' ORDER BY x) FROM unnest(ARRAY[0, 1, 25, 105, 9000]) x") == "0,1,1,5,12", "1 to 12 tools")
psql("INSERT INTO aquaterra_building_materials VALUES (9101, 'wood', 30), (9101, 'bricks', 40), (9102, 'wood', 30)")
s = J("SELECT aquaterra_industry_salvage('bob@x', 9101, 'demolish', false)")
check(s == {"wood": 15, "bricks": 20, "tools": 3}, f"half the materials and tools {s}")
check(psql("SELECT units FROM aquaterra_farm_barn WHERE email = 'bob@x' AND crop = 'tools'") == "3", "tools in the storehouse")
check(J("SELECT aquaterra_industry_salvage('bob@x', 9102, 'sell', false)") == {}, "a house sold to the Reserve gives none")
print(f"OK {passed} checks")
