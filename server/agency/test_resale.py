"""Plots with decorations and single decorations on sale (resale.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/agency/test_resale.py

Runs server/packs/test_packs.py first (it builds the scratch database).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "packs"))
import test_packs
from test_packs import J, S, bal, call, check, fn, load, player, plot, psql, settle, total

agency = lambda who, **k: fn("aquaterra_agency", who, **k)
before = agency("ivy", action="list")
for _ in range(2):
    load(os.path.join(HERE, "resale.sql"))
    if os.environ.get("MD5"):
        print(psql("SELECT string_agg(proname || ' ' || md5(prosrc), E'\\n' ORDER BY proname) FROM pg_proc WHERE proname LIKE 'aquaterra_agency%'"))
test_packs.test_decor.passed = 0
free = lambda who: int(psql(f"SELECT aquaterra_arc_free('{who}@x')"))
world = lambda who: int(psql(f"SELECT aquaterra_world_free('{who}@x')"))
own = lambda who: {x["id"]: x for x in call(who, action="decor")["me"]["owned"]}
lst = lambda kind=None, who=None: agency(who, action="list", **({"kind": kind} if kind else {}))["listings"]
tick = lambda: psql("UPDATE aquaterra_decor_owned SET placed_at = placed_at - interval '2 days' WHERE placed_at IS NOT NULL; UPDATE aquaterra_plot_owners SET bought_at = bought_at - interval '2 days'")

for n in ("sam", "tia", "uma"):
    player(n + "@x", n.title())
    psql(f"SELECT aquaterra_move('treasury', '{n}@x', 20000, 'reward', NULL, 'test', '{n}@x')")
for i in range(4):
    plot(3000 + i, "Eta", "sam@x")
start = total()
check(agency("sam", action="list")["ok"] and before["ok"], "list still answers")

# ------------------------------------------------------------------ a plot with its decorations
ids = [call("sam", action="decorbuy", item=k)["bought"] for k in ("fountain", "bench", "flag", "statue")]
psql("INSERT INTO aquaterra_decor_owned (email, item) VALUES ('sam@x', 'snowman')")
snow = max(own("sam"))
for d in ids[:2] + [snow]:
    check(call("sam", action="decorplace", id=d, plotId=3000)["ok"], "placed")
check(agency("tia", action="list_add", kind="plot", ref="3000", price=500, decor=True)["error"] == "not_owner", "only the owner")
r = agency("sam", action="list_add", kind="plot", ref="3000", price=5000, decor=True)
check(r["ok"], f"listed {r}")
l = [x for x in lst("plot") if x["ref"] == "3000"][0]
check(sorted(l["decor"]) == ["bench", "fountain"], f"a prize is not part of it {l}")
check(agency("sam", action="buy", id=l["id"])["error"] == "self", "not from oneself")
tick()
b, bt, f = bal("sam@x"), bal("tia@x"), free("sam")
r = agency("tia", action="buy", id=l["id"])
check(r["ok"] and r["price"] == 5000, f"bought {r}")
fee, tax = map(int, psql(f"SELECT fee || ',' || tax FROM aquaterra_agency_listings WHERE id = {l['id']}").split(","))
check(psql("SELECT owner FROM aquaterra_plot_owners WHERE plot_id = 3000") == "tia@x", "the plot moved")
got = own("tia")
check(set(got) == set(ids[:2]) and all(x["plotId"] == 3000 for x in got.values()), f"with the decorations {got}")
check(own("sam")[snow]["plotId"] is None and set(own("sam")) == set(ids[2:] + [snow]), "the prize is back in the storeroom")
check(bal("sam@x") >= b + 5000 - fee - tax, "the seller is paid, with the waiting bonus")
check(psql(f"SELECT amount FROM aquaterra_ledger WHERE kind = 'decor_sale' AND to_account = 'sam@x'") == "300", "the shop price of the pieces is marked")
check(int(psql("SELECT aquaterra_sale_locked('sam@x')")) == max(0, 300 - fee - tax), "and stays in the world")
check(float(psql("SELECT aquaterra_decor_pending('tia@x')")) < 0.01, "no bonus for the past")

# without the tick the decorations go home
call("sam", action="decorplace", id=ids[2], plotId=3001)
r = agency("sam", action="list_add", kind="plot", ref="3001", price=700)
l = [x for x in lst("plot") if x["ref"] == "3001"][0]
check(l["decor"] is None, "without decorations")
check(agency("tia", action="buy", id=l["id"])["ok"] and own("sam")[ids[2]]["plotId"] is None and ids[2] not in own("tia"), "the flag stays with the seller")

# a piece taken away after listing: nobody pays
call("sam", action="decorplace", id=ids[3], plotId=3002)
r = agency("sam", action="list_add", kind="plot", ref="3002", price=900, decor=True)
v = r["listingId"]
call("sam", action="decorremove", id=ids[3])
check(not [x for x in lst("plot") if x["id"] == v], "not shown any more")
bt = bal("tia@x")
check(agency("tia", action="buy", id=v)["error"] == "gone" and bal("tia@x") == bt, "closed, nothing paid")

# ------------------------------------------------------------------ one decoration
check(agency("sam", action="list_add", kind="decor", ref=str(snow), price=100)["error"] == "not_owner", "a prize is not sold")
check(agency("tia", action="list_add", kind="decor", ref=str(ids[3]), price=100)["error"] == "not_owner", "not of others")
assets = [a for a in agency("sam", action="mine")["assets"] if a["kind"] == "decor"]
check({a["ref"] for a in assets} == {str(x) for x in ids[2:]}, f"what can be sold {assets}")
r = agency("sam", action="list_add", kind="decor", ref=str(ids[3]), price=1000)
check(r["ok"] and agency("sam", action="list_add", kind="decor", ref=str(ids[3]), price=5)["error"] == "listed", "listed once")
l = lst("decor")[0]
check(l["piece"]["item"] == "statue" and l["duty"] == 0 and l["price"] == 1000, f"card {l}")
call("sam", action="decorplace", id=ids[3], plotId=3002)
f, w, bt = free("sam"), world("sam"), bal("tia@x")
r = agency("tia", action="buy", id=l["id"])
check(r["ok"] and bal("tia@x") == bt - 1000, f"bought {r}")
check(own("tia")[ids[3]]["plotId"] is None and ids[3] not in own("sam"), "in the storeroom of the buyer")
net = 1000 - sum(map(int, psql(f"SELECT fee || ',' || tax FROM aquaterra_agency_listings WHERE id = {l['id']}").split(",")))
check(world("sam") >= w + net and free("sam") <= f + 2, f"for the world only {free('sam')} {f}")
lock = int(psql("SELECT aquaterra_sale_locked('sam@x')"))
check(call("sam", action="decorbuy", item="beacon")["ok"], "it buys what the world sells")
check(int(psql("SELECT aquaterra_sale_locked('sam@x')")) == max(0, lock - 1500), "and is free once spent")
check(agency("uma", action="buy", id=l["id"])["error"] == "not_found", "sold once")

# the Winter Pack cannot become free Tide
settle_ok = {"purchaseState": 0, "consumptionState": 0, "orderId": "GPA.2"}
psql("UPDATE aquaterra_winter SET ends_at = now() + interval '1 day'")
check(settle("uma", sku="winter_pack", token="u" * 40, g=settle_ok)["ok"], "pack")
fir = [k for k, x in own("uma").items() if x["item"] == "frostfir"][0]
f = free("uma")
v = agency("uma", action="list_add", kind="decor", ref=str(fir), price=3000)["listingId"]
check(agency("tia", action="buy", id=v)["ok"] and free("uma") <= f + 1, "pack: for the world only")

# selling a piece together with a plot closes its own listing
x = call("tia", action="decorplace", id=ids[3], plotId=3001)
v = agency("tia", action="list_add", kind="decor", ref=str(ids[3]), price=50)["listingId"]
p = agency("tia", action="list_add", kind="plot", ref="3001", price=800, decor=True)["listingId"]
check(agency("sam", action="buy", id=p)["ok"] and ids[3] in own("sam"), "sold with the plot")
check(psql(f"SELECT status FROM aquaterra_agency_listings WHERE id = {v}") == "gone", "its own listing is closed")

# other kinds and rules as before
check(agency("sam", action="list_add", kind="boat", ref="1", price=5)["error"] == "kind", "unknown kind")
check(agency("sam", action="list_add", kind="plot", ref="3002", price=0)["error"] == "price", "price")
check(total() == start, "no Tide made or lost")
print(f"resale: {test_packs.test_decor.passed} checks passed")
