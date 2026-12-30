"""All crews with one button (sendall.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/city/test_sendall.py

Runs test_progress.py first (it builds the scratch database).
"""
import json, os, subprocess, sys, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tech"))
import test_progress, test_city
from test_city import ROOT, S, check, farm, load, plot, player, psql, store

for _ in range(2):
    load(os.path.join(ROOT, "server", "city", "sendall.sql"))
test_city.passed = 0

player("ivy@x", "Ivy", free=50000)
player("jon@x", "Jon", free=50000)
for i in range(501, 507):
    plot(i, "ivy@x", 40)
plot(507, "ivy@x", 40, starter="cottage")
plot(508, "ivy@x", 40, starter="cottage")
plot(520, "jon@x", 40)
view = lambda: farm("ivy", action="crews")
place = lambda pid: next(x for x in view()["places"] if x["plotId"] == pid)
send = lambda plan, who="ivy": farm(who, action="crewall", plan=plan)
crews = lambda: {p["plotId"]: p["crew"] for p in view()["places"]}
rest = lambda: psql("UPDATE aquaterra_crews SET since = since - interval '5 hours'")
pend = lambda pid: int(psql(f"SELECT aquaterra_ind_pending(w) FROM aquaterra_works w WHERE plot_id = {pid}"))
for i, crop in ((501, "rose"), (502, "tulip"), (503, "rose")):
    check(farm("ivy", action="plant", plotId=i, crop=crop)["ok"], "planted")
check(farm("ivy", action="setup", plotId=504, works="timber")["ok"], "timber")
check(farm("ivy", action="setup", plotId=505, works="brickworks")["ok"], "brickworks")
farm("jon", action="plant", plotId=520, crop="rose")

v = view()
check(v["people"] == 8, f"two houses and the city crew {v['people']}")
check(place(501)["worth"] == 32 and place(501)["readyAt"] and place(502)["worth"] == 16, f"harvest at the Reserve price {place(501)} {place(502)}")
check(place(504)["worth"] > 0 and place(505)["worth"] == 0 and place(505)["readyAt"] is None, "a factory without clay is worth nothing now")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ivy@x', 'clay', 100)")
check(place(505)["worth"] > 0, "with clay it is")

check(farm(action="crewall", plan="501:1")["error"] == "session", "needs a session")
for bad in (None, "", "501", "501:1,", "501:-1", "501:1;502:1", "501:1,501:1", "501:5"):
    check(send(bad)["error"] == "units", f"bad plan {bad}")
check(send("520:1")["error"] == "no_work" and send("506:1")["error"] == "no_work", "only my plots with work")
check(send("501:4,502:4,503:1")["error"] == "people" and all(c is None for c in crews().values()), "all or nothing")

r = send("501:4,502:2,503:2,506:3,520:1")
check(r["ok"] and r["sent"] == 8 and r["moved"] == 3 and r["free"] == 0, f"three crews at once, the rest skipped {r}")
check(crews() == {501: 4, 502: 2, 503: 2, 504: None, 505: None} and place(501)["rate"] == 1.25, "as asked")
check(psql("SELECT count(*) FROM aquaterra_crews WHERE plot_id = 520") == "0", "nobody sends the crew of a neighbour")
check(send("501:2,504:2")["error"] == "shift", "the shift lasts")
since = psql("SELECT since FROM aquaterra_crews WHERE plot_id = 502")
check(send("501:4,502:2,503:2")["moved"] == 0 and psql("SELECT since FROM aquaterra_crews WHERE plot_id = 502") == since, "nothing new: the shift does not start again")
rest()
r = send("501:2,504:2")
check(r["ok"] and crews() == {501: 2, 502: 2, 503: 2, 504: 2, 505: None}, f"plots not named stay {crews()}")
rest()
check(send("501:0,502:0,503:0,504:0")["free"] == 8, "everybody back to the pool")

# the work done stays, full stores are taken in first
psql("UPDATE aquaterra_works SET since = now() - interval '47 hours', factor = 1 WHERE owner = 'ivy@x'")
check(send("504:6")["ok"], "a double crew")
rest()
psql("UPDATE aquaterra_works SET since = now() - interval '47 hours' WHERE plot_id = 504")
n, s = pend(504), store("ivy", "wood")
check(send("504:0,501:4,502:4")["ok"], "all leave")
check(abs(store("ivy", "wood") - s + pend(504) - n) <= 1, f"nothing is lost: {n}")

# the code node of n8n lets the plan through whole or not at all
def node(body):
    js = "const $input={first:()=>({json:{body:" + json.dumps(json.dumps(body)) + "}})};console.log(JSON.stringify((()=>{" + open(os.path.join(ROOT, "server", "farm", "validate.js")).read() + "})()))"
    return json.loads(json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)[0]["json"]["req"])
q = node({"action": "crewall", "session": S["ivy"], "plan": "501:4,502:4"})
check(q["action"] == "crewall" and q["plan"] == "501:4,502:4", "validate.js")
check("plan" not in node({"action": "crewall", "plan": "501:4," * 5000}), "a plan too long is not cut")

# a large farmer: 300 fields, 20 companies
player("max@x", "Max", free=900000)
for i in range(1000, 1321):
    plot(i, "max@x", 40)
psql("UPDATE aquaterra_gov_params SET value = 700 WHERE key = 'workforce_base_crew'")
psql("""INSERT INTO aquaterra_farm_fields SELECT (jsonb_populate_record(f, jsonb_build_object('plot_id', g, 'owner', 'max@x'))).* FROM aquaterra_farm_fields f, generate_series(1000, 1299) g WHERE f.plot_id = 501""")
psql("""INSERT INTO aquaterra_works (plot_id, owner, kind, factor) SELECT g, 'max@x', 'timber', 1 FROM generate_series(1300, 1319) g""")
t0 = time.time(); a = farm("max", action="crews"); t1 = time.time()
r = send(",".join(f"{i}:2" for i in range(1000, 1320)), "max"); t2 = time.time()
check(a["ok"] and r["ok"] and r["moved"] == 320, f"320 crews {str(r)[:200]}")
print(f"320 places: look {t1 - t0:.2f} s, send {t2 - t1:.2f} s")
check(t2 - t1 < 10, "fast enough")
print(f"sendall: {test_city.passed} checks passed")
