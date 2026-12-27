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
check(do("eda", "dishkeep", id=v["cooked"])["table"][0] == {"id": v["cooked"], "dish": "nutbread", "from": None, "used": None, "canFeed": False, "mastery": 0}, "on my own table")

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
check(total() == start, "no Tide made or lost")

# --- what a dish is good for (2026-12-26)
bal = lambda e: int(psql(f"SELECT balance FROM aquaterra_wallets WHERE account = '{e}'"))
prices = {r["key"]: (r["pct"], r["hours"], r["tide"]) for r in v["recipes"]}
check(prices["foresttea"] == (10, 2, 4) and prices["berrycake"] == (20, 4, 11), f"from 10%, 2 h, 4 TIDE to 20%, 4 h, 11 TIDE {prices}")
psql("UPDATE aquaterra_wallets SET income_day = NULL") if psql("SELECT count(*) FROM information_schema.columns WHERE table_name = 'aquaterra_wallets' AND column_name = 'income_day'") == "1" else None
b0 = bal("eda@x")
v = do("eda", "cook", item="berrycake")
dish = v["cooked"]
v = do("eda", "dishsell", id=dish)
check(v["ok"] and v["paid"] == 11 and bal("eda@x") == b0 + 11, f"sold for 11 TIDE {v}")
check(do("eda", "dishsell", id=dish)["error"] == "not_found" and do("eda", "dishfeed", id=dish, works="fields")["error"] == "not_found", "a sold dish is gone")
check(all(d["id"] != dish for d in v["ready"] + v["table"]), "not on a table either")

psql("DELETE FROM aquaterra_farm_fields")
v = do("eda", "cook", item="berrycake")
dish = v["cooked"]
check(do("eda", "dishfeed", id=dish, works="fields")["error"] == "nobody", "no field, nobody to feed")
check(do("eda", "dishfeed", id=dish, works="companies")["error"] == "nobody", "no company either")
check(do("gus", "dishfeed", id=dish, works="fields")["error"] == "not_found", "not the dish of another cook")
for i in range(4):
    psql(f"INSERT INTO aquaterra_plots (id, address, district, ax, ay, tiles, price) VALUES ({7000 + i}, 'Field {i}', 'Nowhere', {i}, 900, 64, 10)")
    psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({7000 + i}, 'eda@x', 10)")
    psql(f"INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, ready_at) VALUES ({7000 + i}, 'eda@x', 'wheat', {100 + 100 * i}, 1, now() + interval '1 day')")
units = lambda: [int(x) for x in psql("SELECT units FROM aquaterra_farm_fields ORDER BY plot_id").split()]
m = do("eda")["mastery"]
check(m == 1, f"more than ten dishes cooked: one point of mastery, got {m}")
v = do("eda", "dishfeed", id=dish, works="fields")
check(v["ok"] and v["fed"] == 3 and units() == [100, 242, 363, 484], f"20% and one point on the three best fields {units()}")
check(v["table"][0]["used"] == "field" and v["fields"] == 1, f"one field left to feed {v['fields']}")
v = do("eda", "cook", item="foresttea")
check(do("eda", "dishfeed", id=v["cooked"], works="fields")["fed"] == 1 and units() == [111, 242, 363, 484], "a field is fed once per sowing")

# companies
psql("INSERT INTO aquaterra_works (plot_id, owner, kind, factor, since) SELECT 7000 + g, 'eda@x', (SELECT key FROM aquaterra_works_types WHERE in1 IS NULL ORDER BY key LIMIT 1), 1, now() - interval '1 hour' FROM generate_series(0, 1) g")
psql("UPDATE aquaterra_works SET since = now() - interval '60 hours' WHERE plot_id = 7001")
v = do("eda", "cook", item="berrycake")
v = do("eda", "dishfeed", id=v["cooked"], works="companies")
check(v["ok"] and v["fed"] == 1, f"a company that already waits for its owner is not fed {v.get('error')}")
h = float(psql("SELECT extract(epoch FROM now() - since) / 3600 FROM aquaterra_works WHERE plot_id = 7000"))
check(abs(h - 1 - 4 * 1.01) < 0.02, f"four hours of work at once {h}")

# a plate: the cook is paid, the neighbour feeds workers
psql("UPDATE aquaterra_dishes SET served_at = served_at - interval '1 day'")
v = do("eda", "cook", item="berrycake")
b0 = bal("eda@x")
v = do("eda", "dishgive", id=v["cooked"], plotId=4001)
check(v["ok"] and v["paid"] == 11 and bal("eda@x") == b0 + 11, "the cook gets 11 TIDE")
gid = v["given"]
psql("INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, ready_at) VALUES (4001, 'gus@x', 'wheat', 1000, 1, now() + interval '1 day')")
t = [d for d in do("gus")["table"] if d["id"] == gid][0]
check(t["canFeed"] is True and t["mastery"] == 2, f"Gus may feed his workers {t}")
v = do("gus", "dishfeed", id=gid, works="fields")
check(v["ok"] and int(psql("SELECT units FROM aquaterra_farm_fields WHERE plot_id = 4001")) == 1220, "with the mastery of the cook")
check(do("gus", "dishfeed", id=gid, works="fields")["error"] == "not_found", "a plate is eaten once")

# dinner at home and the storm (storm/defender.sql)
psql("ALTER TABLE aquaterra_districts ADD COLUMN IF NOT EXISTS cx int, ADD COLUMN IF NOT EXISTS cy int")
load(os.path.join(ROOT, "server", "storm", "storm.sql"))
for _ in range(2):
    load(os.path.join(ROOT, "server", "storm", "defender.sql"))
cooked = lambda who: int(psql(f"INSERT INTO aquaterra_dishes (cook, dish) VALUES ('{who}@x', 'foresttea') RETURNING id"))
pts = lambda who: do(who, "storm")["me"]["points"]
psql("DELETE FROM aquaterra_dishes WHERE cook IN ('eda@x', 'gus@x')")
b0 = bal("eda@x")
v = do("eda", "dishkeep", id=cooked("eda"))
check(v["ok"] and v["dinner"] == {"done": True, "points": 20} and v["stormPoints"] == 0, f"dinner first {v.get('error')}")
v = do("eda", "stormshift")
check(v["added"] == 60 and v["me"]["points"] == 60 and v["storm"]["points"] == 60 and v["me"]["given"] == 0 and v["me"]["dined"] is True and v["rules"]["dinnerPoints"] == 20, f"the shift brings 60 {v}")
check(do("eda", "dishkeep", id=cooked("eda"))["stormPoints"] == 0 and pts("eda") == 60, "once a day")
check(do("gus", "stormshift")["added"] == 40, "no dinner, 40 points")
v = do("gus", "dishkeep", id=cooked("gus"))
check(v["stormPoints"] == 20 and pts("gus") == 60 and do("gus", "storm")["storm"]["points"] == 120, "dinner after the shift counts too")
sold = cooked("hal"); do("hal", "dishsell", id=sold)
check(do("hal", "stormshift")["added"] == 40, "a sold dish is no dinner")
check(do("eda", "storm")["me"]["defended"] == 0, "60 points are not enough")
psql("UPDATE aquaterra_storm_gifts SET day = day - 1 WHERE email = 'eda@x'")
check(do("eda", "stormshift")["added"] == 60, "the next day")
v = do("eda", "storm")["me"]
check(v["points"] == 120 and v["defended"] == 1 and v["safe"] is True, f"two shifts with dinner protect {v}")
check(bal("eda@x") == b0, "no TIDE for a dinner")
psql("UPDATE aquaterra_storms SET target = 220, ends_at = now() - interval '1 second'")
psql("UPDATE aquaterra_storm_params SET value = value - 3 * 86400 WHERE key = 'first_start'")
do("eda", "storm")
check(psql("SELECT tide FROM aquaterra_storm_rewards WHERE email = 'eda@x'") == str(80 + 300), "paid for the 80 points of the shifts and the first place, not for the dinner")

print(f"forage: {test_decor.passed} checks passed")
