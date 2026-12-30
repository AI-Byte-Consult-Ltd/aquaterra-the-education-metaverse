"""The push about a private offer (deals.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=server/economy/economy.sql python3 server/push/test_deals.py

Runs server/residents/test_card.py first (it builds the scratch database).
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "residents"))
import test_card
from test_card import call, check, load, mk, owner, psql, test_packs

if psql("SELECT to_regclass('aquaterra_push_queue') IS NULL") == "t":
    load(os.path.join(HERE, "push.sql"))
for _ in range(2):
    load(os.path.join(HERE, "deals.sql"))
test_packs.test_decor.passed = 0
rows = lambda: json.loads(psql("SELECT COALESCE(jsonb_agg(to_jsonb(q) ORDER BY id), '[]') FROM aquaterra_push_queue q WHERE kind = 'offer'"))
psql("DELETE FROM aquaterra_push_queue; DELETE FROM aquaterra_push_devices; UPDATE aquaterra_deals SET created_at = now() - interval '2 days'")
psql("UPDATE aquaterra_deals SET status = 'withdrawn' WHERE status = 'open'")
psql("INSERT INTO aquaterra_plots (id, address, district, tiles, price, ax, ay) SELECT 4900, 'Zed St 1', district, tiles, 1000, ax, ay FROM aquaterra_plots WHERE id = 4002 ON CONFLICT DO NOTHING")
psql("INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (4900, 'nia@x', 1000)")
psql("SELECT aquaterra_move('treasury', 'max@x', 20000, 'welcome', NULL, 'more', NULL)")
offer = lambda **k: mk("max", "nia", giveTide=1500, wantKind="plot", wantRef="4900", **k)

r = offer()
check(r["ok"] and rows() == [], f"no device, no push {r.get('error')}")
call("max", action="dealcancel", id=r["made"])
psql("INSERT INTO aquaterra_push_devices (token, email, lang) VALUES ('t-nia', 'nia@x', 'vi')")
r = offer()
q = rows()
check(r["ok"] and len(q) == 1 and q[0]["email"] == "nia@x" and q[0]["path"] == "/offers", f"one push to the owner {q}")
t = q[0]["params"]["text"]
check(len(t) == 15 and all(len(x) == 2 and all(x) for x in t.values()), "15 languages")
check(t["en"][1].startswith("Max") and "offers 1,500 TIDE for " in t["en"][1] and "within 3 days" in t["en"][1], t["en"][1])
check(not re.search(r"[{}]", json.dumps(list(t.values()))[1:-1].replace("{", "{")) and "@x" not in json.dumps(q[0]["params"]), "no marks left, no email")
check(psql("SELECT jsonb_array_length(aquaterra_push_take(50))") == "1", "the sender takes it")
for _ in range(3):
    call("max", action="dealcancel", id=r["made"])
    r = offer()
check(r["ok"] and len(rows()) == 2, f"three offers an hour from one maker are told, no more {len(rows())}")
call("max", action="dealcancel", id=r["made"])
psql("UPDATE aquaterra_deals SET created_at = now() - interval '2 days'; UPDATE aquaterra_push_settings SET value = 0 WHERE key = 'deal'")
r = offer()
check(r["ok"] and len(rows()) == 2, "switched off")
call("max", action="dealcancel", id=r["made"])
psql("UPDATE aquaterra_push_settings SET value = 1 WHERE key = 'deal'; ALTER TABLE aquaterra_push_queue RENAME TO aq_hidden")
r = offer()
psql("ALTER TABLE aq_hidden RENAME TO aquaterra_push_queue")
check(r["ok"], "a broken queue never stops an offer")
print(f"OK {test_packs.test_decor.passed} push checks")
