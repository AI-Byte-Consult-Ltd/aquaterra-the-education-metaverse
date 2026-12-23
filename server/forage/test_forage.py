"""Gathering in the forest and cooking at home (forage.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/forage/test_forage.py

Runs server/packs/test_packs.py first (it builds the scratch database).
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "packs"))
import test_packs
from collections import Counter
from test_packs import call, check, fn, load, player, plot, psql, test_decor, total

psql("ALTER TABLE aquaterra_plots ADD COLUMN IF NOT EXISTS ax int, ADD COLUMN IF NOT EXISTS ay int, ADD COLUMN IF NOT EXISTS isle int DEFAULT 0")
load(os.path.join(ROOT, "server", "agency", "resale.sql"))
for _ in range(2):
    load(os.path.join(HERE, "forage.sql"))
test_decor.passed = 0
for n in ("eda", "gus", "hal"):
    player(n + "@x", n.title())
for i in range(3):
    plot(4000 + i, "Theta" if i < 2 else "Iota", ("eda", "gus", "hal")[i] + "@x")
psql("UPDATE aquaterra_plots SET isle = 0, ax = (id - 4000) * 10, ay = 0 WHERE id BETWEEN 4000 AND 4002")
start = total()
do = lambda who, a="forage", **k: call(who, action=a, **k)
barn = lambda crop, u, who="eda": psql(f"INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('{who}@x', '{crop}', {u}) ON CONFLICT (email, crop) DO UPDATE SET units = {u}")

check(fn("aquaterra_farm", None, action="forage")["error"] == "session", "signed in only")
v = do("eda")
check(Counter(f["kind"] for f in v["finds"]) == {"mushroom": 2, "berries": 2, "nuts": 2} and not any(f["taken"] for f in v["finds"]), f"six finds {v['finds']}")
check(v["finds"] == do("eda")["finds"], "the same all day")
check(len(v["recipes"]) == 12 and v["bag"] == {"mushroom": 0, "berries": 0, "nuts": 0}, "an empty bag and twelve recipes")
for f in v["finds"]:
    check(do("eda", "gather", id=f["slot"])["got"] == f["kind"], "gathered")
check(do("eda", "gather", id=0)["error"] == "taken", "once a day")
check(do("eda", "gather", id=6)["error"] == "not_found", "only six")
v = do("eda")
check(v["bag"] == {"mushroom": 2, "berries": 2, "nuts": 2} and all(f["taken"] for f in v["finds"]), "in the bag")

# cooking
check(do("eda", "cook", item="forestsoup")["error"] == "nothing", "no vegetables")
barn("potato", 3); barn("carrot", 1)
check(do("eda", "cook", item="forestsoup")["error"] == "nothing", "one carrot short")
v = do("eda")
check(v["bag"]["mushroom"] == 2 and v["barn"] == {"potato": 3, "carrot": 1}, f"nothing is lost when a dish fails {v['barn']}")
barn("carrot", 2)
v = do("eda", "cook", item="forestsoup")
check(v["ok"] and v["bag"]["mushroom"] == 0 and v["barn"] == {} and v["ready"] == [{"id": v["cooked"], "dish": "forestsoup"}], "soup")
check([r["key"] for r in v["recipes"] if r["done"]] == ["forestsoup"], "in the cookbook")
check(do("eda", "cook", item="gold")["error"] == "not_found", "unknown dish")

# a plate for a neighbour
soup = v["cooked"]
check([(n["plotId"], n["name"].split()[0]) for n in v["neighbours"]] == [(4001, "Gus")], f"neighbours of my district {v['neighbours']}")
check("@x" not in str(v), "no addresses of players")
check(do("gus", "dishgive", id=soup, plotId=4000)["error"] == "not_found", "not my dish")
check(do("eda", "dishgive", id=soup, plotId=4002)["error"] == "neighbour", "another district")
check(do("eda", "dishgive", id=soup, plotId=4000)["error"] == "neighbour", "not to myself")
check(do("eda", "dishgive", id=soup, plotId=4001)["ok"], "given")
check(do("eda", "dishgive", id=soup, plotId=4001)["error"] == "not_found", "once")
t = do("gus")["table"]
check(t[0]["dish"] == "forestsoup" and t[0]["from"].startswith("Eda"), f"on the table of the neighbour {t}")
check(psql("SELECT count(*) FROM aquaterra_notices WHERE email = 'gus@x' AND kind = 'dish'") == "1", "the neighbour hears about it")
barn("wheat", 50)
v = do("eda", "cook", item="nutbread")
check(v["neighbours"] == [] and do("eda", "dishgive", id=v["cooked"], plotId=4001)["error"] == "neighbour", "one plate a day")
check(do("eda", "dishkeep", id=v["cooked"])["table"][0] == {"id": v["cooked"], "dish": "nutbread", "from": None}, "on my own table")

# the whole book
psql("UPDATE aquaterra_forage_bag SET units = 99 WHERE email = 'eda@x'")
for c in ("tea", "tomato", "potato", "carrot", "apple", "rice", "grape", "orange", "pumpkin", "strawberry"):
    barn(c, 50)
got = [do("eda", "cook", item=r["key"]) for r in v["recipes"]]
check(all(g["ok"] for g in got) and [g["garden"] for g in got].count(True) == 1 + 0, f"the garden comes with the twelfth {[g['garden'] for g in got]}")
check(psql("SELECT count(*) FROM aquaterra_decor_owned WHERE email = 'eda@x' AND item = 'kitchengarden'") == "1", "one garden")
check(do("eda", "cook", item="nutbread")["garden"] and psql("SELECT count(*) FROM aquaterra_decor_owned WHERE item = 'kitchengarden'") == "1", "only one in a life")
g = psql("SELECT id FROM aquaterra_decor_owned WHERE item = 'kitchengarden'")
check(fn("aquaterra_agency", "eda", action="list_add", kind="decor", ref=g, price=10)["error"] == "not_owner", "not for sale")
check(not any(i["key"] == "kitchengarden" for i in call("eda", action="decor")["items"]), "not in the shop")
check(call("eda", action="decorbuy", item="kitchengarden")["ok"] is False, "cannot be bought")

# the next day
psql("UPDATE aquaterra_forage_taken SET day = day - 1")
check(not any(f["taken"] for f in do("eda")["finds"]), "new finds every day")
check(total() == start, "no Tide moved")
print(f"forage: {test_decor.passed} checks passed")
