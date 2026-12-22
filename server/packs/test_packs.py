"""Packs with things (packs.sql): a home in the Starter Pack, the Winter Pack, both ways to pay, once each.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/packs/test_packs.py

Runs server/decor/test_decor.py first (it builds the scratch database).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "decor"))
import test_decor
from test_decor import J, R, S, bal, call, check, lit, load, player, plot, psql

load(R("garage", "garage.sql"))
load(R("farm", "growth.sql"))
src = open(R("rewards", "rewards.sql")).read()
at = src.index("CREATE OR REPLACE FUNCTION aquaterra_reward_pay")
psql(src[at:src.index("END $fn$;", at) + 9])
for f in (("winter", "winter.sql"), ("landdrive", "landdrive.sql"), ("msstore", "msstore.sql"), ("promo", "promo.sql"),
          ("funnel", "funnel.sql"), ("play", "play.sql"), ("play", "starter.sql"), ("play", "play.sql"), ("founders", "founders.sql")):
    load(R(*f))
player("old@x", "Old")
psql("INSERT INTO aquaterra_store_purchases (account, sku, tide, token_hash, status, store, created_at) VALUES ('old@x', 'tide_starter', 2500, 'h', 'verified', 'play', now() - interval '1 day')")
for _ in range(2):
    # spend.sql is live since 2026-12-22, packs.sql comes after it
    load(os.path.join(HERE, "spend.sql"))
    load(os.path.join(HERE, "packs.sql"))
test_decor.passed = 0
total = lambda: int(psql("SELECT sum(balance) FROM aquaterra_wallets"))


def fn(name, who, **kw):
    if who:
        kw["session"] = S[who]
    return J(f"SELECT {name}({lit(json.dumps(kw))}::jsonb)")


play = lambda who, **k: fn("aquaterra_play", who, **k)
settle = lambda who, **k: fn("aquaterra_play_settle", who, **k)
ex = lambda who, **k: fn("aquaterra_exchange", who, **k)
build = lambda who, **k: fn("aquaterra_build", who, **k)
skus = lambda r: [p["sku"] for p in r["packs"]]
own = lambda who: sorted(x["item"] for x in call(who, action="decor")["me"]["owned"])
OK = {"purchaseState": 0, "consumptionState": 0, "orderId": "GPA.1"}
psql("UPDATE aquaterra_store_settings SET value = 1 WHERE key = 'play_enabled'")
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key IN ('card_enabled', 'crypto_enabled')")
psql("UPDATE aquaterra_winter SET starts_at = now() - interval '1 day', ends_at = now() + interval '1 day'")
psql("INSERT INTO aquaterra_tech_progress (realm, era, funded_at, done_at) SELECT r.realm, 2, now() - interval '1 year', now() - interval '1 day' FROM aquaterra_tech_realms r ON CONFLICT DO NOTHING")
for n in ("ivy", "jon", "kim", "lee"):
    player(n + "@x", n.title())
for i, n in enumerate(("ivy", "jon", "kim", "lee")):
    plot(2000 + 10 * i, "Eta", n + "@x")
    plot(2001 + 10 * i, "Eta", n + "@x")
start = total()

# ------------------------------------------------------------------ a home in the Starter Pack (Google Play)
check(build("ivy", action="build", plotId=2000, kind="cottage", design=0, replace=True)["error"] == "insufficient", "welcome Tide does not build")
check(build("ivy", action="me")["freeHome"] is False, "no home yet")
s = settle("ivy", sku="tide_starter", token="s" * 40, g=OK)
check(s["ok"] and s["tide"] == 2500, f"starter {s}")
settle("ivy", sku="tide_starter", token="s" * 40, g=OK)
check(psql("SELECT count(*) FROM aquaterra_home_vouchers WHERE email = 'ivy@x'") == "1", "one home")
me = build("ivy", action="me")
check(me["freeHome"] is True and "free" in me, "the home waits")
check(build("ivy", action="build", plotId=2010, kind="cottage", design=0)["error"] == "not_owner", "not on land of others")
check(build("ivy", action="build", plotId=2000, kind="cottage", design=0)["error"] == "occupied", "the starter home of the map is never cleared without asking")
check(build("ivy", action="me")["freeHome"] is True, "a refused build keeps the home")
b = bal("ivy@x")
r = build("ivy", action="build", plotId=2000, kind="cottage", design=0, replace=True)
check(r["ok"] and r["cost"] == 0 and r["permit"] == 0 and r["fee"] == 0 and bal("ivy@x") == b, f"free, also clearing the starter home {r}")
check(build("ivy", action="me")["freeHome"] is False, "used")
check(psql("SELECT plot_id FROM aquaterra_home_vouchers WHERE email = 'ivy@x'") == "2000", "on this plot")
b = bal("ivy@x")
r = build("ivy", action="sell", plotId=2000)
check(r["ok"] and r["refund"] == 0 and bal("ivy@x") == b, f"a free home sells for nothing {r}")
b = bal("ivy@x")
r = build("ivy", action="build", plotId=2000, kind="cottage", design=0)
check(r["ok"] and r["cost"] == 400 and r["permit"] == 40 and b - bal("ivy@x") == r["paid"] + 40, f"the second one costs as always {r}")
b = bal("ivy@x")
r = build("ivy", action="build", plotId=2001, kind="cottage", design=0, replace=True)
check(r["ok"] and r["fee"] == 20 and b - bal("ivy@x") == r["paid"] + 40 + 20, f"clearing costs as always {r}")

# ------------------------------------------------------------------ Store Tide pays for the world, never for residents (spend.sql)
eco = lambda who, **k: fn("aquaterra_economy", who, **k)
n = lambda sql: int(psql("SELECT " + sql))
player("mia@x", "Mia"); player("ned@x", "Ned", free=500)
plot(2050, "Eta", "mia@x"); plot(2060, "Eta", "ned@x")
check(settle("mia", sku="tide_1000", token="m" * 40, g=OK)["ok"] and n("aquaterra_store_locked('mia@x')") == 1000, "1,000 Store Tide")
check(n("aquaterra_world_free('mia@x')") == 1000 and n("aquaterra_arc_free('mia@x')") == 0, "for the world, not for others")
check(eco("mia", action="transfer", to="ned@x", amount=10)["ok"] is False, "it cannot be sent")
check(ex("mia", action="market_sell", tide=100, priceMicro=5000, address="0x" + "1" * 40)["ok"] is False, "nor sold")
base = n("aquaterra_locked_base('mia@x')")
check(call("mia", action="decorbuy", item="fountain")["ok"], "decor")
check(call("mia", action="boatbuy", item="dinghy").get("error") != "insufficient", "a boat")
r = build("mia", action="build", plotId=2050, kind="cottage", design=0, replace=True)
check(r["ok"], f"a home {r}")
sp = n("COALESCE(sum(amount), 0) FROM aquaterra_ledger WHERE from_account = 'mia@x'")
check(sp > 600 and n("aquaterra_store_locked('mia@x')") == 1000 - sp and n("aquaterra_locked_base('mia@x')") == base, "spent Store Tide is spent, welcome Tide stays for land")
psql("SELECT aquaterra_move('treasury', 'mia@x', 50, 'grant', NULL, 'Earned', NULL)")
check(n("aquaterra_arc_free('mia@x')") == 50, "earned Tide is free")
r = call("ned", action="designadd", item="flag", name="Ned flag", color="sky", price=300)
check(r["ok"], f"a design {r}")
did = r["design"]
check(call("mia", action="designbuy", id=did)["error"] == "insufficient", "Store Tide never pays a resident")
check(n("aquaterra_world_free('ned@x')") == n("aquaterra_arc_free('ned@x')"), "without packs nothing changes")

# website Starter Pack
o = ex("jon", action="buy_card", pack=4)
check(build("jon", action="me")["freeHome"] is False, "an unpaid order gives nothing")
psql(f"SELECT aquaterra_x_credit({o['order']['id']}, NULL)")
check(build("jon", action="me")["freeHome"] is True, "website: a home too")
psql("SELECT aquaterra_packs_fix('old@x')")
check(build("old", action="me")["freeHome"] is False, "packs bought before did not promise a home")

# ------------------------------------------------------------------ the Winter Pack
check("winter_pack" not in skus(play("kim", action="store_packs", v=173)), "off until the launch")
check(ex("kim", action="buy_card", pack=6)["error"] == "pack" and psql("SELECT aquaterra_winter_pack_json('kim@x') IS NULL") == "t", "website: off too")
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'winter_pack_enabled'")
check("winter_pack" not in skus(play("kim", action="store_packs")), "older apps do not list it")
check("winter_pack" in skus(play("kim", action="store_packs", v=173)) and "winter_pack" in skus(play(None, action="store_packs", v=173)), "listed")
check(play("kim", action="store_claim", sku="winter_pack", token="k" * 40)["next"] == "play_verify", "claim")
check(settle("kim", sku="winter_pack", token="k" * 40, g={"purchaseState": 2})["error"] == "pending" and own("kim") == [], "not paid, nothing given")
b = bal("kim@x")
s = settle("kim", sku="winter_pack", token="k" * 40, g=OK)
check(s["ok"] and bal("kim@x") == b + 300 and own("kim") == ["frostfir", "garlandarch"], f"winter {s} {own('kim')}")
settle("kim", sku="winter_pack", token="k" * 40, g=OK)
check(own("kim") == ["frostfir", "garlandarch"] and bal("kim@x") == b + 300, "once")
check("winter_pack" not in skus(play("kim", action="store_packs", v=173)), "gone from the list")
check(settle("kim", sku="winter_pack", token="q" * 40, g=OK)["error"] == "starter_used", "no second one")
check(ex("kim", action="buy_card", pack=6)["error"] == "starter_used" and J("SELECT aquaterra_winter_pack_json('kim@x')")["open"] is False, "not on the website either")
check(build("kim", action="me")["freeHome"] is False, "no home in the Winter Pack")
did = [x["id"] for x in call("kim", action="decor")["me"]["owned"]]
check(call("kim", action="decorplace", id=did[0], plotId=2020)["ok"], "it can be placed")
check(len(call("lee", action="decor")["items"]) == 12, "not in the decor shop")
for a in ({"action": "decorbuy", "item": "frostfir"}, {"action": "designadd", "item": "garlandarch", "name": "Arch", "color": "sky", "price": 900}):
    check(call("lee", **a)["error"] == "not_found", "not for Tide")

# website, with a failure while the things are given: the payment stands, the things come later
o = ex("lee", action="buy_card", pack=6)
check(o["ok"] and o["order"]["amount"] == 99, f"0.99 EUR {o}")
check("winter_pack" in skus(play("lee", action="store_packs", v=173)), "an unfinished card order does not block the app")
psql("ALTER TABLE aquaterra_packs_given ADD CONSTRAINT boom CHECK (email <> 'lee@x')")
b = bal("lee@x")
psql(f"SELECT aquaterra_x_credit({o['order']['id']}, NULL)")
check(bal("lee@x") == b + 300 and own("lee") == [], "the payment stands")
psql("ALTER TABLE aquaterra_packs_given DROP CONSTRAINT boom")
check(psql("SELECT aquaterra_packs_fix('lee@x')") == "1" and own("lee") == ["frostfir", "garlandarch"], "given later")
check(psql("SELECT aquaterra_packs_fix('lee@x')") == "0", "once")

# the end of the holidays
psql("UPDATE aquaterra_winter SET ends_at = now()")
check("winter_pack" not in skus(play("jon", action="store_packs", v=173)) and ex("jon", action="buy_card", pack=6)["error"] == "pack", "over")
check(settle("jon", sku="winter_pack", token="z" * 40, g=OK)["ok"] and "frostfir" in own("jon"), "paid in the last minute: still given")
check(ex("jon", action="buy_card", pack=1)["ok"], "other packs sell as before")
check(total() == start, "no Tide made or lost")
print(f"packs: {test_decor.passed} checks passed")
