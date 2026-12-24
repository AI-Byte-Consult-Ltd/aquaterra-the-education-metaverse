"""The guest fee for the owner of the land (visits.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=server/economy/economy.sql python3 server/travel/test_visits.py

Runs server/travel/test_travel.py first (it builds the scratch database).
"""
import os
import test_travel as T
from test_travel import bal, load, player, psql, sample, travel_, did, check

HERE = os.path.dirname(os.path.abspath(__file__))
if psql("SELECT to_regprocedure('aquaterra_arc_free(text)') IS NULL") == "t":
    psql("""CREATE FUNCTION aquaterra_arc_free(e text) RETURNS bigint LANGUAGE sql STABLE AS $f$
      SELECT greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = e), 0) - aquaterra_locked(e))::bigint $f$""")
for _ in range(2):
    load(os.path.join(HERE, "visits.sql"))
T.passed = 0

# four dry plots of one town: two of Olga, one of Vera, one of the state
d = next(d for d in {p[2] for p in sample} if sum(p[2] == d and p not in T.extra for p in sample) >= 3 and d in did)
a, b, c = [p[0] for p in sample if p[2] == d and p not in T.extra][:3]
for n in ("Olga", "Vera", "Newt"):
    player(n.lower() + "@x", n)
    psql(f"SELECT aquaterra_player_where('{n.lower()}@x')")
    psql(f"UPDATE aquaterra_locations SET district_id = {did[d]}, spot = 'centre', plot_id = NULL, x = c.cx, y = c.cy FROM aquaterra_districts c WHERE c.id = {did[d]} AND email = '{n.lower()}@x'")
    psql(f"INSERT INTO aquaterra_wallets (account) VALUES ('{n.lower()}@x') ON CONFLICT DO NOTHING")
psql(f"DELETE FROM aquaterra_plot_owners WHERE plot_id IN ({a}, {b}, {c})")
psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at, income_from) VALUES ({a}, 'olga@x', 100, now(), now()), ({b}, 'olga@x', 100, now(), now()), ({c}, 'vera@x', 100, now(), now())")
psql("SELECT aquaterra_move('treasury', 'vera@x', 100, 'reward', NULL, 'test', 'vera@x'); SELECT aquaterra_move('treasury', 'newt@x', 1000, 'welcome', NULL, 'Welcome', NULL)")
go = lambda who, pid: travel_(who, action="go", legs=[{"mode": "walk", "plot": pid}])

check(travel_("Vera", action="network")["visit"]["fee"] == 0, "free until the owner sets a fee")
r = go("Vera", a)
check(r["ok"] and r["visitFee"] == 0 and psql("SELECT count(*) FROM aquaterra_plot_visits") == "0", "and nobody pays")
go("Vera", c)
psql("UPDATE aquaterra_gov_params SET value = 5 WHERE key = 'visit_fee'")
load(os.path.join(HERE, "visits.sql"))
check(psql("SELECT value::int FROM aquaterra_gov_params WHERE key = 'visit_fee'") == "5", "a voted value stays when the file runs again")
net = travel_("Vera", action="network")
check(net["visit"] == {"fee": 5, "free": 100, "paid": [], "max": 20, "own": {}}, f"the guest sees the fee first {net.get('visit')}")
check(travel_(None, action="network")["visit"]["free"] is None, "a visitor without a session sees the fee only")
o, v, s = bal("olga@x"), bal("vera@x"), bal("state:treasury")
r = go("Vera", a)
check(r["ok"] and r["visitFee"] == 5 and r["fare"] == 0, f"arrived and paid {r}")
check(v - bal("vera@x") == 5 and bal("olga@x") - o == 4 and bal("state:treasury") - s == 1 and r["balance"] == bal("vera@x"), "4 to the owner, 1 travel tax")
check(psql("SELECT kind || amount FROM aquaterra_ledger WHERE ref = 'travel:visit'") == "fare4", "booked")
check(travel_("Vera", action="network")["visit"]["paid"] == [a], "paid today")
check(go("Vera", b)["visitFee"] == 5 and go("Vera", a)["visitFee"] == 0, "another plot costs, coming back does not")
psql("UPDATE aquaterra_plot_visits SET paid_at = now() - interval '25 hours'")
check(go("Vera", a)["visitFee"] == 5, "a day later it is due again")
check(go("Vera", c)["visitFee"] == 0, "home is free")
o, n = bal("olga@x"), bal("newt@x")
r = go("Newt", a)
check(r["ok"] and r["visitFee"] == 0 and bal("newt@x") == n and bal("olga@x") == o, "welcome TIDE is never taken")
psql(f"UPDATE aquaterra_plot_owners SET owner = 'state:treasury' WHERE plot_id = {b}")
psql("DELETE FROM aquaterra_plot_visits")
check(go("Vera", b)["visitFee"] == 0, "land of the state is free")
psql("UPDATE aquaterra_gov_params SET value = 0 WHERE key = 'visit_fee'")
check(go("Vera", a)["visitFee"] == 0, "the law can switch it off")
psql("UPDATE aquaterra_gov_params SET value = 1 WHERE key = 'visit_fee'")
o = bal("olga@x")
check(go("Vera", c)["ok"] and go("Vera", a)["visitFee"] == 1, "one TIDE")
psql("UPDATE aquaterra_gov_params SET value = 5 WHERE key = 'visit_fee'")

# the owner sets the fee of a plot, 0 to 20
import json
def setfee(who, pid, units):
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) SELECT encode(sha256(convert_to('fee{who}', 'UTF8')), 'hex'), '{who}@x', now() + interval '1 day' ON CONFLICT DO NOTHING")
    return json.loads(psql(f"SELECT aquaterra_guestfee('{json.dumps(dict(action='guestfee', session='fee' + who, plotId=str(pid), units=str(units)))}'::jsonb)"))
reset = lambda: psql("DELETE FROM aquaterra_plot_visits; UPDATE aquaterra_plot_guest_fees SET set_at = now() - interval '16 minutes'")
psql("SELECT aquaterra_move('treasury', 'vera@x', 200, 'reward', NULL, 'test', 'vera@x')")
check(setfee("vera", a, 3)["error"] == "not_owner", "only the owner sets it")
check(setfee("olga", a, 21)["error"] == "price" and setfee("olga", a, "-1")["error"] == "price" and setfee("olga", a, "1.5")["error"] == "price", "0 to 20, whole TIDE")
check(json.loads(psql("SELECT aquaterra_guestfee('{}'::jsonb)"))["error"] == "session", "a session is needed")
reset(); go("Vera", c)
check(setfee("olga", a, 20)["fee"] == 20 and travel_("Vera", action="network")["visit"]["own"] == {str(a): 20}, "guests see the new fee at once")
check(go("Vera", a)["visitFee"] == 5, "a raise is charged after 15 minutes")
setfee("olga", a, 20); psql("DELETE FROM aquaterra_plot_visits"); go("Vera", c)
check(go("Vera", a)["visitFee"] == 5, "setting it twice does not skip the 15 minutes")
reset(); go("Vera", c); o, s = bal("olga@x"), bal("state:treasury")
check(go("Vera", a)["visitFee"] == 20 and bal("olga@x") - o == 18 and bal("state:treasury") - s == 2, "20: 18 to the owner, 2 tax")
setfee("olga", a, 2); psql("DELETE FROM aquaterra_plot_visits"); go("Vera", c); o = bal("olga@x")
check(go("Vera", a)["visitFee"] == 2 and bal("olga@x") - o == 2, "a lower fee counts at once, a small one goes to the owner")
setfee("olga", a, 0); psql("DELETE FROM aquaterra_plot_visits"); go("Vera", c)
check(go("Vera", a)["visitFee"] == 0 and psql("SELECT count(*) FROM aquaterra_plot_visits") == "0", "0 is free")
setfee("olga", a, 20); reset(); psql("UPDATE aquaterra_gov_params SET value = 0 WHERE key = 'visit_fee_max'"); go("Vera", c)
check(go("Vera", a)["visitFee"] == 0, "the law switches every fee off")
psql("UPDATE aquaterra_gov_params SET value = 20 WHERE key = 'visit_fee_max'; UPDATE aquaterra_gov_params SET value = 0 WHERE key = 'visit_fee'")
go("Vera", c); check(go("Vera", a)["visitFee"] == 20, "only the plot with a fee costs")
psql("DELETE FROM aquaterra_plot_visits")
psql(f"UPDATE aquaterra_plot_owners SET owner = 'newt@x' WHERE plot_id = {a}"); go("Vera", c)
check(go("Vera", a)["visitFee"] == 0 and travel_("Vera", action="network")["visit"]["own"] == {}, "with a new owner it is free again")
print(f"OK: {T.passed} checks passed")
