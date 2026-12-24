"""Seaweed: the crop, feeding fields with it, Workshop recipes (seaweed.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/farm/test_seaweed.py

Runs test_growth.py first (it builds the scratch database).
"""
import json, os
import test_growth
from test_farm import S, bal, check, farm, load, plot, player, psql
import test_farm

HERE = os.path.dirname(os.path.abspath(__file__))
for _ in range(2):
    load(os.path.join(HERE, "seaweed.sql"))
test_farm.passed = 0

player("zoe@x", "Zoe", free=2000)
plot(201, "zoe@x", 20)
plot(202, "zoe@x", 20)
plot(203, "zoe@x", 40, buildable=False, water=True)
psql("""INSERT INTO aquaterra_farm_near (plot_id, near) VALUES (201, 202), (202, 201)""")
f = lambda pid: next(x for x in farm("zoe", action="me")["plots"] if x["plotId"] == pid)["field"]
barn = lambda k: next((b["units"] for b in farm("zoe", action="me")["barn"] if b["crop"] == k), 0)

c = {x["key"]: x for x in farm(action="market")["crops"]}
check(c["kelp"]["water"] and c["kelp"]["hours"] == 8 and c["kelp"]["hours"] == min(x["hours"] for x in c.values() if x["water"] and x["source"] == "farm"), "the quickest crop of the sea")
check(1.8 <= c["kelp"]["price"] * c["kelp"]["yieldPerTile"] / c["kelp"]["seedPerTile"] <= 2.2, "worth about twice the seed")
check(farm("zoe", action="plant", plotId=201, crop="kelp")["error"] == "place", "not on land")
r = farm("zoe", action="plant", plotId=203, crop="kelp")
check(r["ok"] and r["seed"] == 4 and f(203)["units"] == 80 and f(203)["feed"] is None, f"80 seaweed, and the sea is not fed {r.get('seed')}")

farm("zoe", action="plant", plotId=201, crop="rose")          # 1 a tile, 0.80
q = f(201)["feed"]
check(q == {"kelp": 20, "extra": 4}, f"4 roses more for seaweed worth half of them {q}")
check(farm("zoe", action="feed", plotId=201)["error"] == "nothing", "no seaweed yet")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE plot_id = 203")
check(farm("zoe", action="harvest", plotId=203)["units"] == 80, "harvested")
r = farm("zoe", action="feed", plotId=201)
check(r["ok"] and r["fed"] == 1 and r["kelpUsed"] == 20 and r["extra"] == 4 and barn("kelp") == 60, f"fed {r.get('kelpUsed')}")
check(f(201)["units"] == 24 and f(201)["fedPct"] == 20 and f(201)["feed"] is None and farm("zoe", action="feed", plotId=201)["error"] == "not_found", "once a crop")
farm("zoe", action="plant", plotId=202, crop="wheat")
check(f(201)["units"] == 25 and f(201)["bonusPct"] == 5, "a neighbour adds to the feeding")
r = farm("zoe", action="feed")
check(r["fed"] == 1 and f(202)["units"] == 100, f"feed all takes the rest {f(202)}")
check(farm(action="feed")["error"] == "session" and farm("zoe", action="feed", plotId=101)["error"] == "not_found", "guards")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE owner = 'zoe@x'")
check(farm("zoe", action="harvest")["units"] == 125, "all of it reaches the barn")
check(farm("zoe", action="reserve", crop="kelp", units=10)["ok"], "the Reserve buys seaweed")
print(f"seaweed: {test_farm.passed} checks passed")
