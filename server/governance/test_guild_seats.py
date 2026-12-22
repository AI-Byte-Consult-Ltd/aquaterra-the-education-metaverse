"""Guild seats in the Assembly and decisions of the Founder in the statute book.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/governance/test_guild_seats.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
ECONOMY = os.environ.get("ECONOMY_SQL", os.path.join(SERVER, "economy", "economy.sql"))
DB = "aquaterra_guild_seats_test"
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
    load(R("governance", "founder-decisions.sql"))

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



seats = lambda: int(psql("SELECT count(*) FROM aquaterra_gov_seats WHERE kind = 'guild'"))
election = lambda: psql("SELECT max(id) FROM aquaterra_gov_proposals WHERE kind = 'election' AND payload->>'office' = 'guild' AND status = 'voting'")
holder = lambda: psql("SELECT COALESCE(aquaterra_gov_name(holder_email), '-') FROM aquaterra_gov_seats WHERE kind = 'guild'")

psql("INSERT INTO aquaterra_districts (id, name, biome, land, capital) VALUES (0, 'First Light City', 'plains', 'main', true) ON CONFLICT DO NOTHING")
player("Alexander", "founder", 100000)
NAMES = ["Ava", "Ben", "Cleo", "Dan", "Eli", "Fay", "Gus"]
for n in NAMES:
    player(n, tide=5000)
psql("UPDATE aquaterra_gov_params SET value = 1000 WHERE key = 'lot_residents_per_seat'")
psql("INSERT INTO aquaterra_gov_params (key, value, min_value, max_value, label) VALUES ('farm_base_pct', 70, 0, 100, 'Farms') ON CONFLICT DO NOTHING")

# --- a guild earns a seat with its fifth member
r = call("guilds", "Ava", action="guildcreate", name="Tide Makers")
check(r["ok"], f"guild founded {r}")
gid = r["founded"]
for n in ["Ben", "Cleo", "Dan"]:
    check(call("guilds", n, action="guildjoin", id=gid)["ok"], f"{n} joins")
tick()
check(seats() == 0, "four members: no seat yet")
call("guilds", "Eli", action="guildjoin", id=gid)
tick(); tick()
check(seats() == 1 and election() != "", "five members: one seat and one election")
st = json.loads(psql("SELECT aquaterra_gov_state()"))["assembly"]
check(st["guildSeatsOpen"] == 1 and st["guildSeats"] == 10 and st["guildSeatMembers"] == 5, "the Assembly page knows the seat")

# --- only members stand and vote
pid = int(election())
check(call("gov", "Ava", action="proposal", id=pid)["proposal"]["payload"]["guildName"] == "Tide Makers", "the election names the guild")
check(call("gov", "Fay", action="stand", id=pid)["error"] == "not_eligible", "an outsider cannot stand")
for n in ["Ben", "Cleo"]:
    check(call("gov", n, action="stand", id=pid, statement="For the guild")["ok"], f"{n} stands")
time_is_up(pid)
check(call("gov", "Fay", action="vote", id=pid, choice="1")["error"] == "not_eligible", "an outsider cannot vote")
check(call("gov", "Alexander", action="vote", id=pid, choice="1")["error"] == "not_eligible", "nor the Founder")
for n in ["Ava", "Cleo", "Dan"]:
    check(call("gov", n, action="vote", id=pid, choice="2")["ok"], f"{n} votes")
call("gov", "Ben", action="vote", id=pid, choice="1")
time_is_up(pid)
check(holder() == "Cleo", "Cleo sits in the Assembly for the guild")
check("Tide Makers" in call("gov", "Cleo", action="me")["offices"][0]["title"], "and sees the office")
m = json.loads(psql("SELECT aquaterra_gov_state()"))["assembly"]["members"]
check(m[0]["guild"] == "Tide Makers" and m[0]["kind"] == "guild", "the Assembly lists the deputy with the guild")
check(psql("SELECT aquaterra_gov_founding()") == "t" and psql("SELECT count(*) FROM aquaterra_gov_assembly_voters()") == "8", "the Founding Assembly still has every resident once")
tick()
check(election() == "", "no second election while the seat is filled")

# --- a deputy who leaves the guild leaves the seat; the small guild loses it
check(call("guilds", "Cleo", action="guildleave")["ok"], "Cleo leaves")
tick()
check(seats() == 0, "four members and no deputy: the seat is gone")
call("guilds", "Fay", action="guildjoin", id=gid)
tick()
check(seats() == 1 and election() != "", "five again: the seat is back")
pid = int(election())
call("gov", "Fay", action="stand", id=pid)
time_is_up(pid)
check(holder() == "Fay", "the only candidate is elected unopposed")
call("guilds", "Dan", action="guildleave")
tick()
check(holder() == "Fay", "a guild that shrank keeps its deputy until the term ends")
psql("UPDATE aquaterra_gov_seats SET term_ends = now() - interval '1 second'")
tick()
check(seats() == 0, "and loses the seat then")

# --- a closed guild: the running election ends too
call("guilds", "Dan", action="guildjoin", id=gid)
tick()
pid = int(election())
for n in ["Ben", "Dan", "Eli", "Fay", "Ava"]:
    check(call("guilds", n, action="guildleave")["ok"], f"{n} leaves")
tick()
check(seats() == 0 and status(pid) == "closed", "guild closed: no seat, no election")

# --- the share of the guilds is never exceeded, the largest go first
psql("UPDATE aquaterra_gov_params SET value = 2 WHERE key = 'guild_seat_members'")
psql("""INSERT INTO aquaterra_players (email, display_name) SELECT 'm' || g || '@x', 'Member ' || g FROM generate_series(1, 25) g;
INSERT INTO aquaterra_residents (email, district_id, chosen) SELECT 'm' || g || '@x', 0, true FROM generate_series(1, 25) g;
INSERT INTO aquaterra_guilds (id, name, leader) SELECT 100 + g, 'Guild ' || g, 'm' || g || '@x' FROM generate_series(1, 12) g;
INSERT INTO aquaterra_guild_members (email, guild_id) SELECT 'm' || g || '@x', 100 + CASE WHEN g = 25 THEN 12 ELSE (g + 1) / 2 END FROM generate_series(1, 25) g""")
tick()
check(seats() == 10 and psql("SELECT count(*) FROM aquaterra_gov_seats WHERE guild_id = 112") == "1", "ten seats for twelve guilds, the largest has one")

# --- decisions of the Founder
laws = lambda: call("gov", "Ava", action="laws")["laws"]
F = {l["code"]: l for l in laws()}
check(len(F) == 5 and all(l["source"] == "founder" and l["inForce"] for l in F.values()), "five decisions, once each")
check(F["farm_rest"]["value"] == 70, "a decision about a number shows the number in force")
check(call("gov", "Ava", action="founder_law", title="I decide", body="Everything belongs to me now.")["error"] == "forbidden", "only the Founder decides alone")
check(call("gov", "Alexander", action="founder_law", title="No", body="Too short a title here.")["error"] == "title", "a title is needed")
check(call("gov", "Alexander", action="founder_law", title="Free ferries", body="Ferries are free on the first day of the year.")["ok"], "the Founder decides")
new = laws()[0]
check(new["title"] == "Free ferries" and new["source"] == "founder" and new["proposal"] is None, "it is in the book at once")
check("repealed" in call("gov", "Alexander", action="repeal_law", law=new["id"])["outcome"], "and can be withdrawn")

# --- a vote on the same number replaces the decision, and the next vote replaces that law
psql("DELETE FROM aquaterra_council")
psql("INSERT INTO aquaterra_council (seat, name, title, kind, email) VALUES (1, 'Alexander', 'Founder', 'human', 'alexander@x')")
for v in (75, 80):
    p = call("gov", "Alexander", action="propose", kind="set_param", title=f"Farms at {v}", payload={"key": "farm_base_pct", "value": v})["proposal"]["id"]
    for n in ["Ava", "Ben", "Cleo", "Dan"]:
        call("gov", n, action="vote", id=p, choice="yes")
    time_is_up(p)
    call("gov", "Alexander", action="vote", id=p, choice="yes")
    check(status(p) == "passed", f"law {v} passed")
book = [l for l in laws() if l["key"] == "farm_base_pct"]
check([l["value"] for l in book if l["inForce"]] == [80], "one law in force for one number")
check(sum(not l["inForce"] for l in book) == 2, "the decision and the older law stay as ended")
print(f"guild seats: {passed} checks passed")
