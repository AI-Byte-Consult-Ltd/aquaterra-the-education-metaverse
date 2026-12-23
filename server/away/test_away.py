"""What changed while a resident was away (away.sql).

  PGHOST=/var/tmp/pg PGPORT=5433 ECONOMY_SQL=economy.sql+limits.sql python3 server/away/test_away.py

Runs server/packs/test_packs.py first (it builds the scratch database).
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "packs"))
import test_packs
from test_packs import call, check, fn, load, player, plot, psql, test_decor, total

R = lambda *p: os.path.join(ROOT, "server", *p)
psql("ALTER TABLE aquaterra_plots ADD COLUMN IF NOT EXISTS ax int, ADD COLUMN IF NOT EXISTS ay int, ADD COLUMN IF NOT EXISTS isle int DEFAULT 0")
psql("CREATE TABLE IF NOT EXISTS aquaterra_nics_settings (key text PRIMARY KEY, value text)")
for f in (("retention", "retention.sql"), ("nics", "ideas.sql")):
    load(R(*f))
for _ in range(2):
    load(R("away", "away.sql"))
test_decor.passed = 0
away = lambda who: call(who, action="away")
gone = lambda who, h: psql(f"UPDATE aquaterra_last_seen SET at = now() - interval '{h} hours' WHERE email = '{who}@x'")

for n in ("eda", "gus", "hal", "zoe9"):
    player(n + "@x", n.title())
for i in range(6):
    plot(4000 + i, "Theta" if i < 5 else "Iota")
psql("UPDATE aquaterra_plots SET isle = 0, ax = (id - 4000) * 10, ay = 0 WHERE id BETWEEN 4000 AND 4005")
buy = lambda p, who, h=0: psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid, bought_at) VALUES ({p}, '{who}@x', 100, now() - interval '{h} hours')")
buy(4000, "eda", 900)
start = total()

check(fn("aquaterra_farm", None, action="away")["error"] == "session", "signed in only")
r = away("eda")
check(r["ok"] and r["away"] is None, f"the first visit has nothing to compare with {r}")
check(away("eda")["away"] is None, "a visit a moment ago")
gone("eda", 11)
check(away("eda")["away"] is None, "less than 12 hours")

gone("eda", 50)
a = away("eda")["away"]
check(a["hours"] == 50 and not a["homes"] and not a["votes"] and not a["prices"] and a["ready"] == 0, f"nothing changed {a}")
check(away("eda")["away"] is None, "shown once")

# neighbours: new land, a house, another district, my own purchase, somebody long here
buy(4001, "gus", 60)
buy(4003, "hal", 5)
buy(4005, "zoe9", 5)
buy(4004, "eda", 5)
gone("eda", 50)
a = away("eda")["away"]
check([(h["plotId"], h["owner"].split()[0], h["kind"]) for h in a["homes"]] == [(4003, "Hal", "land")], f"only the new one in my district {a['homes']}")
psql("INSERT INTO aquaterra_buildings (plot_id, kind, level, built_by) VALUES (4001, 'cottage', 0, 'gus@x') ON CONFLICT (plot_id) DO UPDATE SET kind = 'cottage'")
psql("INSERT INTO aquaterra_build_log (plot_id, actor, action, kind, level) VALUES (4001, 'gus@x', 'build', 'cottage', 0)")
gone("eda", 50)
a = away("eda")["away"]
check([(h["plotId"], h["kind"]) for h in a["homes"]] == [(4001, "cottage"), (4003, "land")] and a["moreHomes"] == 0, f"nearest first {a['homes']}")
check("@x" not in str(a), "no addresses of players")

# prices and fields
psql("UPDATE aquaterra_crops SET price = price * 1.2 WHERE key = 'wheat'")
psql("UPDATE aquaterra_crops SET price = price * 1.02 WHERE key = 'apple'")
psql("INSERT INTO aquaterra_farm_fields (plot_id, owner, crop, units, seed_paid, planted_at, ready_at) VALUES (4000, 'eda@x', 'rose', 5, 1, now() - interval '2 days', now() - interval '1 day')")
gone("eda", 50)
a = away("eda")["away"]
check([p["good"] for p in a["prices"]] == ["wheat"] and round(a["prices"][0]["now"] / a["prices"][0]["was"], 1) == 1.2, f"prices {a['prices']}")
check(a["ready"] == 1, "a ripe field")

# votes
psql("INSERT INTO aquaterra_nics_ideas (email, resident, category, title, body) VALUES ('gus@x', 'Gus', 'transport', 'Ferry docks', 'x')")
i = psql("SELECT max(id) FROM aquaterra_nics_ideas")
psql(f"INSERT INTO aquaterra_nics_idea_votes (idea_id, ends_at, closed_at, passed, yes, no, i18n) VALUES ({i}, now(), now(), true, 9, 2, '{{\"de\": {{\"title\": \"Anleger\"}}}}')")
gone("eda", 50)
v = away("eda")["away"]["votes"]
check(v == [{"title": "Ferry docks", "i18n": {"de": {"title": "Anleger"}}, "passed": True, "yes": 9, "no": 2}], f"votes {v}")

# before the first row: the last active day
psql("INSERT INTO aquaterra_active_days (email, day) VALUES ('gus@x', (now() AT TIME ZONE 'UTC')::date - 4), ('gus@x', (now() AT TIME ZONE 'UTC')::date) ON CONFLICT DO NOTHING")
a = away("gus")["away"]
check(72 <= a["hours"] < 97 and a["prices"] == [], f"from the active days {a}")
check(total() == start, "no Tide moved")
print(f"away: {test_decor.passed} checks passed")
