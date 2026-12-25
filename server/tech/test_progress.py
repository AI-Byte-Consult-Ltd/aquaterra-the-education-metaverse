"""Homes, tools and workers through the eras (progress.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/tech/test_progress.py

Runs test_crews.py first (it builds the scratch database).
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "city"))
import test_crews, test_city
from test_city import ROOT, bal, build, check, farm, load, plot, player, psql, store

R = lambda *p: os.path.join(ROOT, "server", *p)
for f in (R("tech", "tech.sql"), R("quests", "quests.sql"), R("handles", "handles.sql"), R("projects", "projects.sql")):
    load(f)
src = open(R("levels", "levels.sql")).read()
psql(src[:src.index("-- Route the actions from the farm webhook")])
for _ in range(2):
    load(R("tech", "progress.sql"))
test_city.passed = 0

player("mia@x", "Mia", free=50000)
plot(401, "mia@x", 40)
plot(402, "mia@x", 40)
plot(403, "mia@x", 40)
P = lambda **kw: farm("mia", **kw)
view = lambda: P(action="progress")
home = lambda: next(h for h in view()["homes"] if h["plotId"] == 401)
tools = lambda rl="founding": next(t for t in view()["tools"] if t["realm"] == rl)
done = lambda pid: psql(f"UPDATE aquaterra_buildings SET ready_at = now() - interval '2 days', income_from = now() - interval '2 days' WHERE plot_id = {pid}")
rate = lambda pid: float(psql(f"SELECT aquaterra_build_boost(b) FROM aquaterra_buildings b WHERE plot_id = {pid}"))

check(farm(action="progress")["error"] == "session", "needs a session")
v = view()
check(v["ok"] and v["homes"] == [] and tools()["step"] == 0 and tools()["next"]["open"] and tools("incognita")["mine"] == 0, f"start {v}")

# homes: only forward, only open eras, level and money stay
check(build("mia", action="build", plotId=401, kind="cottage", design=0)["ok"], "a home")
check(P(action="homeera", plotId=401, era=3, price=9999)["error"] == "building", "not while it is going up")
done(401)
check(home()["pos"] == 4 and home()["eras"] == [] and rate(401) == 1, "a founding home is Electric, nothing later is open")
check(P(action="homeera", plotId=401, era=3, price=9999)["error"] == "era", "a closed era")
check(P(action="homeera", plotId=401, era=7, price=9999)["error"] == "era", "never back")
check(P(action="homeera", plotId=401, era=999999999, price=9999)["error"] == "era", "no such era")
psql("INSERT INTO aquaterra_tech_progress VALUES ('founding', 3, now() - interval '2 days', now() - interval '1 day'), ('founding', 4, now() - interval '2 days', now() - interval '1 day')")
psql("INSERT INTO aquaterra_building_levels (plot_id, kind, height, level) VALUES (401, 'cottage', 0, 2)")
q = {e["era"]: e for e in home()["eras"]}
check(set(q) == {3, 4} and q[3]["tide"] == 20 and q[4]["tide"] == 40 and q[4]["bonus"] == 20 and q[4]["goods"][0]["need"] == 20, f"two eras to choose from {q}")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('mia@x', 'materials', 25) ON CONFLICT (email, crop) DO UPDATE SET units = 25")
check(P(action="homeera", plotId=401, era=4, qty=2, price=39)["error"] == "price_changed", "never more than agreed")
check(farm("kim", action="homeera", plotId=401, era=4, price=9999)["error"] == "not_owner", "only mine")
inv, b0 = psql("SELECT invested FROM aquaterra_buildings WHERE plot_id = 401"), bal("mia@x")
r = P(action="homeera", plotId=401, era=4, qty=2, price=40)
check(r["ok"] and store("mia", "materials") == 5, f"own materials first {r}")
check(bal("mia@x") > b0 - 40, "income so far is paid out")
check(psql("SELECT design || ':' || invested FROM aquaterra_buildings WHERE plot_id = 401") == f"400002:{inv}" and abs(rate(401) - 1.4 * 1.2) < 0.001, "the new look, the level stays")
check([x for x in build("mia", action="map")["buildings"] if x[0] == 401][0][5] == 2, "the map knows the level")
check(home()["eras"] == [], "the latest era")
psql("UPDATE aquaterra_buildings SET design = 90001 WHERE plot_id = 401")
check(P(action="homeera", plotId=401, era=4, price=9999)["error"] == "special" and home()["eras"] == [], "the kitchen house stays")

# a new land begins with nothing
psql("INSERT INTO aquaterra_districts (id, name, land, biome) SELECT 9901, 'Mist Shore', 'Terra Incognita', biome FROM aquaterra_districts LIMIT 1")
plot(404, "mia@x", 40, district="Mist Shore")
check(build("mia", action="build", plotId=404, kind="cottage", design=0)["error"] == "era_locked", "no modern home there")
check(build("mia", action="build", plotId=404, kind="cottage", design=600000)["ok"], "a stone hut")
done(404)
check(rate(404) == 1, "the first era has no extra")
t = tools("incognita")
check(t["mine"] == 1 and t["step"] == 0 and t["next"]["open"], "stone tools first")
check(P(action="toolup", realm="incognita", price=999)["ok"], "stone tools")
check(tools("incognita")["next"]["open"] is False and P(action="toolup", realm="incognita", price=999)["error"] == "era", "no tools ahead of the era")
check(tools()["step"] == 0, "the founding tools are another set")

# tools and training: more output, the past is not paid again
check(P(action="setup", plotId=402, works="timber")["ok"], "timber")
psql("UPDATE aquaterra_works SET since = now() - interval '40 hours', factor = 1 WHERE plot_id = 402")
pend = lambda: int(psql("SELECT aquaterra_ind_pending(w) FROM aquaterra_works w WHERE plot_id = 402"))
day = lambda: float(psql("SELECT aquaterra_ind_per_day(w) FROM aquaterra_works w WHERE plot_id = 402"))
n, d = pend(), day()
for i in range(3):
    check(P(action="toolup", realm="founding", price=9999)["ok"], "tools")
check(abs(day() / d - 1.12) < 0.001 and pend() in (n, n - 1), f"12 percent faster from now on {n} {pend()}")
check(farm("kim", action="toolup", realm="incognita", price=999)["error"] == "no_land", "tools only where I have land")
b0 = bal("mia@x")
check(P(action="train", item="mine", price=15)["ok"] and bal("mia@x") == b0 - 15, "a course")
check(P(action="train", item="mine", price=50)["error"] == "busy" and abs(day() / d - 1.12) < 0.001, "people still learn")
psql("UPDATE aquaterra_training SET ready_at = now() - interval '1 second'")
check(abs(day() / d - 1.16) < 0.001, "grade 1")
check(P(action="plant", plotId=403, crop="rose")["ok"], "roses")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE owner = 'mia@x'")
r0 = float(psql("SELECT aquaterra_crew_rate('mia@x', 403)"))
u = int(psql("SELECT units FROM aquaterra_farm_fields WHERE plot_id = 403"))
h = P(action="harvest")
check(h["units"] == int(u * r0 * 1.12 + 1e-6), f"tools count on the field, the miners grade does not {u} {r0} {h['units']}")
staff = [w for g in farm(action="city")["staff"] for w in g["works"] if w[0] == 402]
check(staff[0][5] == 13, f"grade and tools for the map {staff}")
check(P(action="train", item="field", price=1)["error"] == "price_changed" and P(action="train", item="cook", price=1)["error"] == "action", "guards")
psql("UPDATE aquaterra_wallets SET balance = 1 WHERE account = 'mia@x'")
check(P(action="train", item="field", price=15)["error"] == "insufficient", "no money")
print(f"progress: {test_city.passed} checks passed")
