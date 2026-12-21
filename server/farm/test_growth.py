"""Farms that grow (growth.sql): plant all, one farm of neighbours, rare crops, harvest orders.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/farm/test_growth.py

Runs test_farm.py first (it builds the scratch database), then growth.sql twice on top of it.
"""
import os
from test_farm import bal, check, farm, lit, load, plot, player, psql
import test_farm

HERE = os.path.dirname(os.path.abspath(__file__))
for _ in range(2):
    load(os.path.join(HERE, "growth.sql"))
test_farm.passed = 0

player("dan@x", "Dan", free=2000)
for i, t in ((101, 20), (102, 20), (103, 10), (104, 10), (105, 1)):
    plot(i, "dan@x", t)
plot(106, "dan@x", 30, buildable=False, water=True)
plot(107, None, 8)
plot(108, "bob@x", 8)
# 101-102-103 in a row, 106 (lake) touches 101, 104 and 105 stand alone; 107 is free land next to 104, 108 is Bob
check(psql("""SELECT aquaterra_farm_near_sync('{"near": [[101, 102, 106], [102, 103, 108], [104, 107]]}')""") == "10", "five borders, both ways")

g = farm("dan", action="me")["growth"]
check(g["groupPct"] == 5 and g["rareMax"] == 3 and g["rareNow"] == 0 and [x["plotId"] for x in g["nextDoor"]] == [107], f"rules and land next door {g}")
o = {x["id"]: x for x in g["orders"]}
check(len(o) == 3 and all(x["have"] == 0 and x["qty"] >= 1 and x["reward"] >= 1 for x in o.values()), f"three orders {o}")
crops = {c["key"]: c for c in farm(action="market")["crops"]}
check(sum(crops[x["crop"]]["water"] for x in o.values()) == 1, "one of them for the sea farm")
check([x["id"] for x in farm("dan", action="me")["growth"]["orders"]] == list(o), "the same orders on the next visit")
check(all(crops[k]["rare"] for k in ("saffron", "truffle", "vanilla", "pearl")) and not crops["rice"]["rare"], "rare crops")
check(all(abs(c["price"] * c["yieldPerTile"] - (3 if c["rare"] else 2) * c["seedPerTile"]) < 0.011 for c in crops.values() if c["source"] == "farm" and not c["water"]), "worth 3x or 2x the seed")

# one farm: plant 101 alone, then 102 next to it: both get 5 percent, 104 gets none
f = lambda who, pid: next(x for x in farm(who, action="me")["plots"] if x["plotId"] == pid)["field"]
farm("dan", action="plant", plotId=101, crop="wheat")
check(f("dan", 101)["units"] == 80 and f("dan", 101)["bonusPct"] == 0, "alone: 4 x 20")
farm("dan", action="plant", plotId=104, crop="wheat")
farm("dan", action="plant", plotId=102, crop="tulip")
check((f("dan", 101)["units"], f("dan", 102)["units"], f("dan", 104)["units"]) == (84, 42, 40), "two fields together: +5%")
# a neighbour's field does not join
farm("bob", action="plant", plotId=108, crop="wheat")
check(f("bob", 108)["bonusPct"] == 0 and f("dan", 102)["bonusPct"] == 5, "only my own fields count")
psql("DELETE FROM aquaterra_farm_fields WHERE owner = 'bob@x'")

# plant all: the free land plots 103 and 105, not the lake
b0, r0, n0 = bal("dan@x"), bal("treasury"), int(psql("SELECT count(*) FROM aquaterra_ledger"))
r = farm("dan", action="plantall", crop="rice")
check(r["ok"] and r["plantedAll"] == 2 and r["skipped"] == 0 and r["seed"] == 3 + 1, f"plant all {r.get('plantedAll')} {r.get('seed')}")
check(bal("dan@x") == b0 - 4 and bal("treasury") == r0 + 4 and int(psql("SELECT count(*) FROM aquaterra_ledger")) == n0 + 1, "one payment")
check(psql("SELECT count(*) FROM aquaterra_farm_log WHERE email = 'dan@x' AND kind = 'plant'") == "5", "a log row for every field")
check(f("dan", 101)["units"] == 88 and f("dan", 103)["units"] == 55 and f("dan", 105)["bonusPct"] == 0, "three together: +10%")
check(farm("dan", action="plantall", crop="rice")["error"] == "no_free", "nothing left to plant")
check(farm("dan", action="plantall", crop="gold")["error"] == "crop" and farm(action="plantall", crop="rice")["error"] == "session", "guards")
r = farm("dan", action="plantall", crop="pearl")
check(r["ok"] and r["plantedAll"] == 1 and f("dan", 106)["bonusPct"] == 15 and f("dan", 101)["units"] == 92, "the lake next door joins the farm")

# the bonus stays when a neighbour is harvested first
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE owner = 'dan@x'")
check(farm("dan", action="harvest", plotId=102)["ok"] and farm("dan", action="harvest", plotId=101)["units"] == 92, "harvest order does not matter")
farm("dan", action="harvest")
check(psql("SELECT count(*) FROM aquaterra_farm_fields WHERE owner = 'dan@x'") == "0", "all in")

# money: as many fields as the free Tide pays for, the largest first; welcome Tide does not count
player("eve@x", "Eve", free=6)
for i, t in ((111, 10), (112, 10), (113, 4)):
    plot(i, "eve@x", t)
r = farm("eve", action="plantall", crop="rose")
check(r["plantedAll"] == 2 and r["skipped"] == 1 and r["seed"] == 6 and bal("eve@x") == 1000, f"until the money ends {r}")
check(farm("eve", action="plantall", crop="rose")["error"] == "insufficient", "no free Tide left")

# rare crops: three fields at a time, by either button
r = farm("dan", action="plantall", crop="saffron")
check(r["plantedAll"] == 3 and r["skipped"] == 2 and r["growth"]["rareNow"] == 3, f"rare limit in plant all {r.get('plantedAll')}")
check(farm("dan", action="plant", plotId=105, crop="vanilla")["error"] == "rare_limit" and farm("dan", action="plantall", crop="pearl")["error"] == "rare_limit", "rare limit")
check(farm("dan", action="plant", plotId=105, crop="wheat")["ok"], "common crops still grow")

# orders: all or nothing, once, only mine, paid as income with tax, outside the Reserve cap
x = min(o.values(), key=lambda v: v["id"])
psql("DELETE FROM aquaterra_farm_barn WHERE email = 'dan@x'")
check(farm("dan", action="farmorder", orderId=x["id"])["error"] == "nothing", "needs the harvest")
psql(f"INSERT INTO aquaterra_farm_barn VALUES ('dan@x', {lit(x['crop'])}, {x['qty'] + 2})")
check(farm("bob", action="farmorder", orderId=x["id"])["error"] == "not_found", "not somebody else's order")
b0, t0 = bal("dan@x"), bal("state:treasury")
r = farm("dan", action="farmorder", orderId=x["id"])
tax = bal("state:treasury") - t0
check(r["ok"] and r["orderPaid"] == x["reward"] and bal("dan@x") == b0 + x["reward"] - tax and tax == round(x["reward"] / 10), f"paid {r.get('orderPaid')} tax {tax}")
check(r["barn"][0]["units"] == 2 and r["reserveToday"] == 0 and x["id"] not in [v["id"] for v in r["growth"]["orders"]], "delivered, the Reserve cap untouched")
check(abs(x["reward"] - x["qty"] * crops[x["crop"]]["price"] * 3) <= 0.5, "three times the Reserve price")
check(farm("dan", action="farmorder", orderId=x["id"])["error"] == "not_found", "paid once")
y = max(o)
psql(f"UPDATE aquaterra_farm_jobs SET expires_at = now() WHERE id = {y}")
check(farm("dan", action="farmorder", orderId=y)["error"] == "expired" and len(farm("dan", action="me")["growth"]["orders"]) == 1, "late")
check(farm("cat", action="me")["growth"]["orders"][0]["qty"] >= 1, "a small farm gets small orders")
player("fay@x", "Fay")
check(farm("fay", action="me")["growth"]["orders"] == [], "no land, no orders")
plot(120, "fay@x", 5000)
farm("fay", action="me")
check(int(psql("SELECT max(reward) FROM aquaterra_farm_jobs WHERE email = 'fay@x'")) <= 650, "a very large estate gets no larger orders")
check(int(psql("SELECT sum(balance) FROM aquaterra_wallets")) == int(psql("SELECT value FROM aquaterra_economy_params WHERE key = 'genesis_supply'")), "no Tide created or lost")
print(f"growth: {test_farm.passed} checks passed")
