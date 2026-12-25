"""Expo Park (monuments.sql): ten monuments, one of each, both ways to pay, holds, late payments, single sets.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/founders/test_monuments.py

Runs server/plus/test_plus.py first (it builds the scratch database).
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "plus"))
import test_plus
from test_packs import J, OK, bal, check, ex, fn, load, play, player, psql, settle, skus, total, test_decor

for n in ("holly", "ann1", "ben1", "cid1", "dee1"):
    player(n + "@x", n.title())
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'sets_enabled'")
psql("UPDATE aquaterra_store_settings SET value = 1000 WHERE key = 'store_daily_claims'")
F = lambda who=None, **k: fn("aquaterra_founders", who, action="founders", **k)
check(settle("holly", sku="founding_citizen", token="hol-c" * 10, g=OK)["ok"] and settle("holly", sku="friends_arch", token="hol-a" * 10, g=OK)["ok"], "as in the live world")
for _ in range(2):
    load(os.path.join(HERE, "monuments.sql"))
test_decor.passed = 0
start = total()
M = lambda r: {m["id"]: m for m in r["monuments"]}
pay = lambda oid, cents: (psql(f"UPDATE aquaterra_tide_orders SET provider_id = 'mon-{oid}' WHERE id = {oid}"),
    J(f"SELECT aquaterra_exchange_internal('{{\"action\":\"card_settle\",\"providerId\":\"mon-{oid}\",\"state\":\"completed\",\"amount\":{cents},\"currency\":\"EUR\"}}'::jsonb)"))

# ------------------------------------------------------------------ the sets of today
s = {x["tier"]: x for x in F("ann1")["founders"]["sets"]}
arch = F("ann1")["founders"]["archSet"]
check(s[1]["sold"] and not s[1]["open"] and arch["sold"] and not arch["open"], "Friend and the arch are gone")
check(not s[2]["sold"] and s[2]["open"] and s[2]["single"] is False, "seats stay on sale")
check(s[3]["open"] and s[3]["single"] and not s[3]["sold"], "one Keeper left")
check(F()["founders"]["archSet"]["open"] is False and F()["founders"]["sets"][2]["open"], "guests see the same")
for p in (7, 9):
    check(ex("ann1", action="buy_card", pack=p)["error"] == "founder_closed" and ex("ann1", action="buy_crypto", pack=p, coin="usdt")["error"] == "founder_closed", f"pack {p} closed")
check("friends_arch" not in skus(play("ann1", action="store_packs", v=178)), "not in the store")
check(settle("ann1", sku="friends_arch", token="ann-a" * 10, g=OK)["error"] == "starter_used", "a second arch is refused, Google refunds")
check(F("holly", )["founders"]["arch"] == "agreed", "the owner keeps the arch")
psql("UPDATE aquaterra_exchange_params SET value = 0 WHERE key = 'set_single_1'")
check(F("ann1")["founders"]["sets"][0]["open"], "the switch opens Friend again")
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'set_single_1'")

# ------------------------------------------------------------------ on sale
m = M(F())
check(len(m) == 10 and all(x["open"] and not x["sold"] and x["name"] is None for x in m.values()), "ten on sale")
check(min(x["eurCents"] for x in m.values()) == 449 and len({x["eurCents"] for x in m.values()}) == 10, "from 4.49")
check(not any(k.startswith("mon_") for k in skus(play("ann1", action="store_packs", v=191))), "old apps do not see them")
check(sum(k.startswith("mon_") for k in skus(play("ann1", action="store_packs", v=192))) == 10, "new apps do")
check(ex("ann1", action="buy_card", pack=21)["ok"] is False and ex("ann1", action="buy_card", pack=0)["error"] == "pack", "no such packs")
check(ex("ann1", action="buy_card", pack=1)["ok"], "Tide sells as before")

# ------------------------------------------------------------------ card: held for an hour, sold once
o = ex("ann1", action="buy_card", pack=19)
check(o["ok"] and o["order"]["amount"] == 1999 and o["description"].startswith("Great Pyramid in Expo Park"), f"{o}")
check(M(F("ben1"))["pyramid"]["held"] and not M(F("ben1"))["pyramid"]["open"] and M(F("ann1"))["pyramid"]["open"], "held for ann")
check(ex("ben1", action="buy_card", pack=19)["error"] == "founder_closed", "ben waits")
check(F("ben1", sku="mon_pyramid")["error"] == "founder_closed", "also in the app")
check(settle("ben1", sku="mon_pyramid", token="ben-p" * 10, g=OK)["error"] == "starter_used", "and a purchase there is refunded")
b = bal("ann1@x")
pay(o["order"]["id"], 1999)
p = M(F("ben1"))["pyramid"]
check(p["sold"] and p["name"] == "Ann1" and not p["open"] and not p["mine"] and M(F("ann1"))["pyramid"]["mine"] and bal("ann1@x") >= b + 2000, f"hers {p}")
check(ex("ann1", action="buy_card", pack=19)["error"] == "founder_closed", "never again")
check("mon_pyramid" not in skus(play("cid1", action="store_packs", v=192)), "nor in the store")
check("@x" not in str(F("ben1")), "no emails")

# ------------------------------------------------------------------ Google Play with a hold
check(F(None, sku="mon_spire")["error"] == "founder_closed", "guests hold nothing")
check(F("ben1", sku="mon_spire")["ok"] and ex("cid1", action="buy_card", pack=20)["error"] == "founder_closed", "ben holds it")
check(F("ben1", sku="mon_lace")["ok"] and M(F("cid1"))["spire"]["open"], "one hold each")
check(F("ben1", sku="mon_spire")["ok"] and settle("ben1", sku="mon_spire", token="ben-s" * 10, g=OK)["ok"], "bought")
check(M(F())["spire"]["name"] == "Ben1" and settle("ben1", sku="mon_spire", token="ben-s" * 10, g=OK).get("already") is True, "once per payment")
psql("INSERT INTO aquaterra_one_holds VALUES ('mon_lace', 'ben1@x', now() - interval '1 second') ON CONFLICT (sku) DO UPDATE SET until = EXCLUDED.until")
check(M(F("cid1"))["lace"]["open"], "a hold ends")

# ------------------------------------------------------------------ paid too late
o1 = ex("cid1", action="buy_card", pack=11)["order"]["id"]
psql(f"UPDATE aquaterra_tide_orders SET created_at = now() - interval '2 hours' WHERE id = {o1}")
o2 = ex("dee1", action="buy_card", pack=11)
check(o2["ok"], "free again after an hour")
pay(o2["order"]["id"], 449)
pay(o1, 449)
pay(o1, 449)
check(M(F())["stones"]["name"] == "Dee1", "the first payment wins")
check(psql("SELECT count(*) FROM aquaterra_monument_late WHERE email = 'cid1@x' AND sku = 'mon_stones'") == "1", "the late one waits for a refund")
check(psql("SELECT count(*) FROM aquaterra_notices WHERE email = 'cid1@x' AND kind = 'monument'") == "1", "and knows it, once")

# ------------------------------------------------------------------ crypto, and the last Keeper
o = ex("cid1", action="buy_crypto", pack=12, coin="usdt")
check(o["ok"] and ex("dee1", action="buy_card", pack=12)["error"] == "founder_closed" and ex("cid1", action="buy_card", pack=12)["error"] == "founder_closed", f"crypto holds {o}")
ex("cid1", action="cancel", id=o["order"]["id"])
check(M(F("dee1"))["guardians"]["open"], "cancelled, free")
check(ex("dee1", action="buy_card", pack=8)["ok"] and ex("cid1", action="buy_card", pack=8)["error"] == "founder_closed", "the Keeper is held")
psql("UPDATE aquaterra_exchange_params SET value = 0 WHERE key = 'monuments_enabled'")
check(not any(x["open"] for x in M(F("dee1")).values()) and M(F())["spire"]["sold"], "switched off")
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'monuments_enabled'")
check(total() == start, "no Tide appears or is lost")
print(f"monuments: {test_decor.passed} checks passed")
