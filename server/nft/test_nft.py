"""End-to-end test of NFT Homes (Crypto.com collection) on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/nft/test_nft.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_nft_test"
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
load(os.path.join(GOV, "base-tables.sql"))
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load(os.path.join(GOV, f))
load(R("travel", "travel.sql"))
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load(R("arcade", f))
load(R("treasury", "treasury.sql"))
load(R("build", "build.sql"))
for _ in range(2):
    load(os.path.join(HERE, "nft.sql"))

S = {}
COLL = "f956c00b0ced8d061771050bb407476c"


def player(email, name, role="citizen"):
    psql(f"INSERT INTO aquaterra_players (email, display_name, role) VALUES ({lit(email)}, {lit(name)}, {lit(role)})")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account) VALUES ({lit(email)}) ON CONFLICT DO NOTHING")
    S[email.split('@')[0]] = tok


def bal(acct):
    return int(psql(f"SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = {lit(acct)}), 0)"))


def call(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_cdc({lit(json.dumps(req))}::jsonb)")


def internal(**kw):
    return J(f"SELECT aquaterra_cdc_internal({lit(json.dumps(kw))}::jsonb)")


def plot(pid, owner=None, buildable=True):
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({pid}, '{pid} Main St', 'Alpha', 10, 1000)")
    psql(f"INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES ({pid}, {str(buildable).lower()}, false, false, 'cottage')")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at, income_from) VALUES ({pid}, '{owner}', 1000, now(), now())")


h = lambda s: hashlib.md5(s.encode()).hexdigest()

# kinds from names
G = lambda n: psql(f"SELECT aquaterra_cdc_guess({lit(n)})")
for name, kind in [("Into the Metaverse: Shade House", "home"), ("Into the Metaverse: Train Station", "business"),
                   ("Into the Metaverse: Steam Train", "vehicle"), ("Into the Metaverse: Sailing Ship", "boat"),
                   ("Into the Metaverse: Living Room", "decor"), ("Into the Metaverse: Garden House", "home"),
                   ("Into the Metaverse: Modern House with Yacht", "home"), ("Into the Metaverse: Cathedral", "landmark"),
                   ("Credit Card", "keepsake"), ("Into the Metaverse: Hotel", "business"), ("Cozy Cottage Charm", "home"),
                   ("Into the Metaverse: Farm House", "home"), ("Into the Metaverse: Farm", "business"), ("Helicopter", "vehicle"),
                   ("Into the Metaverse: The Lighthouse", "landmark"), ("Into the Metaverse: Dragon", "keepsake"),
                   ("Into the Metaverse: Sculpture", "decor"), ("Into the Metaverse: Home Office", "decor"),
                   ("Fire Station", "business"), ("Fire Track", "vehicle"), ("Celebrity Mansion", "home"),
                   ("Into the Metaverse: Court House", "business"), ("Into the Metaverse: Tiny Bali Villa", "home")]:
    check(G(name) == kind, f"{name} is {kind}, got {G(name)}")

# the catalog arrives from the sync
assets = [
    {"id": h("shade"), "name": "Into the Metaverse: Shade House", "copies": 10, "cover": {"url": "https://media.nft.crypto.com/a/original.png"},
     "main": {"url": "https://media.nft.crypto.com/a/original_processed.mp4"}, "description": "Glass walls"},
    {"id": h("hotel"), "name": "3 Star Hotel", "copies": 1, "cover": {"url": "https://media.nft.crypto.com/b/original.png"}, "main": {"url": "https://media.nft.crypto.com/b/original.png"}},
    {"id": h("car"), "name": "Into the Metaverse: Sportcar", "copies": 10, "cover": {"url": "x"}, "main": {"url": "x"}},
    {"id": h("sofa"), "name": "Into the Metaverse: Sofa", "copies": 10, "cover": {"url": "x"}, "main": {"url": "x"}},
    {"id": "bad id", "name": "Nope", "copies": 1},
]
r = internal(step="assets", collection=COLL, data={"public": {"assets": assets}})
check(r["ok"] and r["assets"] == 4, "4 assets loaded, a bad id skipped")
plan = internal(step="plan")
check(len(plan["collections"][0]["assets"]) == 4, "plan lists the assets")
eds = lambda a, owners: {"editions": [{"id": h(f"{a}{i}"), "index": i + 1, "owner": {"username": o}} for i, o in enumerate(owners)]}
r = internal(step="editions", assets=[h("shade"), h("hotel"), h("car"), h("sofa")], data={"public": {
    "a0": eds("shade", ["Ann_CDC", "bobby", "ann_cdc"] + ["other"] * 7),
    "a1": eds("hotel", ["ann_cdc"]), "a2": eds("car", ["ann_cdc"]), "a3": eds("sofa", ["ann_cdc", "ann_cdc"])}})
check(r["editions"] == 14, "14 copies loaded")
check(internal(step="done", collection=COLL)["ok"], "sync done")

player("ann@x", "Ann")
player("bob@x", "Bob")
player("ceo@x", "Founder", role="founder")
for p in (100, 101, 102):
    plot(p, "ann@x")
plot(103, "ann@x", buildable=False)
plot(200, "bob@x")

v = call(action="nft")
check(v["ok"] and v["me"] is None and len(v["assets"]) == 4 and v["collections"][0]["copies"] == 31, "public catalog")
shade = next(a for a in v["assets"] if a["name"].endswith("Shade House"))
check(shade["kind"] == "home" and shade["rate"] == 4 and shade["video"].endswith(".mp4"), "shade house is a home, 4 a day, video kept")
hotel = next(a for a in v["assets"] if a["name"] == "3 Star Hotel")
check(hotel["kind"] == "business" and hotel["rate"] == 16 and hotel["video"] is None, "one-of-a-kind hotel earns double")
check(call(action="nftlink", username="ann_cdc")["error"] == "session", "link needs a session")

# linking by the code in the bio
check(call("ann", action="nftlink", username="bad name!")["error"] == "username", "bad username")
check(call("ann", action="nftverify")["error"] == "no_code", "verify needs a code")
v = call("ann", action="nftlink", username="Ann_CDC")
code = v["me"]["code"]["code"]
check(v["ok"] and code.startswith("AQUA-") and v["me"]["code"]["username"] == "ann_cdc", "code given")
v = call("ann", action="nftverify")
check(v["ok"] and v["check"]["step"] == "bio" and v["check"]["body"]["variables"]["u"] == "ann_cdc", "verify asks n8n to read the profile")
bio = lambda b, u="ann_cdc": {"public": {"user": {"username": u, "bio": b}}}
check(internal(step="bio", session=S["ann"], data=bio("hello"))["error"] == "no_match", "no code in bio")
check(internal(step="bio", session=S["ann"], data=bio(code, "someone"))["error"] == "no_profile", "other profile")
check(internal(step="bio", session=S["ann"], data=None)["error"] == "cdc_down", "Crypto.com down")
v = internal(step="bio", session=S["ann"], data=bio(f"My bio {code.lower()} thanks"))
check(v["ok"] and v["linked"] == "ann_cdc" and v["claimed"] == 6 and len(v["me"]["owned"]) == 6, "linked, 6 copies claimed")
check(v["me"]["code"] is None and v["me"]["username"] == "ann_cdc", "code used up")
# someone else cannot take the same profile
check(call("bob", action="nftlink", username="ann_cdc")["error"] == "taken", "profile taken")

owned = {(o["name"], o["index"]): o for o in v["me"]["owned"]}
s1 = owned[("Into the Metaverse: Shade House", 1)]["edition"]
s3 = owned[("Into the Metaverse: Shade House", 3)]["edition"]
ht = owned[("3 Star Hotel", 1)]["edition"]
car = owned[("Into the Metaverse: Sportcar", 1)]["edition"]
sofa = owned[("Into the Metaverse: Sofa", 1)]["edition"]

# placing
check(call("ann", action="nftplace", edition=s1, plotId=200)["error"] == "not_owner", "not on Bob's plot")
check(call("ann", action="nftplace", edition=s1, plotId=103)["error"] == "site", "not on a plot without a site")
check(call("ann", action="nftplace", edition=car, plotId=100)["error"] == "kind", "a car is not placed, it parks")
check(call("bob", action="nftplace", edition=s1, plotId=200)["error"] == "not_found", "not Bob's copy")
v = call("ann", action="nftplace", edition=s1, plotId=100)
check(v["ok"] and any(o["edition"] == s1 and o["plotId"] == 100 for o in v["me"]["owned"]), "house stands on plot 100")
check(len(v["map"]) == 1 and v["map"][0]["plotId"] == 100 and v["map"][0]["owner"] == "Ann", "house on the public map")
check(call("ann", action="nftplace", edition=s3, plotId=100)["error"] == "full", "one building a plot")
check(call("ann", action="nftplace", edition=s1, plotId=100)["error"] == "placed", "already there")
psql("INSERT INTO aquaterra_buildings (plot_id, kind, level) VALUES (101, 'cottage', 1)")
check(call("ann", action="nftplace", edition=s3, plotId=101)["error"] == "built", "not where a building stands")
check(call("ann", action="nftplace", edition=ht, plotId=102)["ok"], "hotel on 102")
check(call("ann", action="nftplace", edition=sofa, plotId=101)["ok"], "decor may stand next to a building")
check(len(call(action="nftmap")["map"]) == 2, "map shows buildings only")

# income
check(call("ann", action="nftcollect")["error"] == "nothing", "nothing yet")
psql("UPDATE aquaterra_cdc_claims SET income_from = now() - interval '2 days' WHERE plot_id = 100")
psql("UPDATE aquaterra_cdc_claims SET income_from = now() - interval '30 days' WHERE plot_id = 102")
v = call("ann", action="nft")
check(v["me"]["pending"] == 8 + 16 * 7, f"2 days of a home + 7 capped days of a unique hotel, got {v['me']['pending']}")
a0, t0 = bal("ann@x"), bal("treasury")
v = call("ann", action="nftcollect")
check(v["ok"] and v["collected"] == 120, "collected 120")
got = bal("ann@x") - a0
check(got == 108, f"income tax 10% taken by the ledger trigger, got {got}")
check(t0 - bal("treasury") == 120, "paid from the Reserve")

# moving and removing
check(call("ann", action="nftremove", edition=s1)["ok"], "house back to the storeroom")
check(call("ann", action="nftremove", edition=s1)["error"] == "nothing", "nothing to remove")
check(call("ann", action="nftplace", edition=s1, plotId=100)["ok"], "and back again")
# a building goes up on the plot: the NFT house goes to the storeroom
psql("INSERT INTO aquaterra_buildings (plot_id, kind, level) VALUES (100, 'tower', 1)")
v = call("ann", action="nft")
check(next(o for o in v["me"]["owned"] if o["edition"] == s1)["plotId"] is None, "house moved off the built plot")
# the plot is sold: things on it go back
psql("UPDATE aquaterra_plot_owners SET owner = 'bob@x' WHERE plot_id = 101")
v = call("ann", action="nft")
check(next(o for o in v["me"]["owned"] if o["edition"] == sofa)["plotId"] is None, "sofa back after the plot was sold")

# a copy changes hands on Crypto.com: Bob links and the next refresh gives it to him
v = call("bob", action="nftlink", username="bobby")
internal(step="bio", session=S["bob"], data=bio(v["me"]["code"]["code"], "bobby"))
v = call("bob", action="nft")
check(len(v["me"]["owned"]) == 1, "Bob claimed his copy")
v = call("ann", action="nftrefresh")
check(v["check"]["step"] == "copies" and f'edition(id: "{ht}")' in v["check"]["body"]["query"], "refresh asks for my copies")
v = internal(step="copies", session=S["ann"], data={"public": {"e0": {"id": ht, "index": 1, "owner": {"username": "bobby"}}}})
check(v["ok"] and all(o["edition"] != ht for o in v["me"]["owned"]), "Ann lost the hotel she sold")
v = call("bob", action="nftrefresh")
v = internal(step="copies", session=S["bob"], data={"public": {}})
check(any(o["edition"] == ht for o in v["me"]["owned"]), "Bob has the hotel")
check(len(call(action="nftmap")["map"]) == 0, "the sold hotel left Ann's plot")

# the Founder changes a kind
check(call("ann", action="nftkind", asset=h("sofa"), kind="home")["error"] == "forbidden", "only the Founder")
v = call("ceo", action="nftkind", asset=h("sofa"), kind="landmark")
check(v["ok"] and next(a for a in v["assets"] if a["id"] == h("sofa"))["kind"] == "landmark", "sofa is now a landmark")
v = call("ceo", action="nftkind", asset=h("sofa"), kind="decor")
check(next(a for a in v["assets"] if a["id"] == h("sofa"))["guess"] == "decor", "back to the guess")
psql("UPDATE aquaterra_cdc_assets SET name = 'Into the Metaverse: Sofa' WHERE id = " + lit(h("sofa")))
check(psql(f"SELECT kind_set IS NULL FROM aquaterra_cdc_assets WHERE id = {lit(h('sofa'))}") == "t", "kind_set cleared when equal to the guess")

# rate limit
psql("INSERT INTO aquaterra_cdc_log (email, kind) SELECT 'bob@x', 'check' FROM generate_series(1, 20)")
check(call("bob", action="nftrefresh")["error"] == "too_many", "checks per hour")

# unlink lets the copies go
v = call("ann", action="nftunlink")
check(v["ok"] and v["me"]["username"] is None and v["me"]["owned"] == [], "unlinked")

print(f"{passed} checks passed")
