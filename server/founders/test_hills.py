"""Expo Hills (hills.sql): sixteen more monuments, sold once each, kept apart from the ten that older apps know.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/founders/test_hills.py

Runs test_monuments.py first (it builds the scratch database).
"""
import os
import test_monuments
from test_monuments import F, HERE, M, OK, bal, check, ex, load, pay, play, psql, settle, skus, test_decor, total

for f in ("hills.sql", "hills.sql", "monuments.sql", "hills.sql"):
    load(os.path.join(HERE, f))
test_decor.passed = 0
start = total()
H = lambda who=None: {m["id"]: m for m in F(who)["hills"]}
mon = lambda v, who="ann1": {s for s in skus(play(who, action="store_packs", v=v)) if s.startswith("mon_")}
ids = "redgate turtle windmill pillar aqueduct bridge pagoda citadel noongate columns fivelotus rose gardens greatwall castle colossus".split()
cents = [499, 599, 999, 1299, 1499, 1799, 1999, 2999, 3499, 3999, 4499, 4999, 6999, 7999, 8999, 9999]

# ------------------------------------------------------------------ closed until the island is out
check(H() == {} and len(M(F())) == 10, "nothing of the island yet")
check(ex("ann1", action="buy_card", pack=21)["error"] == "founder_closed" and ex("ann1", action="buy_crypto", pack=36, coin="usdt")["error"] == "founder_closed", "no orders")
check(F("ann1", sku="mon_redgate")["error"] == "founder_closed" and not any(s[4:] in ids for s in mon(194)), "nor in the store")
check(ex("ann1", action="buy_card", pack=37)["ok"] is False, "no such pack")

# ------------------------------------------------------------------ on sale
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'hills_enabled'")
h = H()
check(list(h) == ids and [m["eurCents"] for m in h.values()] == cents and all(m["open"] and not m["sold"] for m in h.values()), "sixteen at the agreed prices")
check(all(m["tide"] == m["eurCents"] + 1 and m["usdtMicro"] == m["tide"] * 11000 for m in h.values()), "Tide and USDT as in the park")
check(len(M(F())) == 10 and not set(M(F())) & set(ids), "older apps get only the ten they know")
check(not any(s[4:] in ids for s in mon(193)) and sum(s[4:] in ids for s in mon(194)) == 16, "the store lists them from 194")

# ------------------------------------------------------------------ card
o = ex("ann1", action="buy_card", pack=36)
check(o["ok"] and o["order"]["amount"] == 9999 and o["description"].startswith("Colossus of the Harbour on Expo Hills"), f"{o}")
check(H("ben1")["colossus"]["held"] and ex("ben1", action="buy_card", pack=36)["error"] == "founder_closed" and F("ben1", sku="mon_colossus")["error"] == "founder_closed", "ben waits")
b = bal("ann1@x")
pay(o["order"]["id"], 9999)
c = H("ben1")["colossus"]
check(c["sold"] and c["name"] == "Ann1" and not c["open"] and not c["mine"] and H("ann1")["colossus"]["mine"] and bal("ann1@x") >= b + 10000, f"her name on the plate {c}")
check(ex("ben1", action="buy_card", pack=36)["error"] == "founder_closed" and ex("ann1", action="buy_card", pack=36)["error"] == "founder_closed" and "mon_colossus" not in mon(194, "ben1"), "never again")
check("@x" not in str(F("ben1")), "no emails")

# ------------------------------------------------------------------ Google Play, crypto, a payment too late
check(F("ben1", sku="mon_pagoda")["ok"] and ex("cid1", action="buy_card", pack=27)["error"] == "founder_closed", "held while Google Play takes the money")
check(settle("ben1", sku="mon_pagoda", token="ben-g" * 10, g=OK)["ok"] and H()["pagoda"]["name"] == "Ben1", "bought")
check(settle("cid1", sku="mon_pagoda", token="cid-g" * 10, g=OK)["error"] == "starter_used", "a second purchase is refused, Google refunds it")
o = ex("cid1", action="buy_crypto", pack=22, coin="usdt")
check(o["ok"] and ex("dee1", action="buy_card", pack=22)["error"] == "founder_closed", f"crypto holds {o}")
o1 = ex("cid1", action="buy_card", pack=21)["order"]["id"]
psql(f"UPDATE aquaterra_tide_orders SET created_at = now() - interval '2 hours' WHERE id = {o1}")
o2 = ex("dee1", action="buy_card", pack=21)["order"]["id"]
pay(o2, 499)
pay(o1, 499)
check(H()["redgate"]["name"] == "Dee1" and psql("SELECT count(*) FROM aquaterra_monument_late WHERE email = 'cid1@x' AND sku = 'mon_redgate'") == "1", "the first payment wins, the late one waits for a refund")

# ------------------------------------------------------------------ switched off again
psql("UPDATE aquaterra_exchange_params SET value = 0 WHERE key = 'hills_enabled'")
check(H()["colossus"]["name"] == "Ann1" and not any(m["open"] for m in H("dee1").values()) and M(F("dee1"))["steps"]["open"], "the names stay, the park sells on")
check(total() == start, "no Tide appears or is lost")
print(f"hills: {test_decor.passed} checks passed")
