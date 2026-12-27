"""The card of a resident and private offers (card.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=server/economy/economy.sql python3 server/residents/test_card.py

Runs server/agency/test_resale.py first (it builds the scratch database).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "agency"))
import test_resale
from test_resale import agency, bal, call, check, free, load, player, plot, psql, test_packs, total

for _ in range(2):
    load(os.path.join(HERE, "card.sql"))
test_packs.test_decor.passed = 0
check(psql("SELECT count(*) FROM pg_proc WHERE proname = 'aquaterra_farm' AND prosrc LIKE '%aquaterra_people(req)%'") == "1", "farm routes the card once")

for n in ("max", "nia", "oto"):
    player(n + "@x", n.title())
    psql(f"SELECT aquaterra_move('treasury', '{n}@x', 10000, 'reward', NULL, 'test', '{n}@x'); UPDATE aquaterra_players SET handle = '{n}' WHERE email = '{n}@x'")
for i, n in enumerate(("max", "max", "nia", "nia", "oto")):
    plot(4000 + i, "Theta", n + "@x", price=1000 if n != "nia" else 2000)
psql("UPDATE aquaterra_plot_owners SET income_from = now()")
start = total()
owner = lambda pid: psql(f"SELECT owner FROM aquaterra_plot_owners WHERE plot_id = {pid}")
paid = lambda pid: int(psql(f"SELECT price_paid FROM aquaterra_plot_owners WHERE plot_id = {pid}"))
deals = lambda who, st=None: [d for d in call(who, action="deals")["deals"] if st is None or d["status"] == st]
fee = lambda x: round(x * float(psql("SELECT aquaterra_agency_law('agency_fee_pct')")) / 100) + round(x * float(psql("SELECT aquaterra_sales_tax_pct()")) / 100)
duty = lambda x: int(psql(f"SELECT aquaterra_deal_duty({x})"))
law = lambda k, v: psql(f"UPDATE aquaterra_economy_params SET value = {v} WHERE key = '{k}'")

# ------------------------------------------------------------------ the card
check(call(action="resident", handle="nia")["error"] == "session", "for residents only")
check(call("max", action="resident", handle="nobody")["error"] == "not_found", "unknown handle")
r = call("max", action="resident", handle="@Nia")
c = r["resident"]
check(r["ok"] and c["name"] == "Nia" and c["handle"] == "nia" and not c["mine"] and "@x" not in json.dumps(r), f"no email anywhere {r}")
check(c["tide"] == bal("nia@x") and c["worth"] == c["tide"] + 4000, f"wealth {c['worth']}")
check([a["ref"] for a in c["assets"]] == ["4002", "4003"] and "pricePaid" not in c["assets"][0] and not c["assets"][0]["busy"], f"assets {c['assets']}")
psql("UPDATE aquaterra_players SET on_map = false, last_login_at = now() WHERE email = 'nia@x'")
check(call("max", action="resident", handle="nia")["resident"]["online"] is None, "hidden residents show no presence")
psql("UPDATE aquaterra_players SET on_map = true WHERE email = 'nia@x'")
check(call("max", action="resident", handle="nia")["resident"]["online"] is True, "online")
agency("nia", action="list_add", kind="plot", ref="4002", price=2500)
check(call("max", action="resident", handle="nia")["resident"]["assets"][0]["price"] == 2500, "the asking price is shown")

# ------------------------------------------------------------------ what cannot be offered
mk = lambda who, to, **k: call(who, action="dealmake", handle=to, **k)
for kw, e in (({}, "price"), ({"giveTide": 5}, "price"), ({"giveTide": 5, "wantTide": 5, "wantKind": "plot", "wantRef": "4002"}, "price"),
              ({"giveKind": "boat", "giveRef": "1", "wantTide": 5}, "kind"), ({"giveKind": "plot", "giveRef": "4002", "wantTide": 5}, "not_owner"),
              ({"giveTide": 5, "wantKind": "plot", "wantRef": "4004"}, "gone"), ({"giveTide": 5, "wantKind": "plot", "wantRef": "x"}, "gone"),
              ({"giveTide": 9999999, "wantKind": "plot", "wantRef": "4002"}, "insufficient"), ({"giveTide": "-5", "wantKind": "plot", "wantRef": "4002"}, "price")):
    x = mk("max", "nia", **kw)
    check(x.get("error") == e, f"{kw} gives {x.get('error')}, not {e}")
check(mk("max", "max", giveKind="plot", giveRef="4000", wantTide=5)["error"] == "self", "not to oneself")

# ------------------------------------------------------------------ buy: TIDE waits, comes back
b, f = bal("max@x"), free("max")
r = mk("max", "nia", giveTide=3000, wantKind="plot", wantRef="4002")
d1 = r["made"]
check(r["ok"] and bal("max@x") == b - 3000 - duty(3000) and free("max") == f - 3000 - duty(3000), "price and duty wait in escrow")
check(deals("nia")[0]["with"]["handle"] == "max" and not deals("nia")[0]["mine"] and deals("nia")[0]["cut"] == fee(3000) and deals("max")[0]["mine"], "both see it")
check(deals("oto") == [] and call("oto", action="dealaccept", id=d1)["error"] == "not_found", "nobody else does")
check(call("max", action="dealaccept", id=d1)["error"] == "not_found" and call("nia", action="dealcancel", id=d1)["error"] == "not_found", "each side its own buttons")
check(call("max", action="dealcancel", id=d1)["ok"] and bal("max@x") == b and free("max") == f, "withdrawn: all back, no TIDE freed or locked")
check(call("nia", action="dealaccept", id=d1)["error"] == "not_found", "closed is closed")
d = mk("max", "nia", giveTide=100, wantKind="plot", wantRef="4002")["made"]
check(call("nia", action="dealdecline", id=d)["ok"] and bal("max@x") == b and deals("max")[0]["status"] == "declined", "declined: all back")
d = mk("max", "nia", giveTide=100, wantKind="plot", wantRef="4002")["made"]
psql(f"UPDATE aquaterra_deals SET expires_at = now() WHERE id = {d}")
check(call("nia", action="dealaccept", id=d)["error"] == "not_found" and bal("max@x") == b and deals("max")[0]["status"] == "expired", "out of date: all back")
psql("SELECT aquaterra_move('treasury', 'oto@x', 700, 'welcome', NULL, 'more', NULL)")
start = total()
fo = free("oto")
d = mk("oto", "nia", giveTide=500, wantKind="plot", wantRef="4002")["made"]
call("oto", action="dealcancel", id=d)
check(free("oto") == fo and bal("oto@x") > fo, "locked TIDE stays locked after an offer")

# ------------------------------------------------------------------ buy: accepted, with a rival offer
d = mk("max", "nia", giveTide=3000, wantKind="plot", wantRef="4002")["made"]
bo = bal("oto@x")
d2 = mk("oto", "nia", giveTide=2800, wantKind="plot", wantRef="4002")["made"]
bn = bal("nia@x")
r = call("nia", action="dealaccept", id=d)
check(r["ok"] and owner(4002) == "max@x" and paid(4002) == 2000, f"the plot moved, on the registry price {r}")
check(0 <= bal("nia@x") - (bn + 3000 - fee(3000)) <= 20, "the seller got the price less commission and tax")
check(bal("max@x") == b - 3000 - duty(3000), "the buyer paid what was shown")
check(bal("oto@x") == bo and deals("oto")[0]["status"] == "gone", "the rival got the TIDE back")
check(psql("SELECT status FROM aquaterra_agency_listings WHERE kind = 'plot' AND ref = '4002'") == "gone", "not on sale any more")
check(call("nia", action="dealaccept", id=d)["error"] == "not_found", "only once")

# ------------------------------------------------------------------ sell mine to them
bm, bn = bal("max@x"), bal("nia@x")
d = mk("max", "nia", giveKind="plot", giveRef="4000", wantTide=800)["made"]
check(bal("max@x") == bm and deals("nia")[0]["takerDuty"] == duty(800), "nothing to pay for the maker")
psql("SELECT aquaterra_move('nia@x', 'treasury', (SELECT balance FROM aquaterra_wallets WHERE account = 'nia@x') - 10, 'test', NULL, 'x', NULL)")
check(call("nia", action="dealaccept", id=d)["error"] == "insufficient" and owner(4000) == "max@x" and len(deals("nia", "open")) == 1, "too little TIDE: the offer stays")
psql(f"SELECT aquaterra_move('treasury', 'nia@x', {bn}, 'reward', NULL, 'x', 'nia@x')")
start = total()
law("max_plots_per_citizen", 1)
check(call("nia", action="dealaccept", id=d)["error"] == "plot_limit", "the limit of plots holds")
law("max_plots_per_citizen", 150)
bm, bn = bal("max@x"), bal("nia@x")
check(call("nia", action="dealaccept", id=d)["ok"] and owner(4000) == "nia@x" and paid(4000) == 800 and bal("nia@x") == bn - 800 - duty(800), "sold")
check(0 <= bal("max@x") - (bm + 800 - fee(800)) <= 20, "paid")

# ------------------------------------------------------------------ swap with a top-up
law("max_plots_per_citizen", 2)
bm, bn = bal("max@x"), bal("nia@x")
d = mk("max", "nia", giveKind="plot", giveRef="4001", giveTide=600, wantKind="plot", wantRef="4003")
check(d["ok"] and bal("max@x") == bm - 600 - duty(2000), f"top-up and duty by the registry {d}")
psql("INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, ready_at) VALUES (4001, 'max@x', 'wheat', 1, 1, now())")
check(call("nia", action="dealaccept", id=d["made"])["error"] == "theirs_busy", "a crop on it: wait")
psql("DELETE FROM aquaterra_farm_fields WHERE plot_id = 4001")
r = call("nia", action="dealaccept", id=d["made"])
check(r["ok"] and owner(4001) == "nia@x" and owner(4003) == "max@x", f"swapped, also at the limit {r}")
check(paid(4001) == 1000 and paid(4003) == 2000, "each plot keeps its price")
check(0 <= bal("nia@x") - (bn + 600 - fee(600) - duty(1000)) <= 20, "top-up less commission, tax and duty")
law("max_plots_per_citizen", 150)

# ------------------------------------------------------------------ sold elsewhere, limits, no TIDE made
d = mk("max", "nia", giveKind="plot", giveRef="4003", wantTide=10)["made"]
d2 = mk("oto", "max", giveTide=50, wantKind="plot", wantRef="4003")["made"]
bo = bal("oto@x")
psql("UPDATE aquaterra_plot_owners SET owner = 'uma@x' WHERE plot_id = 4003")
check(call("nia", action="dealaccept", id=d)["error"] == "gone" and deals("max")[0]["status"] in ("gone", "open"), "sold elsewhere")
check(call("max", action="dealaccept", id=d2)["error"] == "gone" and bal("oto@x") == bo + 50 + duty(50), "and the TIDE is back at once")
for i in range(3):
    check(mk("oto", "nia", giveTide=1 + i, wantKind="plot", wantRef="4001")["ok"], "three offers to one")
check(mk("oto", "nia", giveTide=9, wantKind="plot", wantRef="4001")["error"] == "too_many", "not a fourth")
psql("UPDATE aquaterra_deals SET expires_at = now() WHERE status = 'open'")
call("nia", action="deals")
check(psql("SELECT count(*) FROM aquaterra_deals WHERE status = 'open'") == "0" and bal("market:escrow") == int(psql("SELECT balance FROM aquaterra_wallets WHERE account = 'market:escrow'")), "all closed")
held = psql("SELECT COALESCE(sum(CASE WHEN to_account = 'market:escrow' THEN amount ELSE -amount END), 0) FROM aquaterra_ledger WHERE ref LIKE 'deal:%' AND 'market:escrow' IN (from_account, to_account)")
check(held == "0", f"nothing of offers is left in escrow {held}")
check(total() == start, "no TIDE made or lost")
check("@x" not in json.dumps(call("nia", action="deals")), "no email in offers")
# the title of a storm defender on the card (storm/defender.sql)
load(os.path.join(HERE, "..", "storm", "storm.sql"))
for _ in range(2):
    load(os.path.join(HERE, "..", "storm", "defender.sql"))
psql("INSERT INTO aquaterra_storms (id, name, district_id, starts_at, ends_at, target, settled_at) SELECT -i, 'Old', 1, now() - interval '9 days', now() - interval '6 days', 100, now() FROM generate_series(1, 3) i")
psql("INSERT INTO aquaterra_storm_gifts (storm_id, email, kind, points) VALUES (-1, 'nia@x', 'tide', 100), (-2, 'nia@x', 'goods', 60), (-2, 'nia@x', 'shift', 40), (-3, 'nia@x', 'shift', 40)")
check(call("max", action="resident", handle="nia")["resident"]["stormsDefended"] == 2, "two storms with 100 points")
check(call("max", action="resident", handle="max")["resident"]["stormsDefended"] == 0, "none")
print(f"card: {test_packs.test_decor.passed} checks passed")
