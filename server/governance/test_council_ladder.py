"""The road to the Council: office before a Council seat, no seat without votes, service accounts out of elections.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/governance/test_council_ladder.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
ECONOMY = os.environ.get("ECONOMY_SQL", os.path.join(SERVER, "economy", "economy.sql"))
DB = "aquaterra_council_ladder_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]


def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:300]}\n{r.stderr}")
    return r.stdout.strip()


def load(*p):
    r = subprocess.run(BASE + ["-d", DB, "-f", os.path.join(SERVER, *p)], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"{p}: {r.stderr}")


lit = lambda s: "'" + s.replace("'", "''") + "'"
passed = 0


def check(cond, msg):
    global passed
    if not cond:
        raise SystemExit("FAIL: " + msg)
    passed += 1


psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
R = lambda *p: os.path.join(SERVER, *p)
load(R("governance", "base-tables.sql"))
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load(R("governance", f))
load(R("travel", "travel.sql"))
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load(R("arcade", f))
load(R("treasury", "treasury.sql"))
load(R("build", "build.sql"))
load(R("farm", "farm.sql"))
load(R("exchange", "exchange.sql"))
load(R("heritage", "heritage.sql"))
load(R("residents", "residents.sql"))
load(R("orbit", "orbit.sql"))
load(R("industry", "industry.sql"))
# only the State storehouse table and its put function (the rest of statestock.sql needs agency, roads, city)
_ss = open(R("statestock", "statestock.sql")).read()
psql(_ss[_ss.index("CREATE TABLE IF NOT EXISTS aquaterra_state_stock ("):_ss.index("-- The Orbit resource")])
load(R("guilds", "guilds.sql"))
load(R("governance", "functions.sql"))
load(R("governance", "api.sql"))
for _ in range(2):
    load(R("governance", "council-ladder-2026-12-25.sql"))
    load(R("governance", "council-ladder-2-2026-12-25.sql"))

S = {}


def player(name, role="citizen", tide=0):
    e = name.lower() + "@x"
    psql(f"INSERT INTO aquaterra_players (email, display_name, role) VALUES ('{e}', '{name}', '{role}')")
    S[name] = hashlib.sha256(e.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to('{S[name]}', 'UTF8')), 'hex'), '{e}', now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account, balance) VALUES ('{e}', {tide})")
    psql(f"INSERT INTO aquaterra_residents (email, district_id, chosen) VALUES ('{e}', 0, true)")


def call(fn, who, **kw):
    return json.loads(psql(f"SELECT aquaterra_{fn}({lit(json.dumps(dict(kw, session=S[who])))}::jsonb)"))


bal = lambda a: int(psql(f"SELECT balance FROM aquaterra_wallets WHERE account = '{a}'"))
law = lambda k: float(psql(f"SELECT value FROM aquaterra_gov_params WHERE key = '{k}'"))
status = lambda pid: psql(f"SELECT status FROM aquaterra_gov_proposals WHERE id = {pid}")


def tick():
    psql("SELECT aquaterra_gov_tick('[{\"id\": 0, \"name\": \"First Light City\", \"biome\": \"plains\", \"land\": \"main\", \"capital\": true}]'::jsonb)")


def time_is_up(pid):
    psql(f"UPDATE aquaterra_gov_proposals SET stage_ends = now() - interval '1 second' WHERE id = {pid}")
    tick()




psql("INSERT INTO aquaterra_districts (id, name, biome, land, capital) VALUES (0, 'First Light City', 'plains', 'main', true) ON CONFLICT DO NOTHING")
psql("UPDATE aquaterra_gov_params SET value = 1000 WHERE key = 'lot_residents_per_seat'")
player("Alexander", "founder", 100000)
NAMES = ["Ava", "Ben", "Cleo", "Dan", "Eli", "Fay", "Gus"] + [f"Cit{i}" for i in range(14)]
for n in NAMES:
    player(n, tide=500)
player("Rev", "service", 500)
council_open = lambda: psql("SELECT COALESCE(max(id)::text, '') FROM aquaterra_gov_proposals WHERE kind = 'election' AND payload->>'office' = 'council' AND status = 'voting'")
mayor_open = lambda: psql("SELECT COALESCE(max(id)::text, '') FROM aquaterra_gov_proposals WHERE kind = 'election' AND payload->>'office' = 'mayor' AND status = 'voting'")
in_council = lambda n: psql(f"SELECT count(*) FROM aquaterra_council WHERE email = '{n.lower()}@x'") == "1"

check(law("council_min_office_days") == 30 and law("council_min_votes") == 3, "the two new numbers are laws")
tick()
check(council_open() == "", "no Council election while nobody has served in office")
check(mayor_open() != "", "a Mayor election opens at 10 residents")
mid_ = int(mayor_open())

# --- a service account takes no part in elections
check(call("gov", "Rev", action="stand", id=mid_)["error"] == "not_eligible", "the review account cannot stand")
lad = call("gov", "Rev", action="ladder")
check(lad["ok"] and lad["me"]["service"] is True and lad["councilDays"] == 30, f"the ladder knows it {lad}")
psql("UPDATE aquaterra_gov_params SET value = 1 WHERE key = 'lot_residents_per_seat'")
for _ in range(3):
    tick()
check(int(psql("SELECT count(*) FROM aquaterra_gov_seats WHERE kind = 'lot' AND holder_email IS NOT NULL")) > 0, "seats are drawn by lot")
check(psql("SELECT count(*) FROM aquaterra_gov_seats WHERE holder_email = 'rev@x'") == "0", "never the review account")
psql("DELETE FROM aquaterra_gov_seats WHERE kind = 'lot'")
psql("UPDATE aquaterra_gov_params SET value = 1000 WHERE key = 'lot_residents_per_seat'")

# --- Ava becomes Mayor unopposed: a step without votes gives no service
check(call("gov", "Ava", action="stand", id=mid_)["ok"], "Ava stands for Mayor")
time_is_up(mid_)
check(psql("SELECT mayor_email FROM aquaterra_districts WHERE id = 0") == "ava@x", "Ava is Mayor")
check(call("gov", "Ava", action="ladder")["me"]["days"] == 0, "unopposed: no days of service")

# --- a Mayor elected by fresh accounts gains nothing either; by seasoned citizens she does
def mayor_ballot(voters):
    psql("UPDATE aquaterra_districts SET mayor_email = NULL, mayor_term_ends = NULL WHERE id = 0")
    psql("UPDATE aquaterra_gov_proposals SET closed_at = now() - interval '2 days' WHERE kind = 'election' AND payload->>'office' = 'mayor'")
    tick()
    m = int(mayor_open())
    call("gov", "Ava", action="stand", id=m); call("gov", "Gus", action="stand", id=m)
    time_is_up(m)
    for n in voters:
        check(call("gov", n, action="vote", id=m, choice="1")["ok"], f"{n} votes for Ava")
    time_is_up(m)
    return m
mayor_ballot(["Ben", "Cleo", "Dan"])
check(psql("SELECT mayor_email FROM aquaterra_districts WHERE id = 0") == "ava@x", "Ava wins the ballot")
check(call("gov", "Ava", action="ladder")["me"]["days"] == 0, "three votes of fresh accounts: no service")
psql("UPDATE aquaterra_players SET created_at = now() - interval '30 days' WHERE email <> 'rev@x'")
mayor_ballot(["Ben", "Cleo", "Dan"])
check(call("gov", "Ava", action="ladder")["me"]["days"] == 1, "three seasoned votes: her first day of service")
check(council_open() == "", "one day in office does not open the Council")

# --- after 30 days in office the Council election opens, and only Ava may stand
psql("INSERT INTO aquaterra_gov_service_days SELECT 'ava@x', 'mayor', (current_date - g) FROM generate_series(1, 29) g ON CONFLICT DO NOTHING")
check(call("gov", "Ava", action="ladder")["me"]["ready"] is True, "30 days: Ava is ready")
tick()
cid = council_open()
check(cid != "", "the Council election opens once someone can stand")
cid = int(cid)
check(call("gov", "Ben", action="stand", id=cid)["error"] == "not_eligible", "a citizen with no office cannot stand for the Council")
check(call("gov", "Ava", action="stand", id=cid, statement="Step by step")["ok"], "Ava stands")
time_is_up(cid)
check(status(cid) == "voting" and not in_council("Ava"), "alone, she still goes to the ballot")
for n in ["Ben", "Cleo"]:
    check(call("gov", n, action="vote", id=cid, choice="1")["ok"], f"{n} votes")
time_is_up(cid)
check(status(cid) == "closed" and not in_council("Ava"), "two votes are not enough")
check("3 votes" in psql(f"SELECT outcome FROM aquaterra_gov_proposals WHERE id = {cid}"), "the outcome says why")

# --- the next election, with three votes
psql(f"UPDATE aquaterra_gov_proposals SET closed_at = now() - interval '2 days' WHERE id = {cid}")
tick()
cid2 = int(council_open())
check(cid2 != cid, "a new Council election opens")
call("gov", "Ava", action="stand", id=cid2)
time_is_up(cid2)
for n in ["Ben", "Cleo", "Dan"]:
    call("gov", n, action="vote", id=cid2, choice="1")
time_is_up(cid2)
check(in_council("Ava") and status(cid2) == "passed", "three votes: Ava takes a Council seat")

# --- an election opened before the new rules keeps its rules (hollypadre, 2026-12-25)
psql("UPDATE aquaterra_gov_proposals SET closed_at = now() - interval '2 days' WHERE kind = 'election' AND payload->>'office' = 'council'")
old = int(psql("SELECT aquaterra_gov_open_election(jsonb_build_object('office', 'council', 'seats', 6))"))
check(call("gov", "Ben", action="stand", id=old)["ok"], "in the old election a citizen without office may stand")
time_is_up(old)
check(in_council("Ben") and status(old) == "passed", "and is elected unopposed, as the old rules said")
tick()
new = council_open()
check(new == "" or "ladder" in psql(f"SELECT payload::text FROM aquaterra_gov_proposals WHERE id = {new}"), "every new Council election follows the ladder")

# --- Mayors may still be elected unopposed: the rule is for the Council
check("council_min_votes" in psql("SELECT pg_get_functiondef('aquaterra_gov_close_election(integer)'::regprocedure)"), "the live function is patched")
print(f"council ladder: {passed} checks passed")
