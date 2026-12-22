"""A vote changes the game by itself: from the proposal to the Tide that is really taken.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/governance/test_laws_apply.py

Citizens vote for a new rate, the Council agrees, stays silent or refuses, and then somebody pays the tax.
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = os.path.dirname(HERE)
ECONOMY = os.environ.get("ECONOMY_SQL", os.path.join(SERVER, "economy", "economy.sql"))
DB = "aquaterra_laws_apply_test"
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
load("governance", "base-tables.sql")
load(ECONOMY)
for f in ["schema.sql", "functions.sql", "api.sql"]:
    load("governance", f)
load("travel", "travel.sql")
for f in ["schema.sql", "bank.sql", "functions.sql", "api.sql"]:
    load("arcade", f)
load("exchange", "exchange.sql")
load("build", "build.sql")
load("treasury", "treasury.sql")
for _ in range(2):
    load("governance", "tax-laws.sql")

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


def citizens_vote(key, value):
    """Ava starts a petition, two neighbours sign, the Assembly says yes. Returns the proposal, now in the Council."""
    r = call("gov", "Ava", action="propose", kind="set_param", title=f"New value of {key}", payload={"key": key, "value": value})
    check(r["ok"], f"proposal {key} {r}")
    pid = r["proposal"]["id"]
    for w in ("Ben", "Cleo"):
        call("gov", w, action="sign", id=pid)
    for w in ("Ava", "Ben", "Cleo"):
        check(call("gov", w, action="vote", id=pid, choice="yes")["ok"], f"{w} votes")
    time_is_up(pid)
    check(call("gov", "Ava", action="proposal", id=pid)["proposal"]["stageBody"] == "council", f"{key}: the Assembly said yes")
    return pid


def pass_law(key, value):
    pid = citizens_vote(key, value)
    check(call("gov", "Alexander", action="vote", id=pid, choice="yes")["ok"], "the Founder agrees")
    check(status(pid) == "passed" and law(key) == value, f"{key} is {value} at once")


psql("INSERT INTO aquaterra_districts (id, name, biome, land, capital) VALUES (0, 'First Light City', 'plains', 'main', true) ON CONFLICT DO NOTHING")
player("Alexander", "founder")
for n in ("Ava", "Ben", "Cleo", "Dan"):
    player(n, tide=100000)
psql("DELETE FROM aquaterra_council")
psql("INSERT INTO aquaterra_council (seat, name, title, kind, email) VALUES (1, 'Alexander', 'Founder', 'human', 'alexander@x'), (2, 'NICS AI', 'City Mind', 'ai', NULL), (3, 'Dan', 'Permanent Member', 'human', 'dan@x')")
psql("INSERT INTO aquaterra_plots (id, address, district, tiles, price) SELECT g, 'Lot ' || g, 'First Light City', 4, 10000 FROM generate_series(1, 9) g")
# the state must not collect weekly tax or pay salaries while single payments are measured
psql("INSERT INTO aquaterra_fisc_runs (kind, day) SELECT k, d::date FROM unnest(ARRAY['payroll', 'bank', 'civic']) k, generate_series(current_date, current_date + 1, interval '1 day') d ON CONFLICT DO NOTHING")
psql("INSERT INTO aquaterra_fisc_runs (kind, day) VALUES ('land_tax', date_trunc('week', current_date)::date) ON CONFLICT DO NOTHING")
tick()


def state_gets(action):
    before = bal("state:treasury")
    r = action()
    check(r is None or r["ok"], f"payment {r}")
    return bal("state:treasury") - before


buy = lambda plot: state_gets(lambda: call("economy", "Ben", action="buy", plotId=plot))

# --- raise and lower the taxes on land deals: sales tax and duty
check(buy(1) == 10000 * (law("sales_tax_pct") + law("deal_duty_pct")) / 100, "a deal at the old rates")
s0, d0 = law("sales_tax_pct"), law("deal_duty_pct")
pass_law("sales_tax_pct", s0 + 2)
check(buy(2) == 10000 * (s0 + 2 + d0) / 100, "the very next deal pays the higher sales tax")
pass_law("sales_tax_pct", s0)
pass_law("deal_duty_pct", d0 - 1)
check(buy(3) == 10000 * (s0 + d0 - 1) / 100, "and the next one the lower duty")

# --- income tax
i0 = law("income_tax_pct")
pass_law("income_tax_pct", i0 - 2)
psql("UPDATE aquaterra_plot_owners SET income_from = now() - interval '5 days' WHERE plot_id = 1")
check(state_gets(lambda: call("economy", "Ben", action="claim")) == round(500 * (i0 - 2) / 100), "land income pays the lower income tax")

# --- travel tax
t0 = law("travel_tax_pct")
pass_law("travel_tax_pct", t0 + 2)
check(int(psql("SELECT aquaterra_travel_tax(1000)")) == 10 * (t0 + 2), "a fare pays the new travel tax")

# --- weekly land tax
psql("UPDATE aquaterra_plot_owners SET bought_at = now() - interval '3 days'")
pass_law("land_tax_week_bp", law("land_tax_week_bp") + 10)
psql("DELETE FROM aquaterra_fisc_runs WHERE kind = 'land_tax'")
check(state_gets(lambda: (psql("SELECT aquaterra_fisc_land_tax(current_date)"), None)[1]) == 2 * 10000 * law("land_tax_week_bp") / 10000, "the weekly land tax uses the new rate, one plot is free")

# --- charges that were only the Founder's settings are laws now
send = lambda: state_gets(lambda: call("economy", "Cleo", action="transfer", to="Ben", amount=10000))
check(send() == 100, "transfer fee 1%")
pass_law("transfer_fee_bp", 200)
check(send() == 200, "the next transfer pays 2%")
check(call("economy", "Alexander", action="admin_param", key="transfer_fee_bp", value=50)["ok"] and law("transfer_fee_bp") == 50, "the Founder's settings page and the law show one number")
pass_law("permit_pct", 8)
check(psql("SELECT aquaterra_build_param('permit_pct')") == "8", "building permits cost 8%")
pass_law("tower_tax_step_pct", 1)
check(float(psql("SELECT aquaterra_build_tax_pct('tower', 3)")) == law("income_tax_pct") + 2, "tall towers pay the new step")

# --- the Council stays silent: the citizens' vote still counts
pid = citizens_vote("sales_tax_pct", s0 + 1)
check(status(pid) == "voting" and law("sales_tax_pct") == s0, "the Council has its days to object")
time_is_up(pid)
check(status(pid) == "passed" and law("sales_tax_pct") == s0 + 1, "nobody objected: the law is in force without them")
check(buy(4) == 10000 * (s0 + 1 + d0 - 1) / 100, "and the next deal pays it")

# --- somebody in the Council objects: the usual share is needed
pid = citizens_vote("sales_tax_pct", s0)
call("gov", "Dan", action="vote", id=pid, choice="no")
time_is_up(pid)
check(status(pid) == "rejected" and law("sales_tax_pct") == s0 + 1, "one against and too few for: nothing changes")

# --- a jump is refused by NICS AI, silence does not carry it
pid = citizens_vote("sales_tax_pct", s0 + 9)
time_is_up(pid)
check(status(pid) == "rejected" and law("sales_tax_pct") == s0 + 1, "a jump of 8 points does not slip through")
pid = citizens_vote("transfer_fee_bp", 900)
time_is_up(pid)
check(status(pid) == "rejected" and law("transfer_fee_bp") == 50, "nor a jump of the transfer fee")

# --- the citizens say no
r = call("gov", "Alexander", action="propose", kind="set_param", title="A higher income tax", payload={"key": "income_tax_pct", "value": 10})
for w in ("Ava", "Ben", "Cleo"):
    call("gov", w, action="vote", id=r["proposal"]["id"], choice="no")
time_is_up(r["proposal"]["id"])
check(status(r["proposal"]["id"]) == "rejected" and law("income_tax_pct") == i0 - 2, "rejected by the Assembly: nothing changes")

# --- only numbers pass in silence; a law in words still needs the Council
r = call("gov", "Alexander", action="propose", kind="resolution", title="Free ferries", body="Ferries between the islands are free for residents.")
for w in ("Ava", "Ben", "Cleo"):
    call("gov", w, action="vote", id=r["proposal"]["id"], choice="yes")
time_is_up(r["proposal"]["id"])
time_is_up(r["proposal"]["id"])
check(status(r["proposal"]["id"]) == "rejected", "a law in words needs the Council")
print(f"laws apply: {passed} checks passed")
