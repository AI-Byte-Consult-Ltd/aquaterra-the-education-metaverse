"""End-to-end test of careers, ventures and the Daily Cipher on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/career/test_career.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
GOV = os.path.join(ROOT, "server", "governance")
ECONOMY = os.environ.get("ECONOMY_SQL", "/mnt/project-files/aquaterra-economy/economy.sql")
DB = "aquaterra_career_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]


def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:300]}\n{r.stderr}")
    return r.stdout.strip()


def load(f):
    r = subprocess.run(BASE + ["-d", DB, "-f", f], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"{f}: {r.stderr}")


lit = lambda s: "'" + s.replace("'", "''") + "'"
J = lambda sql: json.loads(psql(sql))
passed = 0


def check(cond, msg):
    global passed
    if not cond:
        raise SystemExit("FAIL: " + msg)
    passed += 1


psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
R = lambda *p: os.path.join(ROOT, "server", *p)
load(os.path.join(GOV, "base-tables.sql"))
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load(os.path.join(GOV, f))
load(R("travel", "travel.sql"))
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load(R("arcade", f))
load(R("treasury", "treasury.sql"))
load(R("build", "build.sql"))
load(R("build", "piers.sql"))
load(R("farm", "farm.sql"))
load(R("exchange", "exchange.sql"))
load(R("heritage", "heritage.sql"))
load(R("orbit", "orbit.sql"))
load(R("industry", "industry.sql"))
load(R("city", "city.sql"))
load(R("quests", "quests.sql"))
load(R("residents", "residents.sql"))
load(R("handles", "handles.sql"))
load(R("projects", "projects.sql"))
load(R("tech", "tech.sql"))
load(R("tech", "craft.sql"))
for _ in range(2):
    load(os.path.join(HERE, "career.sql"))
# the modules that call careers, loaded again after it (as in production)
load(R("industry", "industry.sql"))
load(R("tech", "craft.sql"))
load(R("farm", "farm.sql"))

S = {}


def player(email, name, welcome=1000, free=0):
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ({lit(email)}, {lit(name)})")
    tok = hashlib.sha256(email.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES (encode(sha256(convert_to({lit(tok)}, 'UTF8')), 'hex'), {lit(email)}, now() + interval '1 day')")
    psql(f"INSERT INTO aquaterra_wallets (account) VALUES ({lit(email)}) ON CONFLICT DO NOTHING")
    if welcome:
        psql(f"SELECT aquaterra_move('treasury', {lit(email)}, {welcome}, 'welcome', NULL, 'Welcome', NULL)")
    if free:
        psql(f"SELECT aquaterra_move('treasury', {lit(email)}, {free}, 'grant', NULL, 'Grant', NULL)")
    S[email.split('@')[0]] = tok


def bal(acct):
    return int(psql(f"SELECT COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = {lit(acct)}), 0)"))


def ind(who=None, **kw):
    return farm(who, **kw)


def build(who, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    req["session"] = S[who]
    return J(f"SELECT aquaterra_build({lit(json.dumps(req))}::jsonb)")


def store(who, k):
    return int(psql(f"SELECT COALESCE((SELECT units FROM aquaterra_farm_barn WHERE email = '{who}@x' AND crop = '{k}'), 0)"))


def farm(who=None, **kw):
    req = {k: (str(v) if isinstance(v, (int, float)) else v) for k, v in kw.items()}
    if who:
        req["session"] = S[who]
    return J(f"SELECT aquaterra_farm({lit(json.dumps(req))}::jsonb)")


def plot(pid, owner, tiles=10, buildable=True, starter="none", water=False, district="Greenhaven"):
    addr = f"Water Plot {pid}-1" if water else f"{pid} Field Road"
    psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({pid}, '{addr}', '{district}', {tiles}, {tiles * 60})")
    psql(f"INSERT INTO aquaterra_build_sites (plot_id, buildable, tower_ok, centre, starter) VALUES ({pid}, {buildable}, false, false, '{starter}')")
    if owner:
        psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({pid}, {lit(owner)}, {tiles * 60})")





def career(who=None, **kw):
    return farm(who, **kw)


player("ann@x", "Ann", welcome=0, free=40000)
player("bob@x", "Bob", welcome=1000)
plot(1, "ann@x", district="Greenhaven")
plot(2, "ann@x", district="Greenhaven")
plot(3, "bob@x", district="Greenhaven")

v = career(action="career")
check(v["ok"] and v["me"] is None and len(v["ranks"]) == 25, "public view: 25 ranks, no me")
check(len(v["cards"]) == 36 and v["cards"][0]["level"] == 0, "36 inventions in the public view")
check([r["key"] for r in v["ranks"]][0] == "settler" and v["ranks"][-1]["key"] == "lightkeeper", "Settler to Lightkeeper")
check(len(v["kinds"]) == 14, "fourteen kinds of company")
check(career(action="venture", plotId=1)["error"] == "session", "venture needs a session")

v = career("ann", action="career")
check(v["me"]["rank"] == 1 and v["me"]["renown"] == 40, "two plots = 40 Renown, Settler")
check(v["ventures"] == [] and v["worthPerHour"] == 0, "no companies yet")
check(v["me"]["linesMax"] == 5, "five automatic lines at Settler")

# a company
psql("INSERT INTO aquaterra_works (plot_id, owner, kind, factor, since) VALUES (1, 'ann@x', 'glassworks', 1, now() - interval '12 hours')")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('ann@x','sand',10000),('ann@x','wood',500),('ann@x','stone',500),('ann@x','bricks',500),('ann@x','glass',500)")
v = career("ann", action="career")
vv = v["ventures"][0]
check(vv["kind"] == "glassworks" and vv["level"] == 0 and vv["cost"]["tide"] == 500, "venture level 1 costs 250 x 1 x 2")
check(vv["cost"]["goods"] == {"wood": 10, "stone": 10}, "level 1 goods")
check(abs(vv["perDayNext"] - vv["perDay"] * 1.15) < 0.02, "next level makes 15% more")
check(v["worthPerHour"] > 0, "output worth per hour counted from real output and price")
check(v["me"]["parts"]["companies"] == 120, "a company gives Renown")

per0 = vv["perDay"]
pend_before = int(psql("SELECT aquaterra_ind_pending(w) FROM aquaterra_works w WHERE plot_id = 1"))
treasury = bal("state:treasury")
r = career("ann", action="venture", plotId=1)
check(r["ok"] and r["upgraded"]["level"] == 1, "upgrade to level 1")
check(bal("state:treasury") == treasury + 500, "TIDE goes to the State Treasury")
check(store("ann", "wood") == 490 and store("ann", "stone") == 490, "goods used up")
check(store("ann", "glass") >= 500 + pend_before - 1, "waiting output collected at the old pace")
check(int(psql("SELECT aquaterra_ind_pending(w) FROM aquaterra_works w WHERE plot_id = 1")) <= 1, "nothing counted again at the new level")
check(abs(r["ventures"][0]["perDay"] - per0 * 1.15) < 0.02, "company now makes 15% more")
check(r["me"]["parts"]["ventures"] == 100, "venture TIDE gives Renown (500 / 5)")

check(r["me"]["rank"] == 3, "260 Renown: Apprentice")
r = career("ann", action="venture", plotId=1)
check(r["ok"] and r["upgraded"]["level"] == 2 and r["upgraded"]["tide"] == 1000, "Apprentice reaches level 2")
r = career("ann", action="venture", plotId=1)
check(not r["ok"] and r["error"] == "rank", "level 3 needs a higher rank")
check(career("bob", action="venture", plotId=1)["error"] == "not_found", "only the owner upgrades")
check(career("ann", action="venture", plotId=2)["error"] == "not_found", "no company on the plot")

# careers start from zero: deeds before the start do not count
psql("INSERT INTO aquaterra_build_log (at, plot_id, actor, action, kind, level, cost) VALUES (now() - interval '1 day', 2, 'ann@x', 'build', 'cottage', 1, 100)")
psql("INSERT INTO aquaterra_quest_claims (player, day, quest, reward, at) VALUES ('ann@x', current_date - 1, 'old', 10, now() - interval '1 day')")
check(career("ann", action="career")["me"]["parts"]["build"] == 0, "a home built before careers opened does not count")
# Renown from deeds: build log, quests, trips
psql("INSERT INTO aquaterra_build_log (plot_id, actor, action, kind, level, cost) VALUES (2, 'ann@x', 'build', 'cottage', 1, 100), (2, 'ann@x', 'upgrade', 'cottage', 2, 100), (2, 'ann@x', 'collect', 'cottage', 2, 5)")
psql("INSERT INTO aquaterra_quest_claims (player, day, quest, reward) VALUES ('ann@x', current_date, 'q1', 10)")
v = career("ann", action="career")
check(v["me"]["parts"]["build"] == 250 and v["me"]["parts"]["quests"] == 40, "build 100 + upgrade 150, quest 40")
check(v["me"]["rank"] == 4 and v["me"]["renown"] == 750, "Laborer at 750")
check(v["today"]["quests"] == 1, "quests done today")

check(career("ann", action="venture", plotId=1)["error"] == "rank", "Laborer still at level 2")

# rank never falls
psql("DELETE FROM aquaterra_plot_owners WHERE plot_id = 2")
v = career("ann", action="career")
check(v["me"]["renown"] >= 750 and v["me"]["rank"] == 4, "best Renown kept after selling a plot")

# welcome TIDE is not spendable
psql("INSERT INTO aquaterra_works (plot_id, owner, kind, factor) VALUES (3, 'bob@x', 'timber', 1)")
psql("INSERT INTO aquaterra_farm_barn (email, crop, units) VALUES ('bob@x','wood',50),('bob@x','stone',50)")
check(career("bob", action="venture", plotId=3)["error"] == "insufficient", "welcome coins cannot pay")
psql("SELECT aquaterra_move('treasury', 'bob@x', 1000, 'grant', NULL, 'Grant', NULL)")
psql("UPDATE aquaterra_farm_barn SET units = 5 WHERE email = 'bob@x' AND crop = 'wood'")
check(career("bob", action="venture", plotId=3)["error"] == "goods", "goods needed")

# Daily Cipher
rid = career("ann", action="career")["today"]["cipher"]
check(not rid["done"] and len(rid["riddles"]) == 3, "three riddles before the guess")
ans = psql("SELECT array_to_string(aquaterra_career_answer(current_date), ',')").split(",")
check(len(ans) == 3, "three companies a day")
kinds = [k["key"] for k in v["kinds"]]
wrong = [k for k in kinds if k not in ans]
check(career("ann", action="cipher", picks="timber,timber")["error"] == "picks", "three different picks")
r = career("ann", action="cipher", picks=",".join([ans[0], ans[1], wrong[0]]))
check(r["ok"] and r["guessed"]["hits"] == 2, "two right")
check(r["today"]["cipher"]["done"] and sorted(r["today"]["cipher"]["answer"]) == sorted(ans), "answer shown after the guess")
check(r["me"]["parts"]["cipher"] == 100, "50 Renown a hit")
check(career("ann", action="cipher", picks=",".join(ans))["error"] == "done", "once a day")
r = career("bob", action="cipher", picks=",".join(ans))
check(r["guessed"]["hits"] == 3 and r["me"]["parts"]["cipher"] == 300, "all three: 150 + 150")
check(career("bob", action="career")["today"]["cipher"]["done"], "bob done")
check(not career("bob", action="career")["today"]["cipher"].get("answer") is None, "answer present")
check(career("ann", action="nope")["error"] == "action", "unknown action refused by the farm webhook")

# lines bonus at Engineer
psql("UPDATE aquaterra_career_best SET renown = 5200, rank = 9 WHERE email = 'ann@x'")
check(career("ann", action="career")["me"]["linesMax"] == 6, "Engineer (rank 9): one more automatic line")

lead = career(action="career")["leaders"]
check(lead[0]["renown"] >= 4000 and len(lead) == 2, "leaders board")

# Inventions
v = career("bob", action="career")
c0 = next(c for c in v["cards"] if c["key"] == "mudbrick")
c1 = next(c for c in v["cards"] if c["key"] == "timberframe")
check(c0["cost"] == 50 and c0["level"] == 0 and c1["needCard"] == "mudbrick", "first card 50 TIDE, the second needs it")
check(career("bob", action="invent", card="timberframe")["error"] in ("rank", "locked"), "second card locked")
check(career("bob", action="invent", card="nicscore")["error"] == "rank", "top card needs a high rank")
fr = bal("bob@x")
r = career("bob", action="invent", card="mudbrick")
check(r["ok"] and r["invented"]["level"] == 1 and r["me"]["perHour"] == 1, "level 1: +1 Renown an hour")
check(next(c for c in r["cards"] if c["key"] == "mudbrick")["cost"] == 61, "next level costs 22% more")
for _ in range(4):
    r = career("bob", action="invent", card="mudbrick")
check(r["me"]["perHour"] == 5, "five levels: 5 an hour")
psql("UPDATE aquaterra_career_passive SET last_at = now() - interval '10 hours' WHERE email = 'bob@x'")
r = career("bob", action="career")
check(r["me"]["bankedNow"] == 30 and r["me"]["parts"]["inventions"] == 30, "away 10 h, capped at 6 h: 30 Renown banked")
check(career("bob", action="career")["me"]["bankedNow"] == 0, "nothing more right away")
check(career("bob", action="invent", card="nope")["error"] == "not_found", "unknown card")
psql("UPDATE aquaterra_wallets SET balance = 0 WHERE account = 'bob@x'")
check(career("bob", action="invent", card="mudbrick")["error"] == "insufficient", "needs free TIDE")

# avatars on the map wear the rank: residents carry their best rank
psql("INSERT INTO aquaterra_districts (id, name, biome, land) VALUES (1, 'Greenhaven', 'meadow', 'Continent') ON CONFLICT DO NOTHING")
psql("INSERT INTO aquaterra_locations (email, x, y, district_id) SELECT e, 10, 10, 1 FROM unnest(ARRAY['ann@x','bob@x']) e ON CONFLICT DO NOTHING")
psql("UPDATE aquaterra_players SET on_map = true, last_login_at = now()")
m = J(f"SELECT aquaterra_residents({lit(json.dumps({'action': 'map', 'session': S['bob']}))}::jsonb)")
ann_rank = int(psql("SELECT rank FROM aquaterra_career_best WHERE email = 'ann@x'"))
check(m["rank"] == int(psql("SELECT aquaterra_rank_of('bob@x')")), "my rank comes with the map")
check(any(r["name"] == "Ann" and r["rank"] == ann_rank for r in m["residents"]), "other residents carry their best rank")
check(int(psql("SELECT aquaterra_rank_of('nobody@x')")) == 1, "rank 1 before Career is opened")

print(f"OK {passed} checks")
