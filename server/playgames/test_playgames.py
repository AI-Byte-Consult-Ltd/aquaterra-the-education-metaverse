"""Achievements for Google Play Games (playgames.sql): each number counts only my own finished deeds, nothing is written.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/playgames/test_playgames.py

Runs server/farm/test_farm.py first (it builds the scratch database). Tables of parts it does not load are made
from their own migrations' columns.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(SERVER, "farm"))
import test_farm
from test_farm import J, S, check, farm, lit, load, plot, player, psql

psql("""CREATE OR REPLACE FUNCTION aquaterra_session_email(tok text) RETURNS text LANGUAGE sql STABLE AS $fn$
  SELECT email FROM aquaterra_sessions WHERE token_hash = encode(sha256(convert_to(COALESCE(tok, ''), 'UTF8')), 'hex') AND expires_at > now() $fn$""")
# the real CREATE TABLE of each part, without links to tables that are not loaded here
NEED = {"trips": "travel", "arcade_runs": "arcade", "sea_trips": "sea", "forage_taken": "forage", "quest_claims": "quests", "streaks": "projects",
        "gov_signatures": "governance", "gov_votes": "governance", "craft_log": "tech", "freight_shipments": "freight", "city_deliveries": "city",
        "guild_members": "guilds", "plot_visits": "travel", "vehicles": "garage", "building_levels": "levels"}
for t, d in NEED.items():
    text = "\n".join(open(os.path.join(SERVER, d, f), encoding="utf8").read() for f in sorted(os.listdir(os.path.join(SERVER, d))) if f.endswith(".sql"))
    m = re.search(rf"CREATE TABLE IF NOT EXISTS aquaterra_{t} \(.*?\n\);", text, re.S)
    assert m, t
    psql(re.sub(r" REFERENCES \w+ ?\(\w+\)( ON DELETE CASCADE)?", "", m.group(0)))
if psql("SELECT to_regprocedure('aquaterra_building_level(aquaterra_buildings)') IS NULL") == "t":
    text = open(os.path.join(SERVER, "levels", "levels.sql"), encoding="utf8").read()
    psql(
         text[text.index("CREATE OR REPLACE FUNCTION aquaterra_building_level(b"):text.index("-- Income factor used by")])
for _ in range(2):
    load(os.path.join(HERE, "playgames.sql"))
test_farm.passed = 0
player("amy@x", "Amy", free=5000)
player("ben@x", "Ben", free=5000)
for pid, who in ((301, "amy@x"), (302, "amy@x"), (303, "ben@x")):
    plot(pid, who, 20)


def ask(who, action="progress"):
    r = {"action": action}
    if who:
        r["session"] = S[who]
    return J(f"SELECT aquaterra_playgames({lit(json.dumps(r))}::jsonb)")


check(ask(None)["error"] == "session", "needs a sign-in")
check(ask("amy", "x")["error"] == "action", "one action only")
p = ask("amy")["progress"]
check(p["resident"] == 1 and p["plots"] == 2, f"land {p}")
check(all(v == 0 for k, v in p.items() if k not in ("resident", "plots")), f"nothing done yet {p}")
check(farm("amy", action="plant", plotId=301, crop="wheat")["ok"], "planted")
p = ask("amy")["progress"]
check(p["plant"] == 1 and p["harvest"] == 0, "planting is not a harvest")
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute'")
check(farm("amy", action="harvest", plotId=301)["ok"], "harvested")
check(ask("amy")["progress"]["harvest"] == 1, "harvest counts")
psql("""INSERT INTO aquaterra_buildings (plot_id, kind, level, ready_at) VALUES (301, 'cottage', 0, now() + interval '1 hour'), (302, 'tower', 1, now() + interval '1 hour')
  ON CONFLICT (plot_id) DO UPDATE SET kind = excluded.kind, level = excluded.level, ready_at = excluded.ready_at""")
p = ask("amy")["progress"]
check(p["homes"] == 0 and p["towers"] == 0, "a building site is not a home yet")
psql("UPDATE aquaterra_buildings SET ready_at = now() - interval '1 minute'; INSERT INTO aquaterra_building_levels (plot_id, kind, height, level) VALUES (302, 'tower', 1, 3)")
p = ask("amy")["progress"]
check((p["homes"], p["towers"], p["level"]) == (2, 1, 3), f"buildings {p}")
for d in (1, 2, 2):
    psql(f"SET session_replication_role = replica; INSERT INTO aquaterra_trips (email, from_district, to_district, legs, fare, tax) VALUES ('amy@x', 9, {d}, '[]', 1, 0)")
p = ask("amy")["progress"]
check((p["trips"], p["places"]) == (3, 2), "trips and different places")
psql("""SET session_replication_role = replica;
INSERT INTO aquaterra_arcade_runs (arcade_id, player, deadline, won, status) VALUES (1, 'amy@x', now(), true, 'done'), (1, 'amy@x', now(), false, 'done'), (1, 'amy@x', now(), NULL, 'live');
INSERT INTO aquaterra_sea_trips (email, boat, ground, ends_at, hauled_at) VALUES ('amy@x', 'b', 'g', now(), now()), ('amy@x', 'b', 'g', now(), NULL);
INSERT INTO aquaterra_forage_taken (email, day, slot) VALUES ('amy@x', current_date, 0);
INSERT INTO aquaterra_quest_claims (player, day, quest, reward) VALUES ('amy@x', current_date, 'ask', 0);
INSERT INTO aquaterra_streaks (email, last_day, days, best) VALUES ('amy@x', current_date, 2, 8);
INSERT INTO aquaterra_gov_signatures (proposal_id, email) VALUES (1, 'amy@x');
INSERT INTO aquaterra_gov_votes (proposal_id, stage, voter, choice) VALUES (1, 1, 'amy@x', 'yes');
INSERT INTO aquaterra_craft_log (email, recipe, units, plot_id) VALUES ('amy@x', 'r', 5, NULL), ('amy@x', 'r', 5, 301);
INSERT INTO aquaterra_freight_shipments (email, contract_id, mode, from_district, to_district, good, units, dist, value, bonus_pct, fee, ends_at, done_at)
  VALUES ('amy@x', 1, 'm', 1, 2, 'g', 1, 1, 1, 0, 0, now(), now()), ('amy@x', 1, 'm', 1, 2, 'g', 1, 1, 1, 0, 0, now(), NULL);
INSERT INTO aquaterra_city_deliveries (order_id, email, units, tide) VALUES (1, 'amy@x', 1, 0);
INSERT INTO aquaterra_guild_members (email, guild_id) VALUES ('amy@x', 1);
INSERT INTO aquaterra_plot_visits (guest, plot_id) VALUES ('amy@x', 303);
INSERT INTO aquaterra_vehicles (email, kind) VALUES ('amy@x', 'car')""")
p = ask("amy")["progress"]
want = dict(arcade=2, arcade_won=1, sea=1, forage=1, quests=1, streak=8, civic=2, craft=1, freight=1, city=1, guild=1, visits=1, vehicles=1)
for k, n in want.items():
    check(p[k] == n, f"{k}: {p[k]}, expected {n}")
b = ask("ben")["progress"]
check(all(v == 0 for k, v in b.items() if k not in ("resident", "plots")) and b["plots"] == 1, f"never the deeds of others {b}")
src = open(os.path.join(SERVER, "..", "src", "game", "playgames", "achievements.ts"), encoding="utf8").read()
used = set(re.findall(r'a\("\w+", "(\w+)"', src))
check(used and used <= set(p), f"every achievement has a number: {used - set(p)}")
print(f"playgames: {test_farm.passed} checks passed")
