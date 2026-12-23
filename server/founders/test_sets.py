"""Founder sets (sets.sql): three sets, both ways to pay, once each, numbers, the arch and its consent.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/founders/test_sets.py

Runs server/packs/test_packs.py first (it builds the scratch database).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "packs"))
import test_packs
from test_packs import J, OK, R, S, bal, check, ex, fn, load, play, player, plot, psql, settle, skus, total

load(R("lanterns", "lanterns.sql"))
for n in ("ada", "bob2", "cass", "dov", "early"):
    player(n + "@x", n.title())
for _ in range(2):
    load(os.path.join(HERE, "sets.sql"))
test_packs.test_decor.passed = 0
F = lambda who=None, **k: fn("aquaterra_founders", who, **{"action": "founders", **k})
psql("INSERT INTO aquaterra_exchange_settings (key, value) VALUES ('deposit_address', '0x' || repeat('a', 40)) ON CONFLICT (key) DO NOTHING")
start = total()

# ------------------------------------------------------------------ off: nothing is sold
check(F()["founders"]["enabled"] is False, "off")
check(ex("ada", action="buy_card", pack=7)["error"] == "founder_closed", "off: no orders")
check("founder_friend" not in skus(play("ada", action="store_packs", v=178)), "off: not in the store")

psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'sets_enabled'")
load(os.path.join(HERE, "sets.sql"))

# ------------------------------------------------------------------ the arch: bought beside the sets, the name can go and come back
a = F("early")["founders"]
check(a["arch"] is None and a["archSet"]["open"] and a["archSet"]["eurCents"] == 999 and a["archSet"]["pack"] == 9, f"arch on sale {a}")
check("friends_arch" in skus(play("early", action="store_packs", v=178)) and "friends_arch" not in skus(play("early", action="store_packs", v=177)), "arch in the store, new apps only")
check(F("early", action="arch_sign", value=1)["error"] == "forbidden", "no name without the purchase")
check(F(None, action="arch_sign", value=1)["error"] == "session", "signed in only")
b = bal("early@x")
check(settle("early", sku="friends_arch", token="arch-" * 10, g=OK)["ok"] and bal("early@x") >= b + 1000, "arch bought")
r = F("early")
check(r["founders"]["arch"] == "agreed" and r["founders"]["tier"] == 0 and not r["founders"]["archSet"]["open"] and [x["name"] for x in r["friends"]] == ["Early"], f"carved {r}")
check(settle("early", sku="friends_arch", token="arcg-" * 10, g=OK)["error"] == "starter_used", "one arch per resident")
check(ex("early", action="buy_card", pack=9)["error"] == "founder_closed", "not on the site either")
check(F("early", action="arch_sign", value=0)["friends"] == [] and F("early")["founders"]["arch"] == "hidden", "taken off")
check(F("early", action="arch_sign", value=1)["founders"]["arch"] == "agreed", "and back")
o = ex("dov", action="buy_card", pack=9)
check(o["ok"] and o["order"]["amount"] == 999 and "Arch" in o["description"], f"{o}")
psql(f"UPDATE aquaterra_tide_orders SET provider_id = 'rev-a' WHERE id = {o['order']['id']}")
J("SELECT aquaterra_exchange_internal('{\"action\":\"card_settle\",\"providerId\":\"rev-a\",\"state\":\"completed\",\"amount\":999,\"currency\":\"EUR\"}'::jsonb)")
check([x["name"] for x in F()["friends"]] == ["Early", "Dov"] or [x["name"] for x in F()["friends"]] == ["Dov", "Early"], "both on the arch")
check(F("early")["founders"]["sets"][0]["open"], "the sets stay open")

# ------------------------------------------------------------------ Google Play
check("founder_friend" not in skus(play("ada", action="store_packs", v=173)), "old apps do not see the sets")
check({"founder_friend", "founding_citizen", "light_keeper"} <= set(skus(play("ada", action="store_packs", v=178))), "new apps do")
b = bal("ada@x")
r = settle("ada", sku="founder_friend", token="set-f" * 10, g=OK)
check(r["ok"] and bal("ada@x") >= b + 300, f"friend {r}")
check(settle("ada", sku="founder_friend", token="set-f" * 10, g=OK).get("already") is True, "the same payment once")
check(settle("ada", sku="founder_friend", token="set-g" * 10, g=OK)["error"] == "starter_used", "one per resident")
f = F("ada")["founders"]
check(f["tier"] == 1 and f["mine"] is None and [s["open"] for s in f["sets"]] == [False, True, True], f"tier 1 {f}")
check("founder_friend" not in skus(play("ada", action="store_packs", v=178)), "not offered again")
r = settle("ada", sku="light_keeper", token="set-k" * 10, g=OK)
check(r["ok"], f"keeper {r}")
f = F("ada")
check(f["founders"]["tier"] == 3 and f["founders"]["mine"] == 1 and not any(s["open"] for s in f["founders"]["sets"]), f"tier 3 with number {f['founders']}")
check(f["people"] == [{"name": "Ada", "handle": f["people"][0]["handle"], "tier": 3, "n": 1}], f"{f['people']}")
check("@" not in json.dumps(f["people"]) and "@x" not in json.dumps(f), "no emails")

# ------------------------------------------------------------------ the website
o = ex("bob2", action="buy_card", pack=5)
check(o["ok"] and o["order"]["amount"] == 1499 and "Founding Citizen" in o["description"], f"{o}")
psql(f"UPDATE aquaterra_tide_orders SET provider_id = 'rev-1' WHERE id = {o['order']['id']}")
J("SELECT aquaterra_exchange_internal('{\"action\":\"card_settle\",\"providerId\":\"rev-1\",\"state\":\"completed\",\"amount\":1499,\"currency\":\"EUR\"}'::jsonb)")
check(F("bob2")["founders"]["mine"] == 2 and F("bob2")["founders"]["tier"] == 2, "number 2")
check(ex("bob2", action="buy_card", pack=5)["error"] == "founder_closed" and ex("bob2", action="buy_card", pack=7)["error"] == "founder_closed", "not again, not lower")
o = ex("bob2", action="buy_card", pack=8)
check(o["ok"] and o["order"]["amount"] == 4999 and "Keeper" in o["description"], f"up is open {o}")
o = ex("cass", action="buy_card", pack=7)
check(o["ok"] and o["order"]["amount"] == 499 and "Friend" in o["description"], f"{o}")
o = ex("cass", action="buy_crypto", pack=8, coin="usdt")
check(o["ok"] and ex("cass", action="buy_crypto", pack=8, coin="usdt")["error"] == "founder_closed", f"one open crypto order {o}")
check(ex("cass", action="buy_card", pack=10)["error"] == "pack", "no pack 10")

# ------------------------------------------------------------------ numbers run out
psql("UPDATE aquaterra_exchange_params SET value = 2 WHERE key = 'founders_seats'")
check([s["open"] for s in F("dov")["founders"]["sets"]] == [True, False, False], "only the friend set is left")
check(settle("dov", sku="founding_citizen", token="set-d" * 10, g=OK)["ok"] and F("dov")["founders"]["tier"] == 2, "a paid purchase is never lost")
psql("UPDATE aquaterra_exchange_params SET value = 100 WHERE key = 'founders_seats'")

# ------------------------------------------------------------------ plates on the map
plot(2950, "Eta", "ada@x")
l = fn("aquaterra_lanterns", None, action="lantern_list")
check([2950, 3, "Ada"] in l["founders"], f"{l['founders']}")
check(total() == start, "no Tide from nowhere")
print("founder sets:", test_packs.test_decor.passed, "checks passed")
