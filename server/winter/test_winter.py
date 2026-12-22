"""Winter holidays (winter.sql): the switch, one gift each, fir trees only in season.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/winter/test_winter.py

Runs server/farm/test_growth.py first (it builds the scratch database), then rewards.sql and winter.sql twice.
"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "server", "farm"))
import test_growth  # noqa: F401
from test_farm import bal, check, farm, load, plot, player, psql
import test_farm

# only the payment helper of rewards.sql is needed here
src = open(os.path.join(ROOT, "server", "rewards", "rewards.sql")).read()
at = src.index("CREATE OR REPLACE FUNCTION aquaterra_reward_pay")
psql(src[at:src.index("END $fn$;", at) + 9])
before = psql("SELECT sum(balance) FROM aquaterra_wallets")
for _ in range(2):
    load(os.path.join(HERE, "winter.sql"))
test_farm.passed = 0
window = lambda a, b: psql(f"UPDATE aquaterra_winter SET starts_at = now() + interval '{a}', ends_at = now() + interval '{b}'")
window("-1 day", "1 day")

player("wyn@x", "Wyn", free=100)
plot(901, "wyn@x", 20)
plot(902, "wyn@x", 10)

w = farm(action="winter")
check(w["on"] and w["gift"] == 50 and w["claimed"] is None, f"a guest sees the theme, no gift {w}")
check(farm(action="wintergift")["error"] == "session", "a guest gets nothing")
check(farm("wyn", action="winter")["claimed"] is False, "a gift is waiting")
b0, r0 = bal("wyn@x"), bal("treasury")
r = farm("wyn", action="wintergift")
check(r["ok"] and r["paid"] == 50 and r["claimed"], f"opened {r}")
check(bal("wyn@x") == b0 + 50 and bal("treasury") == r0 - 50, "50 from the Reserve")
check(farm("wyn", action="wintergift")["error"] == "claimed" and bal("wyn@x") == b0 + 50, "only once")

pine = lambda: next(c for c in farm(action="market")["crops"] if c["key"] == "pine")
check(pine()["source"] == "farm" and abs(pine()["price"] * pine()["yieldPerTile"] - 2 * pine()["seedPerTile"]) < 0.001, "a common crop: twice the seed")
check(farm("wyn", action="plant", plotId=901, crop="pine")["ok"], "plant one")
check(farm("wyn", action="plantall", crop="pine")["plantedAll"] == 1, "plant all")
check(psql("SELECT count(*) FROM aquaterra_farm_jobs WHERE crop = 'pine'") == "0", "never ordered")

player("zed@x", "Zed", free=100)
plot(903, "zed@x", 10)
for how, undo in (("UPDATE aquaterra_winter SET enabled = false", "UPDATE aquaterra_winter SET enabled = true"),
                  ("UPDATE aquaterra_winter SET ends_at = now() - interval '1 second'", None)):
    psql(how)
    check(farm(action="winter")["on"] is False, "off")
    check(farm("zed", action="wintergift")["error"] == "over" and farm("zed", action="winter")["claimed"] is False, "no gift")
    check(farm("zed", action="plant", plotId=903, crop="pine")["error"] == "crop" and farm("zed", action="plantall", crop="pine")["error"] == "crop", "no planting")
    check(pine()["source"] == "season", "not offered")
    if undo:
        psql(undo)
psql("UPDATE aquaterra_farm_fields SET ready_at = now() - interval '1 minute' WHERE owner = 'wyn@x'")
check(farm("wyn", action="harvest")["harvested"] == 2, "what was planted is harvested after the holidays")
check(farm("wyn", action="reserve", crop="pine")["tide"] > 0, "and sold")
check(farm("zed", action="plant", plotId=903, crop="wheat")["ok"], "other crops grow as before")

window("-1 day", "1 day")
v = bal("treasury")
psql("UPDATE aquaterra_wallets SET balance = 10 WHERE account = 'treasury'")
check(farm("zed", action="wintergift")["error"] == "treasury_empty" and farm("zed", action="winter")["claimed"] is False, "an empty Reserve keeps the gift waiting")
psql(f"UPDATE aquaterra_wallets SET balance = {v} WHERE account = 'treasury'")
check(psql("SELECT sum(balance) FROM aquaterra_wallets") == before, "no Tide made or lost")
print(f"winter: {test_farm.passed} checks passed")
