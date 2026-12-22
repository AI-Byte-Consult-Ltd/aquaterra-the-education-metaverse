"""New Year Land (landdrive.sql): fixed rewards for new plots, paid once, prize items never sold.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/landdrive/test_landdrive.py

Runs server/decor/test_decor.py first (it builds the scratch database).
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "decor"))
import test_decor
from test_decor import J, R, S, bal, call, check, lit, load, player, plot, psql
import json

load(R("garage", "garage.sql"))
load(R("farm", "growth.sql"))
src = open(R("rewards", "rewards.sql")).read()
at = src.index("CREATE OR REPLACE FUNCTION aquaterra_reward_pay")
psql(src[at:src.index("END $fn$;", at) + 9])
load(R("winter", "winter.sql"))
for _ in range(2):
    load(os.path.join(HERE, "landdrive.sql"))
test_decor.passed = 0
total = lambda: int(psql("SELECT sum(balance) FROM aquaterra_wallets"))

player("fay@x", "Fay", free=60000)
player("gus@x", "Gus", free=60000)
player("own@x", "Own", free=60000)
for i in range(40):
    plot(1000 + i, "Delta", price=500)
plot(1100, "Delta", price=499)
plot(1101, "Delta", price=1000)
plot(1102, "Delta", price=1001)
plot(1103, "Delta", price=300)
# 1103 touches 1000
psql("""SELECT aquaterra_farm_near_sync('{"near": [[1000, 1103]]}')""")


def buy(who, pid):
    r = J(f"SELECT aquaterra_economy({lit(json.dumps({'action': 'buy', 'plotId': str(pid), 'session': S[who]}))}::jsonb)")
    check(r["ok"], f"{who} buys {pid} {r}")


# travel has its own tests: here everyone may buy everywhere
psql("CREATE OR REPLACE FUNCTION aquaterra_travel_may_buy(who text, plot_district text) RETURNS boolean LANGUAGE sql AS 'SELECT true'")
start = total()
buy("fay", 1000)  # before the launch
v = call(action="landdrive")
check(v["on"] is False and v["me"] is None and [s["need"] for s in v["steps"]] == [2, 5, 10, 20], f"off until the launch {v}")
psql("UPDATE aquaterra_landdrive SET enabled = true, starts_at = now()")
psql("INSERT INTO aquaterra_landdrive_out VALUES ('own@x')")
v = call("fay", action="landdrive")
check(v["on"] and v["me"]["count"] == 0 and v["me"]["paid"] == [], "earlier purchases do not count")

b = bal("fay@x")
buy("fay", 1001)
buy("fay", 1100)
check(call("fay", action="landdrive")["me"]["count"] == 1, "a plot under 500 does not count")
price = 500 + 499
spent = b - bal("fay@x")
buy("fay", 1002)
duty = (spent - price) / price
v = call("fay", action="landdrive")["me"]
check(v["count"] == 2 and v["paid"] == [2] and v["paidNow"] == [], f"paid by the purchase itself {v}")
check(psql("SELECT amount FROM aquaterra_ledger WHERE kind = 'landdrive' AND to_account = 'fay@x'") == "100", "100 Tide")
own = lambda who: [x["item"] for x in call(who, action="decor")["me"]["owned"]]
check(own("fay") == ["snowman"], "a snowman")
b = bal("fay@x")
call("fay", action="landdrive"); call("fay", action="landdrive")
check(bal("fay@x") == b, "only once")

shop = call("fay", action="decor")
check(len(shop["items"]) == 12, "prize decor is not in the shop")
for a in ({"action": "decorbuy", "item": "icerink"}, {"action": "designadd", "item": "newyeartree", "name": "My tree", "color": "sky", "price": 1500}, {"action": "vehiclebuy", "item": "sleigh"}):
    check(call("fay", **a)["error"] == "not_found", f"not for sale {a}")
check([x["key"] for x in call("gus", action="garage")["vehicles"]] == ["scooter", "car", "truck", "yacht", "jet"], "others do not see the sleigh")
p = call("fay", action="decorplace", id=shop["me"]["owned"][0]["id"], plotId=1001)
check(p["ok"] and next(x for x in p["me"]["plots"] if x["id"] == 1001)["bonus"] == 8, "the snowman stands on a plot, 8 percent")

for i in (1003, 1004, 1005):
    buy("fay", i)
g = call("fay", action="garage")
check(g["me"]["garage"] == ["sleigh"] and next(x for x in g["vehicles"] if x["key"] == "sleigh")["speed"] == 100, "5: the sleigh")
check(call("fay", action="raceenter", item="sleigh")["ok"], "and it races")
for i in range(1006, 1011):
    buy("fay", i)
v = call("fay", action="landdrive")["me"]
check(v["count"] == 10 and v["paid"] == [2, 5, 10] and sorted(own("fay")) == ["icerink", "snowman"], f"10: the ice rink {v}")
check(psql("SELECT qty FROM aquaterra_sea_items WHERE email = 'fay@x' AND find = 'starmap'") == "1", "and the star map")
check(call("fay", action="landdriveplot", plotId=1101)["error"] == "no_prize", "no prize plot yet")
for i in range(1011, 1021):
    buy("fay", i)
v = call("fay", action="landdrive")["me"]
check(v["count"] == 20 and v["paid"] == [2, 5, 10, 20] and v["choosePlot"] and "newyeartree" in own("fay"), f"20: the tree {v['paid']}")
check(v["prizePlots"][0]["id"] == 1103 and v["prizePlots"][0]["near"] and v["prizePlots"][1]["id"] == 1101
      and all(x["price"] <= 1000 for x in v["prizePlots"]), f"next door first, then the dearest {v['prizePlots'][:2]}")
check(call("fay", action="landdriveplot", plotId=1102)["error"] == "plot", "too dear")
check(call("fay", action="landdriveplot", plotId=1000)["error"] == "taken", "taken")
b = bal("fay@x")
r = call("fay", action="landdriveplot", plotId=1101)
check(r["ok"] and r["gotPlot"] == 1101 and not r["me"]["choosePlot"] and r["me"]["count"] == 20 and bal("fay@x") == b, f"the prize plot is free and does not count {r['me']}")
check(psql("SELECT owner FROM aquaterra_plot_owners WHERE plot_id = 1101") == "fay@x", "it is mine")
check(call("fay", action="landdriveplot", plotId=1103)["error"] == "no_prize", "one prize plot")
check(psql("SELECT sum(amount) FROM aquaterra_ledger WHERE kind = 'landdrive' AND to_account = 'fay@x'") == "1500", "1,500 Tide in all")
check(call(action="landdriveplot", plotId=1103)["error"] == "session", "a guest gets nothing")

for i in (1021, 1022):
    buy("own", i)
v = call("own", action="landdrive")["me"]
check(v["out"] and v["paid"] == [] and v["count"] == 2, "team accounts get nothing")

# an empty Reserve: the purchase goes through, the reward waits. The price itself fills the Reserve again.
buy("gus", 1023)
psql("CREATE FUNCTION test_empty() RETURNS trigger LANGUAGE plpgsql AS $t$ BEGIN IF NEW.kind = 'landdrive' THEN RAISE EXCEPTION 'treasury_empty'; END IF; RETURN NEW; END $t$; CREATE TRIGGER test_empty BEFORE INSERT ON aquaterra_ledger FOR EACH ROW EXECUTE FUNCTION test_empty()")
buy("gus", 1024)
v = call("gus", action="landdrive")
check(v["ok"] and v["me"]["count"] == 2 and v["me"]["paid"] == [], "bought, the reward waits")
psql("DROP TRIGGER test_empty ON aquaterra_ledger")
psql("UPDATE aquaterra_landdrive SET ends_at = now()")
buy("gus", 1025)
v = call("gus", action="landdrive")
check(v["on"] is False and v["me"]["count"] == 2 and v["me"]["paid"] == [2], "after the end: old steps are paid, new plots do not count")
psql("UPDATE aquaterra_landdrive SET enabled = false")
check(call("gus", action="landdriveplot", plotId=1103)["error"] == "over", "switched off")
check(total() == start, "no Tide made or lost")
print(f"landdrive: {test_decor.passed} checks passed")
