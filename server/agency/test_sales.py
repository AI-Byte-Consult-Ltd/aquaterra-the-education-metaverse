"""Residents sell as much as they like (sales.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=server/economy/economy.sql python3 server/agency/test_sales.py

Runs server/agency/test_resale.py first (it builds the scratch database).
"""
import os
import test_resale
from test_resale import agency, call, check, load, player, plot, psql, test_packs

HERE = os.path.dirname(os.path.abspath(__file__))
player("vic@x", "Vic")
player("wes@x", "Wes")
psql("SELECT aquaterra_move('treasury', 'wes@x', 50000, 'reward', NULL, 'test', 'wes@x'); SELECT aquaterra_move('treasury', 'vic@x', 5000, 'reward', NULL, 'test', 'vic@x')")
for i in range(45):
    plot(5000 + i, "Iota", "vic@x")
psql("UPDATE aquaterra_plot_owners SET bought_at = now() - interval '30 days' WHERE owner = 'vic@x'")
psql("INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, ready_at) SELECT id, 'vic@x', 'rose', 10, 4, now() + interval '1 hour' FROM generate_series(5000, 5002) id")
sell = lambda pid, price=900: agency("vic", action="list_add", kind="plot", ref=str(pid), price=price)
check(sell(5000)["error"] == "field", "before: a crop stops the sale")
for _ in range(2):
    load(os.path.join(HERE, "..", "industry", "handover.sql"))
    load(os.path.join(HERE, "sales.sql"))
test_packs.test_decor.passed = 0

for i in range(45):
    r = sell(5000 + i)
    check(r["ok"], f"listing {i + 1}: {r}")
check(psql("SELECT count(*) FROM aquaterra_agency_listings WHERE seller = 'vic@x' AND status = 'open'") == "45", "45 plots on sale at once")
check(sell(5001)["error"] == "listed", "one plot is listed once")
ids = [call("vic", action="decorbuy", item="bench")["bought"] for _ in range(3)]
for d in ids:
    r = agency("vic", action="list_add", kind="decor", ref=str(d), price=50)
    check(r["ok"], f"decorations too: {r}")

mine = {a["ref"]: a for a in agency("vic", action="mine")["assets"] if a["kind"] == "plot"}
check(mine["5000"]["block"] is None, f"no hindrance shown {mine['5000']}")
check(agency("vic", action="appraise", plotId=5000)["appraisal"]["block"] == "field", "the state waits for the harvest")
check(agency("vic", action="sell_state", plotId=5000)["error"] == "field", "the state does not take a crop")

lid = psql("SELECT id FROM aquaterra_agency_listings WHERE ref = '5000' AND status = 'open' AND kind = 'plot'")
r = agency("wes", action="buy", id=int(lid))
check(r["ok"], f"bought with the crop {r}")
check(psql("SELECT owner || crop FROM aquaterra_farm_fields WHERE plot_id = 5000") == "wes@xrose", "the crop goes with the land")
print(f"OK: {test_packs.test_decor.passed} checks passed")
