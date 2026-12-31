"""100 Founders of 2027 (hundred.sql): numbers, holds, late payments, refunds, gifts for everyone.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/founders/test_hundred.py

Runs test_hills.py first (it builds the scratch database).
"""
import os, subprocess
import test_hills
from test_monuments import F, HERE, OK, bal, check, ex, load, pay, player, psql, settle, test_decor, total
from test_packs import own, plot, call

load(os.path.join(HERE, "hundred.sql"))
load(os.path.join(HERE, "hundred.sql"))
test_decor.passed = 0
psql("UPDATE aquaterra_store_settings SET value = 100000000 WHERE key = 'store_daily_tide'")
psql("UPDATE aquaterra_exchange_params SET value = 100000000 WHERE key IN ('card_daily_limit_cents', 'pack_daily_limit')")
for n in ("una", "vic", "wes", "xan"):
    player(n + "@x", n.title())
start = total()
H = lambda who=None: F(who)["hundred"]
q = lambda s: int(psql(s))
when = lambda a, b: psql(f"UPDATE aquaterra_hundred SET starts_at = now() + interval '{a}', ends_at = now() + interval '{b}', gifts_until = now() + interval '30 days'")
buy = lambda who: ex(who, action="buy_card", pack=3)

# ------------------------------------------------------------------ the real dates, then before the start
check(psql("SELECT starts_at AT TIME ZONE 'Europe/Sofia' || ' ' || ends_at AT TIME ZONE 'Europe/Sofia' FROM aquaterra_hundred") == "2027-01-01 00:00:00 2027-01-11 00:00:00", "ten days by Sofia time")
when("1 hour", "10 days")
o = buy("una")
check(o["ok"] and o["order"]["amount"] == 7999, f"the pack sells as always {o}")
pay(o["order"]["id"], 7999)
h = H("una")
check(not h["open"] and h["sold"] == 0 and h["wall"] == [] and h["seats"] == 100 and h["eurCents"] == 7999 and h["tide"] == 25000, f"nothing before the first day {h}")
check(F("una", sku="tide_25000")["error"] == "founder_closed", "no number kept before the start")

# ------------------------------------------------------------------ on sale: card
psql("UPDATE aquaterra_tide_orders SET created_at = now() - interval '2 hours' WHERE pack = 3")
when("-1 hour", "10 days")
check(H()["open"] and H("una")["sold"] == 0, "open; what was bought before does not count")
b = bal("una@x")
o = buy("una")
check(q("SELECT aquaterra_hundred_free('vic@x')") == 99 and q("SELECT aquaterra_hundred_free('una@x')") == 100, "a number is kept while una pays")
pay(o["order"]["id"], 7999)
pay(o["order"]["id"], 7999)
h = H("una")
check(h["sold"] == 1 and h["wall"][0]["n"] == 1 and h["wall"][0]["name"] == "Una" and h["wall"][0]["mine"] and h["wall"][0]["decorId"], f"number one, once {h}")
check(bal("una@x") >= b + 25000 and own("una") == ["goldlight"], "Tide and one lighthouse")
g = H("vic")
check(not g["wall"][0]["mine"] and g["wall"][0]["decorId"] is None and "@x" not in str(F("vic")), "others see the name, no emails")
other = ex("una", action="buy_card", pack=2)
pay(other["order"]["id"], other["order"]["amount"])
check(H()["sold"] == 1, "only the big pack counts")

# ------------------------------------------------------------------ on the plot, seen by all
plot(9100, "Eta", "una@x")
d = h["wall"][0]["decorId"]
check(call("una", action="decorplace", id=d, plotId=9100)["ok"], "placed like any decoration")
check(H()["wall"][0]["plotId"] == 9100, "the map knows where it stands")

# ------------------------------------------------------------------ Google Play
check(F("vic", sku="tide_25000")["ok"] and q("SELECT aquaterra_hundred_free('wes@x')") == 98, "kept for 15 minutes")
check(F(None, sku="tide_25000")["error"] == "founder_closed", "guests keep nothing")
check(settle("vic", sku="tide_25000", token="vic-a" * 10, g=OK)["ok"] and settle("vic", sku="tide_25000", token="vic-a" * 10, g=OK).get("already"), "bought")
check([w["name"] for w in H()["wall"]] == ["Una", "Vic"] and q("SELECT count(*) FROM aquaterra_hundred_promised WHERE ref LIKE 'play:%'") == 0, "number two, the hold is over")
check(settle("vic", sku="tide_25000", token="vic-b" * 10, g=OK)["ok"] and [w["n"] for w in H("vic")["wall"] if w["mine"]] == [2, 3], "a second pack, a second number")

# ------------------------------------------------------------------ refund
psql("UPDATE aquaterra_store_purchases SET status = 'rejected' WHERE id = (SELECT substr(ref, 6)::bigint FROM aquaterra_hundred_wall WHERE n = 2)")
check([w["n"] for w in H("vic")["wall"]] == [1, 3] and own("vic") == ["goldlight"], "the number is free again and does not come back by itself")

# ------------------------------------------------------------------ goals
fill = lambda upto: psql(f"INSERT INTO aquaterra_hundred_wall (n, ref, email) SELECT g, 'test:' || g, 'xan@x' FROM generate_series(1, {upto}) g ON CONFLICT DO NOTHING; SELECT aquaterra_hundred_goal()")
fill(9)
check(not any(x["reached"] for x in H()["goals"]), "nine")
o = buy("wes")
pay(o["order"]["id"], 7999)
check(H()["sold"] == 10 and [x["reached"] for x in H()["goals"]] == [True, False, False] and H()["wall"][9]["name"] == "Wes", "ten: fireworks")
psql("SELECT aquaterra_hundred_revoke(10)")
check(H()["sold"] == 9 and H()["goals"][0]["reached"], "a goal stays reached")
fill(53)
for _ in range(2):
    H("ben1")
check([own("ben1").count(k) for k in ("goldlantern", "dawnstar", "goldlight")] == [1, 1, 0], "everyone gets the gifts once")

# ------------------------------------------------------------------ the last one, both at once
fill(99)
a, c = buy("vic"), buy("wes")
check(H()["open"] is False and H("vic")["open"], "the last number is kept for vic")
pay(a["order"]["id"], 7999)
pay(c["order"]["id"], 7999)
h = H("vic")
check(h["sold"] == 100 and h["wall"][99]["name"] == "Vic" and not h["open"], "a hundred")
check(q("SELECT count(*) FROM aquaterra_hundred_late WHERE email = 'wes@x'") == 1 and q("SELECT count(*) FROM aquaterra_notices WHERE email = 'wes@x' AND kind = 'monument'") == 0, "wes was not promised a number")
check(buy("wes")["ok"], "the pack itself stays on sale")
# promised, but the payment came after the hour
psql("SELECT aquaterra_hundred_revoke(100)")
s = buy("xan")["order"]["id"]
psql(f"UPDATE aquaterra_hundred_promised SET until = now() WHERE ref = 'order:{s}'")
z = buy("vic")["order"]["id"]
pay(z, 7999)
pay(s, 7999)
check(H()["sold"] == 100 and q("SELECT count(*) FROM aquaterra_notices WHERE email = 'xan@x' AND kind = 'monument'") == 1, "xan is told about the refund")

# ------------------------------------------------------------------ a rush for the last five numbers
psql("SELECT aquaterra_hundred_revoke(n) FROM generate_series(96, 100) n")
psql("DELETE FROM aquaterra_hundred_promised")
ids = psql("INSERT INTO aquaterra_tide_orders (account, method, pack, tide, amount, currency, status, expires_at) SELECT 'una@x', 'card', 3, 25000, 7999, 'EUR', 'pending', now() + interval '1 day' FROM generate_series(1, 12) RETURNING id").split()
env = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-qtA", "-d", psql("SELECT current_database()"), "-c"]
for p in [subprocess.Popen(env + [f"UPDATE aquaterra_tide_orders SET status = 'credited' WHERE id = {i}"]) for i in ids]:
    p.wait()
check(H()["sold"] == 100 and q("SELECT count(*) FROM aquaterra_hundred_late WHERE email = 'una@x'") == 7, "never more than a hundred")

# ------------------------------------------------------------------ over
psql("SELECT aquaterra_hundred_revoke(100)")
o = buy("una")["order"]["id"]
when("-11 days", "-1 second")
pay(o, 7999)
check(H("una")["sold"] == 100, "ordered in time, paid a little later")
psql("SELECT aquaterra_hundred_revoke(100)")
o = buy("una")["order"]["id"]
pay(o, 7999)
check(H("una")["sold"] == 99 and not H("una")["open"], "after the last day it is an ordinary pack")
check(total() == start, "no Tide appears or is lost")
print(f"hundred: {test_decor.passed} checks passed")
