"""Videos for a reward (ads.sql): limits, what they speed up, and that only Google's word grants anything.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/ads/test_ads.py

Runs server/farm/test_farm.py first (it builds the scratch database).
"""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "farm"))
import test_farm
from test_farm import J, S, check, farm, lit, load, plot, player, psql

psql("""CREATE OR REPLACE FUNCTION aquaterra_session_email(tok text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT email FROM aquaterra_sessions WHERE token_hash = encode(sha256(convert_to(COALESCE(tok, ''), 'UTF8')), 'hex') AND expires_at > now() $fn$""")
for _ in range(2):
    load(os.path.join(HERE, "ads.sql"))
test_farm.passed = 0
player("amy@x", "Amy", free=5000)
player("ben@x", "Ben", free=5000)
for pid, who in ((301, "amy@x"), (302, "amy@x"), (303, "amy@x"), (304, "amy@x"), (305, "amy@x"), (306, "ben@x")):
    plot(pid, who, 20)


def ads(who, action="ads", **k):
    r = {"action": action, **k}
    if who:
        r["session"] = S[who]
    return J(f"SELECT aquaterra_ads({lit(json.dumps(r))}::jsonb)")


credit = lambda t, tx, unit="77": J(f"SELECT aquaterra_ads_credit({lit(json.dumps({'tx': tx, 'unit': unit, 'ticket': t}))}::jsonb)")
mins = lambda pid, tab="aquaterra_farm_fields": round(float(psql(f"SELECT extract(epoch FROM ready_at - now()) / 60 FROM {tab} WHERE plot_id = {pid}")))
money = lambda: psql("SELECT sum(balance) FROM aquaterra_wallets")
goods = lambda: psql("SELECT coalesce(sum(units), 0) FROM aquaterra_farm_fields")

for pid in (301, 302, 303, 304, 305):
    check(farm("amy", action="plant", plotId=pid, crop="wheat")["ok"], "planted")
H = int(psql("SELECT hours FROM aquaterra_crops WHERE key = 'wheat'")) * 60
cut = min(H // 4, 360)
m0, g0 = money(), goods()
check(ads(None)["error"] == "session", "needs a sign-in")
v = ads("amy")["ads"]
check(v["enabled"] is False and v["unit"] is None and v["left"] == 3, f"off at first {v}")
check(ads("amy", "ads_offer", kind="field", plotId=301)["error"] == "closed", "no video while off")
psql("UPDATE aquaterra_ads_config SET value = '1' WHERE key = 'enabled'")
check(ads("amy")["ads"]["enabled"] is False, "still off without an ad unit")
psql("UPDATE aquaterra_ads_config SET value = 'ca-app-pub-1/77' WHERE key = 'unit'")
v = ads("amy")["ads"]
check(v["enabled"] and len(v["targets"]) == 5 and v["targets"][0] == {"kind": "field", "plotId": 301, "minutes": cut}, f"what it speeds up {v['targets'][:1]}")
check(ads("amy", "ads_offer", kind="field", plotId=306)["error"] == "not_found", "not the plot of another resident")
check(ads("amy", "ads_offer", kind="build", plotId=301)["error"] == "not_found", "no building there")

t = ads("amy", "ads_offer", kind="field", plotId=302)["ticket"]
check(ads("amy", "ads_offer", kind="field", plotId=301)["ticket"] == t, "a video that was closed costs nothing, the ticket stays")
check(ads("amy", "ads_status", ticket=t)["state"] == "open" and mins(301) == H and mins(302) == H, "nothing before Google confirms")
check(ads("ben", "ads_status", ticket=t)["error"] == "not_found", "the ticket is private")
check(credit(t, "tx-00001", unit="78")["error"] == "unit" and credit(t, "x")["error"] == "tx" and credit("nope", "tx-00001")["error"] == "ticket" and mins(301) == H, "refused callbacks")
check(credit(t, "tx-00001") == {"ok": True, "state": "done"} and mins(301) == H - cut and mins(302) == H, f"a quarter sooner {mins(301)}")
check(credit(t, "tx-00001").get("again") and mins(301) == H - cut and ads("amy")["ads"]["left"] == 2, "the same video counts once")
check(ads("amy", "ads_status", ticket=t)["minutes"] == cut, "the app sees it")
check(ads("amy", "ads_offer", kind="field", plotId=301)["error"] == "not_found", "one video a crop")

# watched twice on one ticket: the second is kept
check(credit(t, "tx-00002")["state"] == "saved" and ads("amy")["ads"]["saved"] == 1 and ads("amy")["ads"]["left"] == 1, "kept for later")
check(ads("ben", "ads_use", kind="field", plotId=302)["error"] == "not_found", "not for others")
r = ads("amy", "ads_use", kind="field", plotId=302)
check(r["ok"] and r["minutes"] == cut and mins(302) == H - cut and r["ads"]["saved"] == 0 and r["ads"]["left"] == 1, "used without a video")
check(ads("amy", "ads_use", kind="field", plotId=303)["error"] == "not_found", "nothing kept any more")

# harvested while the answer was on its way
t = ads("amy", "ads_offer", kind="field", plotId=303)["ticket"]
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE plot_id = 303")
check(credit(t, "tx-00003")["state"] == "saved" and ads("amy")["ads"]["left"] == 0, "too late for this field, not lost")
check(ads("amy", "ads_offer", kind="field", plotId=304)["error"] == "limit", "three a day")
check(credit(t, "tx-00004")["error"] == "limit", "and not a fourth on an old ticket")
check(ads("amy", "ads_use", kind="field", plotId=304)["ok"] and mins(304) == H - cut, "the kept one still works")
psql("UPDATE aquaterra_ads_tickets SET credited_at = credited_at - interval '1 day' WHERE email = 'amy@x'")
check(ads("amy")["ads"]["left"] == 3, "three more tomorrow")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() + interval '5 minutes' WHERE plot_id = 305")
t = ads("amy", "ads_offer", kind="field", plotId=305)["ticket"]
check(credit(t, "tx-00005")["state"] == "done" and mins(305) == 0, "never earlier than now")
psql("DELETE FROM aquaterra_ads_tickets WHERE email = 'amy@x' AND plot_id = 301")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE plot_id = 301")
check(all(x["plotId"] != 301 for x in ads("amy")["ads"]["targets"]), "a ripe field needs none")

# a building
psql("""INSERT INTO aquaterra_buildings (plot_id, kind, level, ready_at, income_from, built_by) VALUES (306, 'tower', 3, now() + interval '24 hours', now() + interval '24 hours', 'ben@x')
  ON CONFLICT (plot_id) DO UPDATE SET kind = 'tower', level = 3, ready_at = EXCLUDED.ready_at, income_from = EXCLUDED.income_from""")
psql("INSERT INTO aquaterra_build_log (plot_id, actor, action, kind, level, cost, fee) VALUES (306, 'ben@x', 'upgrade', 'tower', 3, 1, 0)")
check(ads("ben")["ads"]["targets"] == [{"kind": "build", "plotId": 306, "minutes": 360}], "six hours off the top floors")
t = ads("ben", "ads_offer", kind="build", plotId=306)["ticket"]
check(credit(t, "tx-00006")["state"] == "done" and mins(306, "aquaterra_buildings") == 18 * 60, "ready sooner")
check(psql("SELECT ready_at = income_from FROM aquaterra_buildings WHERE plot_id = 306") == "t", "the income starts then too")
check(ads("ben")["ads"]["targets"] == [], "one video a stage")
psql("INSERT INTO aquaterra_build_log (at, plot_id, actor, action, kind, level, cost, fee) VALUES (now() + interval '1 second', 306, 'ben@x', 'upgrade', 'tower', 3, 1, 0)")
check(len(ads("ben")["ads"]["targets"]) == 1, "the next stage again")
check(money() == m0 and goods() == g0, "no Tide and no goods were made")
psql("UPDATE aquaterra_ads_config SET value = '0' WHERE key = 'enabled'")
check(ads("ben", "ads_offer", kind="build", plotId=306)["error"] == "closed", "off again")
check(ads("ben", "nonsense")["error"] == "action", "guards")
print(f"ads: {test_farm.passed} checks passed")
