"""Amendments to a proposal, the Founder's veto, and votes against a candidate.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/governance/test_amendments.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
ECONOMY = os.environ.get("ECONOMY_SQL", os.path.join(SERVER, "economy", "economy.sql"))
DB = "aquaterra_amendments_test"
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
# an election opened before the new rules
psql("INSERT INTO aquaterra_districts (id, name, biome, land, capital) VALUES (0, 'First Light City', 'plains', 'main', true), (7, 'Old Bay', 'plains', 'main', false) ON CONFLICT DO NOTHING")
OLD = int(psql("SELECT aquaterra_gov_open_election('{\"office\": \"mayor\", \"district\": 7}'::jsonb)"))
for _ in range(2):
    load(R("governance", "amendments-2026-12-26.sql"))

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




psql("UPDATE aquaterra_gov_params SET value = 1000 WHERE key = 'lot_residents_per_seat'")
player("Alexander", "founder", 100000)
for n in ["Ava", "Ben", "Cleo", "Dan", "Eli", "Fay"]:
    player(n, tide=500)
player("Rev", "service", 500)
psql("UPDATE aquaterra_players SET created_at = now() - interval '30 days'")
notes = lambda n: int(psql(f"SELECT count(*) FROM aquaterra_notices WHERE email = '{n.lower()}@x' AND kind = 'state'"))
sigs = lambda pid: int(psql(f"SELECT count(*) FROM aquaterra_gov_signatures WHERE proposal_id = {pid}"))
votes = lambda pid: int(psql(f"SELECT count(*) FROM aquaterra_gov_votes WHERE proposal_id = {pid}"))
psql("UPDATE aquaterra_gov_params SET value = 3 WHERE key = 'signatures_min'")
need = int(psql("SELECT aquaterra_gov_signatures_needed()"))
check(need == 3, f"three signatures are needed, got {need}")

BODY = "A plan with ranks and a weekly reward for each of them."
r = call("gov", "Ava", action="propose", kind="strategy", title="Explore and prosper", body=BODY, payload={})
check(r["ok"] and r["proposal"]["status"] == "signatures", f"Ava starts a petition {r}")
pid = r["proposal"]["id"]
check(call("gov", "Ben", action="sign", id=pid)["ok"] and sigs(pid) == 2, "Ben signs")

# --- who may amend
NEW = BODY + " The reward has a cap of 5000 TIDE a week."
am = dict(action="amend", id=pid, title="Explore and prosper", body=NEW, reason="A cap keeps the Reserve safe")
check(call("gov", "Ava", **am)["error"] == "forbidden", "the author does not amend their own text")
check(call("gov", "Rev", **am)["error"] == "forbidden", "nor a service account")
check(call("gov", "Ben", **dict(am, reason=" "))["error"] == "reason", "a reason is needed")
check(call("gov", "Ben", **dict(am, body=BODY))["error"] == "body", "the text has to change")
check(call("gov", "Ben", **dict(am, id=999))["error"] == "not_found", "no such proposal")
r = call("gov", "Ben", **am)
check(r["ok"] and r["proposal"]["amendments"][0]["status"] == "pending" and r["proposal"]["body"] == BODY, "Ben signed and still amends; the text waits")
check(sigs(pid) == 2 and notes("Ava") == 1 and notes("Alexander") == 1, "signatures stay; the author and the Founder are told")
check(call("gov", "Ben", **am)["error"] == "amend", "one open amendment each")
aid = r["proposal"]["amendments"][0]["id"]

# --- the author answers
check(call("gov", "Cleo", action="amend_answer", id=aid, choice="yes")["error"] == "forbidden", "only the author answers")
check(call("gov", "Alexander", action="amend_answer", id=aid, choice="yes")["error"] == "forbidden", "not even the Founder accepts for the author")
check(call("gov", "Ava", action="amend_answer", id=aid, choice="x")["error"] == "choice", "yes or no")
psql(f"UPDATE aquaterra_gov_proposals SET stage_ends = now() + interval '1 day' WHERE id = {pid}")
r = call("gov", "Ava", action="amend_answer", id=aid, choice="yes")
p = r["proposal"]
check(p["body"] == NEW and p["status"] == "signatures", "the text changed")
check(sigs(pid) == 1 and p["signatures"]["count"] == 1, "only the author's signature is left")
check(p["versions"][0]["body"] == BODY and p["versions"][0]["signatures"] == 2, "the old text is in the history")
check(psql(f"SELECT stage_ends > now() + interval '2 days' FROM aquaterra_gov_proposals WHERE id = {pid}") == "t", "a full new term")
check(notes("Ben") == 1, "Ben is asked to sign again")
check(call("gov", "Ava", action="amend_answer", id=aid, choice="no")["error"] == "closed", "an answer is final")

# --- decline
r = call("gov", "Cleo", **dict(am, body=NEW + " And one more line."))
a2 = r["proposal"]["amendments"][0]["id"]
r = call("gov", "Ava", action="amend_answer", id=a2, choice="no", reason="Too long")
check(r["proposal"]["body"] == NEW and r["proposal"]["amendments"][0]["status"] == "declined" and sigs(pid) == 1, "declined: nothing changes")
check(notes("Cleo") == 1, "Cleo hears it")

# --- during the vote: votes are cleared and it starts from signatures
for n in ["Ben", "Cleo"]:
    call("gov", n, action="sign", id=pid)
check(status(pid) == "voting", "three signatures: it goes to the vote")
psql(f"INSERT INTO aquaterra_gov_votes (proposal_id, stage, voter, choice) VALUES ({pid}, 0, 'dan@x', 'yes'), ({pid}, 0, 'nics-ai', 'yes')")
r = call("gov", "Dan", **dict(am, body=NEW + " Trial of 13 weeks."))
check(r["ok"], f"Dan voted and still amends {r}")
v0 = votes(pid)
r = call("gov", "Ava", action="amend_answer", id=r["proposal"]["amendments"][0]["id"], choice="yes")
check(v0 >= 2 and votes(pid) == 0 and r["proposal"]["status"] == "signatures" and r["proposal"]["results"] == [], "votes cleared, back to signatures")
check(notes("Dan") == 1, "the voter is told")
r = call("gov", "Eli", **dict(am, body=NEW + " Third."))
check(call("gov", "Ava", action="amend_answer", id=r["proposal"]["amendments"][0]["id"], choice="yes")["ok"], "a third amendment")
check(call("gov", "Fay", **dict(am, body=NEW + " Fourth."))["error"] == "amend", "no fourth")

# --- the veto belongs to the Founder alone
psql("INSERT INTO aquaterra_council (email, name, seat, title, kind, term_ends) VALUES ('fay@x', 'Fay', 9, 'Councillor', 'human', now() + interval '90 days') ON CONFLICT DO NOTHING")
for n in ["Fay", "Ava", "Rev"]:
    check(call("gov", n, action="veto", id=pid, reason="no thanks")["error"] == "forbidden", f"{n} has no veto")
check(call("gov", "Alexander", action="veto", id=pid)["error"] == "reason", "a veto needs a reason")
check(call("gov", "Alexander", action="proposal", id=pid)["proposal"]["canVeto"] is True and call("gov", "Fay", action="proposal", id=pid)["proposal"]["canVeto"] is False, "only the Founder sees it")
r = call("gov", "Alexander", action="veto", id=pid, reason="It costs too much")
check(r["proposal"]["status"] == "rejected" and "Vetoed by the Founder: It costs too much" == r["proposal"]["outcome"], "vetoed, everyone reads why")
check(call("gov", "Ben", action="sign", id=pid)["error"] == "closed" and call("gov", "Alexander", action="veto", id=pid, reason="again")["error"] == "closed", "it is closed")
r = call("gov", "Ben", action="propose", kind="resolution", title="A quiet garden", body="A garden on the plaza for all residents.", payload={})
p2 = r["proposal"]["id"]
r = call("gov", "Cleo", action="amend", id=p2, title="A quiet garden", body="A garden and a pond on the plaza for all.", reason="Ponds are nice")
a3 = r["proposal"]["amendments"][0]["id"]
check(call("gov", "Ben", action="amend_veto", id=a3, reason="mine")["error"] == "forbidden", "the author has no veto")
r = call("gov", "Alexander", action="amend_veto", id=a3, reason="No room")
check(r["proposal"]["amendments"][0]["status"] == "vetoed" and r["proposal"]["status"] == "signatures", "the amendment is vetoed, the petition goes on")
check(call("gov", "Ben", action="amend_answer", id=a3, choice="yes")["error"] == "closed", "and cannot be accepted after")
r = call("gov", "Alexander", action="propose", kind="set_param", title="More days to vote", body="", payload={"key": "voting_days", "value": 5})
if r["ok"]:
    check(call("gov", "Ben", action="amend", id=r["proposal"]["id"], title="More days!", body="Twenty characters at least here.", reason="why not")["error"] in ("amend", "closed"), "a number is not amended by words")

# --- votes against a candidate
check("against" not in json.loads(psql(f"SELECT payload FROM aquaterra_gov_proposals WHERE id = {OLD}")), "an election opened before keeps its rules")
psql("INSERT INTO aquaterra_residents (email, district_id, chosen) SELECT email, 0, true FROM aquaterra_players ON CONFLICT DO NOTHING")


def ballot(cands, plan):
    m = int(psql("SELECT aquaterra_gov_open_election('{\"office\": \"mayor\", \"district\": 0}'::jsonb)"))
    for c in cands:
        check(call("gov", c, action="stand", id=m)["ok"], f"{c} stands")
    psql(f"UPDATE aquaterra_gov_proposals SET stage_ends = now() - interval '1 second' WHERE id = {m}")
    psql(f"SELECT aquaterra_gov_close_election({m})")
    check(status(m) == "voting", "even one candidate goes to the ballot")
    for who, ch in plan:
        r = call("gov", who, action="vote", id=m, choice=ch)
        check(r["ok"], f"{who} votes {ch}: {r}")
    return m, r


m, r = ballot(["Ava"], [("Ben", "1"), ("Cleo", "-1"), ("Dan", "-1")])
check(r["proposal"]["myAgainst"] == [1] and r["proposal"]["against"] is True and r["proposal"]["againstVotes"] is None, "Dan sees his vote, the count stays secret")
check(call("gov", "Ben", action="vote", id=m, choice="-2")["error"] == "choice", "no such candidate")
psql(f"SELECT aquaterra_gov_close_election({m})")
check(status(m) == "closed" and "more votes for than against" in psql(f"SELECT outcome FROM aquaterra_gov_proposals WHERE id = {m}"), "one for, two against: not elected")
check(call("gov", "Ben", action="proposal", id=m)["proposal"]["againstVotes"] == {"1": 2}, "the count is public afterwards")

m, r = ballot(["Ava", "Ben"], [("Cleo", "-1"), ("Cleo", "2"), ("Dan", "1"), ("Dan", "-1"), ("Dan", "1"), ("Eli", "1"), ("Fay", "-2")])
check(psql(f"SELECT count(*) FROM aquaterra_gov_against WHERE proposal_id = {m} AND voter = 'dan@x'") == "0", "for takes back against")
psql(f"SELECT aquaterra_gov_close_election({m})")
check(psql("SELECT mayor_email FROM aquaterra_districts WHERE id = 0") == "ava@x", "Ava: two for, one against, elected")

psql("INSERT INTO aquaterra_players (email, display_name) VALUES ('old@x', 'Old')")
psql("UPDATE aquaterra_residents SET district_id = 7 WHERE email = 'eli@x'")
check(call("gov", "Eli", action="stand", id=OLD)["ok"], "Eli stands in the old election")
psql(f"SELECT aquaterra_gov_close_election({OLD})")
check(status(OLD) == "passed", "and is elected unopposed, as its rules said")
print(f"amendments: {passed} checks passed")
