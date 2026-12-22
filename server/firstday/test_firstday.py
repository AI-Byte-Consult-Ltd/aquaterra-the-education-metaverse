"""The first minutes (firstday.sql): the plot NICS picks, one quick field in a life, the second chest, step by step.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/firstday/test_firstday.py

Runs server/packs/test_packs.py first (it builds the scratch database).
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "packs"))
import test_packs
from test_packs import bal, call, check, fn, load, own, player, plot, psql, test_decor, total

R = lambda *p: os.path.join(ROOT, "server", *p)
load(R("rewards", "rewards.sql"))
load(R("rewards", "chest.sql"))
load(R("onboard", "onboard.sql"))
load(R("residents", "spawn.sql"))
for _ in range(2):
    load(R("firstday", "firstday.sql"))
test_decor.passed = 0
n = lambda sql: int(psql("SELECT " + sql))
day = lambda who, **k: call(who, action="firstday", **k)

# a district with land: 3000 is dear, 3005 is dear with the 2% duty on top of 1,050, 3001 fits, 3002 is smaller, 3003 is taken, 3004 cannot be built on
for i, pr in enumerate((1200, 900, 600, 950, 940, 1040)):
    plot(3000 + i, "Zeta", price=pr)
psql("UPDATE aquaterra_plots SET isle = 0, ax = 1, ay = 1, tiles = price / 50 WHERE id BETWEEN 3000 AND 3005")
psql("UPDATE aquaterra_build_sites SET buildable = false WHERE plot_id = 3004")
psql("INSERT INTO aquaterra_districts (id, name, biome, land) VALUES (900, 'Zeta', 'plains', 'main')")
for p in ("amy", "bob2", "cyd"):
    player(p + "@x", p.title())
psql("INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (3003, 'cyd@x', 950)")
psql("INSERT INTO aquaterra_residents (email, district_id, chosen) VALUES ('amy@x', 900, true)")
# amy has never opened a wallet: the welcome Tide must be there when the first card is made
psql("SELECT aquaterra_move('amy@x', 'treasury', 1000, 'reset', NULL, 'test', NULL)")
psql("DELETE FROM aquaterra_ledger WHERE 'amy@x' IN (from_account, to_account)")
start = total()

check(fn("aquaterra_farm", None, action="firstday")["error"] == "session", "signed in only")
r = day("amy")
check(r["stage"] == "plot" and r["plot"]["id"] == 3001 and r["plot"]["price"] == 918 and r["gift"] is True, f"the largest plot the wallet pays for {r}")
check(day("amy", plots="3001")["plot"]["id"] == 3002, "another one")
check(day("amy", plots="3001,3002")["plot"]["id"] == 3001, "from the start again")
check(day("amy", plots="1,,2; DROP")["plot"]["id"] == 3001, "a broken list is no list")

b = bal("amy@x")
check(fn("aquaterra_economy", "amy", action="buy", plotId=3001)["ok"] and b - bal("amy@x") == 918, "the usual purchase, at the price on the card")
r = day("amy")
check(r["paid"] == 100 and day("amy")["paid"] == 0, f"the bonus of the step pays for the seeds, once {r['paid']}")
check(r["stage"] == "plant" and r["plant"]["plotId"] == 3001 and r["plant"]["crop"] == "rice" and r["plant"]["minutes"] == 5 and r["plant"]["bonus"] == 200, f"plant {r}")
b = bal("amy@x")
check(call("amy", action="plant", plotId=3001, crop="rice")["ok"] and b - bal("amy@x") == r["plant"]["seed"], "seeds cost what the card says")
r = day("amy")
check(r["stage"] == "grow" and 290 < r["field"]["seconds"] <= 300, f"five minutes {r}")
check(call("amy", action="harvest")["error"] == "not_ripe", "not before")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() WHERE owner = 'amy@x'")
check(day("amy")["stage"] == "harvest" and call("amy", action="harvest")["ok"], "ripe")
r = day("amy")
b = bal("amy@x")
check(r["stage"] == "sell" and r["sale"]["tide"] >= 1, f"sell {r}")
x = call("amy", action="reserve", crop="rice")
check(x["ok"] and x["tide"] == r["sale"]["tide"] and 0 < bal("amy@x") - b <= x["tide"], f"the price on the card, income tax comes off as always {x.get('tide')}")
r = day("amy")
check(r["stage"] == "again" and r["plant"]["crop"] == "rose" and r["plant"]["minutes"] is None and r["plant"]["bonus"] is None, f"second field {r}")
check(call("amy", action="plant", plotId=3001, crop="rose")["ok"], "planted")
check(n("round(extract(epoch FROM ready_at - now()) / 3600) FROM aquaterra_farm_fields WHERE owner = 'amy@x'") == 16, "the second field takes its time")
check(day("amy")["stage"] == "done", "done")

# digging the quick field up does not give a second one
player("dee@x", "Dee", free=500)
plot(3010, "Eta", "dee@x"); plot(3011, "Eta", "dee@x")
check(call("dee", action="plantall", crop="wheat")["plantedAll"] == 2, "plant all")
check(n("count(*) FROM aquaterra_farm_fields WHERE owner = 'dee@x' AND ready_at < now() + interval '6 minutes'") == 1, "one quick field, also with plant all")
call("dee", action="clear", plotId=3010); call("dee", action="clear", plotId=3011)
call("dee", action="plant", plotId=3010, crop="wheat"); call("dee", action="plant", plotId=3011, crop="wheat")
check(n("count(*) FROM aquaterra_farm_fields WHERE owner = 'dee@x' AND ready_at < now() + interval '6 minutes'") == 0, "never again")
check(day("dee")["stage"] == "done", "a farmer is not a newcomer")
player("eli@x", "Eli", free=500)
plot(3020, "Eta", "eli@x")
call("eli", action="plant", plotId=3020, crop="saffron")
check(n("count(*) FROM aquaterra_farm_fields WHERE owner = 'eli@x' AND ready_at < now() + interval '6 minutes'") == 0, "rare crops keep their time")
# no money for seeds: nothing to ask for
player("fay@x", "Fay"); plot(3030, "Eta", "fay@x")
psql("INSERT INTO aquaterra_onboard (email, step, amount) VALUES ('fay@x', 'plot', 100), ('fay@x', 'district', 50)")
check(day("fay")["stage"] == "done", "no free Tide, no card")

# the second chest, on any later day, once
def chest(d):
    psql(f"INSERT INTO aquaterra_streaks (email, last_day, days, best) VALUES ('amy@x', '{d}', 1, 1) ON CONFLICT (email) DO UPDATE SET last_day = '{d}'")
    psql("SELECT aquaterra_daily_chest('amy@x')")
chest("2026-12-23"); chest("2026-12-23")
check(own("amy") == [] and day("amy")["gift"] is True, "the first day: Tide only")
chest("2026-12-26")
check(own("amy") == ["fireflytree"] and day("amy")["gift"] is False and day("amy")["gotGift"] is True, "the second chest holds the tree")
chest("2026-12-27")
check(own("amy") == ["fireflytree"], "once")
check(call("dee", action="decorbuy", item="fireflytree")["ok"] is False, "never sold")
check(call("dee", action="designadd", item="fireflytree", name="Tree", color="sky", price=900)["ok"] is False, "not in the Atelier")
pid = next(x["id"] for x in call("amy", action="decor")["me"]["owned"])
check(call("amy", action="decorplace", id=pid, plotId=3001)["ok"], "it stands on the plot")

# switches
psql("UPDATE aquaterra_gov_params SET value = 0 WHERE key = 'first_field_minutes'")
player("gus@x", "Gus", free=100); plot(3040, "Eta", "gus@x")
check(day("gus")["plant"]["minutes"] is None and call("gus", action="plant", plotId=3040, crop="rice")["ok"], "off")
check(n("count(*) FROM aquaterra_first_field WHERE email = 'gus@x'") == 0, "off: as every field")
print("firstday:", test_decor.passed, "checks passed; Tide in the world unchanged:", total() == start)
assert total() == start
