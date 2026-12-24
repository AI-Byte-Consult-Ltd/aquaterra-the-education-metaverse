"""Crews of workers: the free base crew, sending and hiring (crews.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/city/test_crews.py

Runs test_city.py first (it builds the scratch database).
"""
import json, os
import test_city
from test_city import ROOT, bal, build, check, farm, load, plot, player, psql, store

load(os.path.join(ROOT, "server", "farm", "growth.sql"))
for _ in range(2):
    load(os.path.join(ROOT, "server", "farm", "seaweed.sql"))
    load(os.path.join(ROOT, "server", "city", "crews.sql"))
load(os.path.join(ROOT, "server", "industry", "handover.sql"))
test_city.passed = 0

player("kim@x", "Kim", free=20000)
for i in (301, 302, 303):
    plot(i, "kim@x", 40)
plot(304, "kim@x", 40, starter="cottage")
view = lambda: farm("kim", action="crews")
place = lambda pid: next(x for x in view()["places"] if x["plotId"] == pid)
pend = lambda pid: int(psql(f"SELECT aquaterra_ind_pending(w) FROM aquaterra_works w WHERE plot_id = {pid}"))
ripe = lambda: psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE owner = 'kim@x'")
rest = lambda: psql("UPDATE aquaterra_crews SET since = since - interval '5 hours'")

v = view()
check(v["ok"] and v["people"] == 5 and v["free"] == 5 and v["places"] == [], f"3 in the house and the base crew of 2 {v}")
check(farm(action="crews")["error"] == "session", "needs a session")
player("lou@x", "Lou", free=100)
plot(310, "lou@x", 20)
farm("lou", action="plant", plotId=310, crop="wheat")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE owner = 'lou@x'")
check(farm("lou", action="harvest")["units"] == 80, "a newcomer without a home works one field in full")

# the pool: three fields need 6, 5 people: nobody has chosen, everybody shares
for i in (301, 302, 303):
    check(farm("kim", action="plant", plotId=i, crop="rose")["ok"], "planted")
r = [place(i)["rate"] for i in (301, 302, 303)]
check(len(set(r)) == 1 and abs(r[0] - (0.7 + 0.3 * 5 / 6)) < 0.001, f"shared evenly, as before {r}")
check(farm("kim", action="crew", plotId=999, units=1)["error"] == "not_owner" and farm("kim", action="crew", plotId=304, units=1)["error"] == "no_work", "only to my workplaces")
check(farm("kim", action="crew", plotId=301, units=5)["error"] == "units", "at most twice the jobs")
r = farm("kim", action="crew", plotId=301, units=4)
check(r["ok"] and r["free"] == 1 and place(301)["rate"] == 1.25 and place(301)["workers"] == 4, f"a double crew {place(301)}")
check(abs(place(302)["rate"] - (0.7 + 0.3 / 4)) < 0.001, "one is left for the other two")
check(farm("kim", action="crew", plotId=302, units=2)["error"] == "people", "not more than I have")
check(farm("kim", action="crew", plotId=301, units=2)["error"] == "shift", "the shift lasts")

# hired hands on a field: 25 percent of 40 roses at 0.80, half the price
h = place(301)["hire"]
check(h == {"what": "field", "tide": 5, "units": 10, "good": "rose"}, f"offer {h}")
check(farm("kim", action="crewhire", plotId=301, price=4)["error"] == "price_changed", "never more than agreed")
b, t = bal("kim@x"), bal("state:treasury")
r = farm("kim", action="crewhire", plotId=301, price=5)
check(r["ok"] and bal("kim@x") == b - 5 and bal("state:treasury") == t + 5 and place(301)["hire"] is None, "paid to the State Treasury, once a crop")
ripe()
r = farm("kim", action="harvest")
check(r["units"] == 62 + 2 * 31, f"50 x 1.25, and 40 x 0.775 twice: every field at its own pace {r.get('units')}")
check(view()["free"] == 5, "no work, the crew is free")

# companies: the work done stays when the crew moves
check(farm("kim", action="setup", plotId=302, works="timber")["ok"], "timber company")
psql("UPDATE aquaterra_works SET since = now() - interval '40 hours', factor = 1 WHERE plot_id = 302")
check(place(302)["rate"] == 1, "5 people for 3 jobs")
n = pend(302)
rest()
check(farm("kim", action="crew", plotId=302, units=5)["ok"] and place(302)["rate"] > 1.1 and pend(302) in (n, n - 1), f"the past is not paid again {n} {pend(302)}")
rest()
n, s = pend(302), store("kim", "wood")
farm("kim", action="plant", plotId=301, crop="rose")
check(farm("kim", action="crew", plotId=302, units=1)["ok"], "most people leave")
check(abs(store("kim", "wood") - s + pend(302) - n) <= 1, f"nothing is lost: {n} waited, {store('kim', 'wood') - s} taken in, {pend(302)} wait")

psql("UPDATE aquaterra_works SET since = now() - interval '1 hour' WHERE plot_id = 302")
rest()
farm("kim", action="crew", plotId=302, units=3)
n, h = pend(302), place(302)["hire"]
check(h and h["what"] == "works" and h["units"] == 10 and h["tide"] == 2, f"6 hours of 40 wood a day {h}")
check(farm("kim", action="crewhire", plotId=302, price=h["tide"])["ok"] and pend(302) - n in (10, 11) and place(302)["hire"] is None, "a shift at once, once a day")

# builders
check(build("kim", action="build", plotId=303, kind="cottage", design=0, replace=True)["ok"], "a cottage goes up")
s = view()["sites"]
check(len(s) == 1 and s[0]["tide"] == 20, f"half of the Finish now fee {s}")
left = lambda: float(psql("SELECT extract(epoch FROM ready_at - now()) FROM aquaterra_buildings WHERE plot_id = 303"))
l0 = left()
check(farm("kim", action="crewhire", plotId=303, price=20)["ok"] and abs(left() - l0 / 2) < 5 and view()["sites"][0]["tide"] is None, "half the time, once a level")
check(farm("kim", action="crewhire", plotId=303, price=99)["error"] == "no_work", "not twice")

staff = farm(action="city")["staff"]
w = [x for g in staff for x in g["works"] if x[0] == 302]
check(w and w[0][:4] == [302, 3, "timber", 3], f"the map knows the trade {w}")
check(farm("kim", action="city")["ok"] and farm("kim", action="deliver")["error"] == "not_found", "the rest still works")
psql("UPDATE aquaterra_plot_owners SET owner = 'lou@x' WHERE plot_id = 302")
check(all(x["plotId"] != 302 for x in view()["places"]), "a sold plot takes no crew along")
print(f"crews: {test_city.passed} checks passed")
