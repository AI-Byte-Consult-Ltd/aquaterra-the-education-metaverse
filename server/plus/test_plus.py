"""Resident+ (plus.sql): the subscription of the app, 30 days on the website, what it gives and what stays after it.

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/plus/test_plus.py

Runs server/packs/test_packs.py first (it builds the scratch database).
"""
import json, os, sys
from datetime import datetime, timedelta, timezone
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "packs"))
import test_packs
from test_packs import J, R, S, bal, check, ex, fn, load, own, player, plot, psql, total

psql("ALTER TABLE aquaterra_plots ADD COLUMN IF NOT EXISTS ax int, ADD COLUMN IF NOT EXISTS ay int, ADD COLUMN IF NOT EXISTS isle int DEFAULT 0")
for f in (("lanterns", "lanterns.sql"), ("founders", "sets.sql"), ("agency", "resale.sql"), ("forage", "forage.sql"), ("storage", "storage.sql"),
          ("social", "social.sql"), ("residents", "residents.sql")):
    load(R(*f))
for _ in range(2):
    load(os.path.join(HERE, "plus.sql"))
test_packs.test_decor.passed = 0
for n in ("pia", "quin", "rob", "sue"):
    player(n + "@x", n.title())
plot(3300, "Eta", "pia@x")
start = total()
plus = lambda who=None, a="plus", **k: fn("aquaterra_plus", who, action=a, **k)
psql("UPDATE aquaterra_exchange_params SET value = 1000000 WHERE key = 'card_daily_limit_cents'")
psql("INSERT INTO aquaterra_exchange_settings (key, value) VALUES ('deposit_address', '0x' || repeat('a', 40)) ON CONFLICT (key) DO NOTHING")
TOK = {n: (n + "-token-") * 5 for n in ("pia", "quin", "rob", "sue")}


def google(days, state="ACTIVE", auto=True, ack=True, product="resident_plus"):
    end = datetime.now(timezone.utc) + timedelta(days=days)
    return {"subscriptionState": "SUBSCRIPTION_STATE_" + state, "startTime": "2026-12-01T00:00:00Z", "latestOrderId": "GPA.7",
            "acknowledgementState": "ACKNOWLEDGEMENT_STATE_" + ("PENDING" if ack else "ACKNOWLEDGED"),
            "lineItems": [{"productId": product, "expiryTime": end.isoformat(), "autoRenewingPlan": {"autoRenewEnabled": auto}}]}


settle = lambda who, g, tok=None, session=True: fn("aquaterra_plus_settle", who if session else None, token=TOK[tok or who], g=g)
space = lambda who: int(psql(f"SELECT aquaterra_storage_space('{who}@x')"))
due = lambda: psql("SELECT count(*) FROM aquaterra_plus_due()")

# off
v = plus()["plus"]
check(v["enabled"] is False and v["eurCents"] == 199 and v["units"] == 5000 and len(v["months"]) == 3, f"off, but visible {v}")
check(ex("pia", action="buy_card", pack=10)["error"] == "plus_closed", "not sold yet")
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'plus_enabled'")
check(plus("pia")["plus"]["open"] and not plus("pia")["plus"]["active"], "on sale")
check(plus("pia", "plus_color", color="rose")["error"] == "forbidden", "no colour without it")
base = space("pia")

# the website: 30 days
check(ex("pia", action="buy_crypto", pack=10, coin="usdt")["error"] == "pack", "card only")


def pay(who, ref):
    o = ex(who, action="buy_card", pack=10)
    check(o["ok"] and o["order"]["amount"] == 199 and o["order"]["tide"] == 0 and "Resident+" in o["description"], f"order {o}")
    psql(f"UPDATE aquaterra_tide_orders SET provider_id = '{ref}' WHERE id = {o['order']['id']}")
    return J("SELECT aquaterra_exchange_internal('" + json.dumps({"action": "card_settle", "providerId": ref, "state": "completed", "amount": 199, "currency": "EUR"}) + "'::jsonb)")


b = bal("pia@x")
check(pay("pia", "plus-1")["order"]["status"] == "credited" and bal("pia@x") == b, "paid, no Tide")
v = plus("pia")["plus"]
check(v["active"] and not v["auto"] and not v["open"] and len(v["got"]) == 1 and v["color"] == "gold", f"runs {v}")
first = v["got"][0]
check(own("pia").count(first) == 1, "the decoration is mine")
check(space("pia") == base + 5000 and space("quin") == base, "more space for the subscriber only")
check(plus("pia")["plus"]["got"] == [first], "one decoration a month")
check(ex("pia", action="buy_card", pack=10)["error"] == "plus_closed", "not twice at once")
check(plus("pia", "plus_color", color="teal")["plus"]["color"] == "teal", "teal")
check(plus("pia", "plus_color", color="none")["plus"]["color"] is None, "or none")
check(plus("pia", "plus_color", color="red;")["error"] == "invalid", "only known colours")
plus("pia", "plus_color", color="teal")
psql("INSERT INTO aquaterra_chat (room, email, msg) VALUES ('city', 'pia@x', 'hello'), ('city', 'quin@x', 'hi')")
room = {m["name"].split()[0]: m["color"] for m in J("SELECT aquaterra_social_room('city', NULL)")}
check(room["Pia"] == "teal" and room["Quin"] is None, f"the chat shows the colour {room}")

# longer: 30 days after the end, another decoration
psql("UPDATE aquaterra_plus_subs SET ends_at = now() + interval '3 days' WHERE email = 'pia@x'")
check(plus("pia")["plus"]["open"], "open again in the last week")
pay("pia", "plus-2")
v = plus("pia")["plus"]
days = (datetime.fromisoformat(v["until"]) - datetime.now(timezone.utc)).total_seconds() / 86400
check(32.9 < days < 33.1 and len(set(v["got"])) == 2, f"added at the end {days} {v['got']}")

# the end: colour goes, things stay, space stays 21 days
psql("UPDATE aquaterra_plus_subs SET ends_at = now() - interval '20 days' WHERE email = 'pia@x'")
v = plus("pia")["plus"]
check(not v["active"] and v["color"] is None and len(own("pia")) >= 2 and space("pia") == base + 5000, "over: things and space stay")
psql("UPDATE aquaterra_plus_subs SET ends_at = now() - interval '22 days' WHERE email = 'pia@x'")
check(space("pia") == base, "then the usual space")

# Google Play
c = plus("quin", "plus_claim", token=TOK["quin"])
check(c["next"] == "plus_verify", f"ask Google {c}")
check(plus("quin", "plus_claim", token="x")["error"] == "token", "a real token")
check(plus(None, "plus_claim", token=TOK["quin"])["error"] == "session", "signed in only")
check(settle("quin", {})["error"] == "verify_unavailable" and not plus("quin")["plus"]["active"], "no answer, nothing given")
check(settle("quin", google(30, "PENDING"))["error"] == "pending", "not paid yet")
check(settle("quin", google(30, product="tide_1000"))["error"] == "token", "another product")
r = settle("quin", google(30))
check(r["ok"] and r["ack"] and r["plus"]["active"] and r["plus"]["auto"] and len(r["plus"]["got"]) == 1, f"subscribed {r}")
check(settle("quin", google(30, ack=False))["ack"] is False and len(plus("quin")["plus"]["got"]) == 1, "the same month once")
check("next" not in plus("quin", "plus_claim", token=TOK["quin"]), "known and fresh: Google is not asked again")
check(plus("rob", "plus_claim", token=TOK["quin"])["error"] == "token" and settle("rob", google(30), tok="quin")["error"] == "token", "not with the token of another resident")
check(ex("quin", action="buy_card", pack=10)["error"] == "plus_closed", "no website order beside a running subscription")
check(fn("aquaterra_plus_settle", None, token=TOK["sue"], g=google(30))["error"] == "token", "the hourly look knows only known tokens")

# renewals
check(due() == "0", "nothing due")
psql("UPDATE aquaterra_plus_subs SET ends_at = now() - interval '5 minutes', checked_at = now() - interval '1 hour' WHERE email = 'quin@x'")
psql("UPDATE aquaterra_plus_gifts SET period = period - 31 WHERE email = 'quin@x'")
check(due() == "1", "due after the end")
r = settle("quin", google(31, ack=False), session=False)
check(r["ok"] and len(r["plus"]["got"]) == 2 and psql("SELECT count(*) FROM aquaterra_notices WHERE email = 'quin@x' AND kind = 'gift'") == "1", f"renewed {r}")
check(len(settle("quin", google(33, "IN_GRACE_PERIOD"), session=False)["plus"]["got"]) == 2, "grace days are not a new month")
r = settle("quin", google(20, "CANCELED", auto=False), session=False)
check(r["plus"]["active"] and not r["plus"]["auto"], "cancelled: runs to the end")
check(not settle("quin", google(10, "ON_HOLD"), session=False)["plus"]["active"], "not paid: stops")
psql("UPDATE aquaterra_plus_subs SET checked_at = now() - interval '1 hour' WHERE email = 'quin@x'")
check(due() == "1", "on hold is still asked about")
check(not settle("quin", google(-1, "EXPIRED"), session=False)["plus"]["active"] and due() == "0", "expired: closed")

# more paid months than decorations: the gift waits for a new one
psql("INSERT INTO aquaterra_plus_gifts (ref, period, email) SELECT 't', '2027-01-01'::date + 31 * i, 'quin@x' FROM generate_series(1, 2) i")
check(len(plus("quin")["plus"]["got"]) == 3, "three decorations so far")
psql("INSERT INTO aquaterra_plus_decor (month, item) VALUES (4, 'bench')")
check(plus("quin")["plus"]["got"][-1] == "bench" and own("quin").count("bench") == 1, "the waiting gift arrives with the next one")
check(fn("aquaterra_agency", "quin", action="list_add", kind="decor", ref=psql("SELECT id FROM aquaterra_decor_owned WHERE email = 'quin@x' AND item = 'icelantern'"), price=10)["error"] == "not_owner", "not for sale")
check(total() == start, "no Tide moved")
check("@x" not in json.dumps(plus("quin")), "no emails")
print("resident+:", test_packs.test_decor.passed, "checks passed")
