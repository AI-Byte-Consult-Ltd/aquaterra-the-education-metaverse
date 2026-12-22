"""Test of the votes on ideas (votes.sql) on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/nics/test_votes.py
"""
import hashlib, json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
DB = "aquaterra_votes_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]


def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:200]}\n{r.stderr}")
    return r.stdout.strip()


def load(path):
    r = subprocess.run(BASE + ["-d", DB, "-f", path], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"{path}: {r.stderr}")


def lit(s):
    return "'" + s.replace("'", "''") + "'"


def nics(**req):
    return json.loads(psql(f"SELECT aquaterra_nics({lit(json.dumps(req))}::jsonb)"))


passed = 0


def check(cond, msg):
    global passed
    if not cond:
        raise SystemExit(f"FAIL: {msg}")
    passed += 1


psql(f"DROP DATABASE IF EXISTS {DB}", "postgres")
psql(f"CREATE DATABASE {DB}", "postgres")
load(os.path.join(HERE, "..", "governance", "base-tables.sql"))
psql("ALTER TABLE aquaterra_council ADD COLUMN IF NOT EXISTS term_ends timestamptz")
for _ in range(2):  # safe to run again
    for f in ("nics.sql", "ideas.sql", "votes.sql"):
        load(os.path.join(HERE, f))
for name, token in (("ann", "aaaa"), ("bob", "bbbb"), ("cat", "cccc")):
    h = hashlib.sha256(token.encode()).hexdigest()
    psql(f"INSERT INTO aquaterra_players (email, display_name) VALUES ('{name}@example.com', '{name}')")
    psql(f"INSERT INTO aquaterra_sessions (token_hash, email, expires_at) VALUES ('{h}', '{name}@example.com', now() + interval '1 day')")
psql("INSERT INTO aquaterra_council (seat, name, title, kind, email) VALUES (1, 'Founder', 'Founder', 'person', 'cat@example.com')")


def idea(title, session="aaaa"):
    return str(nics(action="idea_submit", session=session, title=title, body="A long enough text about this idea.")["idea"]["id"])


a = idea("Ferry docks")
check(nics(action="idea_votes") == {"ok": True, "signedIn": False, "open": [], "results": []}, "no votes yet")
check(nics(action="idea_vote", session="aaaa", id=a, vote="for")["error"] == "not_found", "not put to the vote")
check(nics(action="idea_vote_open", session="aaaa", id=a)["error"] == "council", "only the Council opens a vote")
v = nics(action="idea_vote_open", session="cccc", id=a)
check(v["ok"] and v["vote"]["yes"] is None and not v["vote"]["closed"], "opened, count hidden")
check(6.9 * 86400 < v["vote"]["endsAt"] - int(psql("SELECT floor(extract(epoch FROM now()))::bigint")) <= 7 * 86400, "seven days")
check(nics(action="idea_vote_open", session="cccc", id=a)["error"] == "voting", "not twice")
check(nics(action="idea_decide", session="cccc", id=a, status="accepted")["error"] == "voting", "the Council waits for the residents")
check(nics(action="idea_withdraw", session="aaaa", id=a)["error"] == "voting", "the author cannot take it back now")
psql(f"UPDATE aquaterra_nics_idea_votes SET i18n = '{{\"de\": {{\"title\": \"Anleger\", \"body\": \"Text\"}}}}' WHERE idea_id = {a}")
check(nics(action="idea_votes", lang="de")["open"][0]["title"] == "Anleger", "translated")
check(nics(action="idea_votes", lang="fr")["open"][0]["title"] == "Ferry docks", "original where there is no translation")

check(nics(action="idea_vote", id=a, vote="for")["error"] == "session", "guests do not vote")
check(nics(action="idea_vote", session="aaaa", id=a, vote="maybe")["error"] == "status", "for or against")
r = nics(action="idea_vote", session="aaaa", id=a, vote="for")["vote"]
check((r["yes"], r["no"], r["myVote"]) == (1, 0, "for"), "the voter sees the count")
check(nics(action="idea_vote", session="aaaa", id=a, vote="against")["error"] == "voted", "one resident, one vote")
check(nics(action="idea_votes", session="bbbb")["open"][0]["yes"] is None, "others do not see it before they vote")
nics(action="idea_vote", session="bbbb", id=a, vote="against")
nics(action="idea_vote", session="cccc", id=a, vote="for")
psql(f"UPDATE aquaterra_nics_idea_votes SET ends_at = now() WHERE idea_id = {a}")
check(nics(action="idea_vote", session="bbbb", id=a, vote="for")["error"] == "closed", "time is up")
r = nics(action="idea_votes")
check(r["open"] == [] and r["results"][0]["passed"] and (r["results"][0]["yes"], r["results"][0]["no"]) == (2, 1), "majority for")
check(nics(action="ideas", status="in_dev")["ideas"][0]["id"] == int(a), "taken into development")

b, c = idea("Night market", "bbbb"), idea("Glass tower", "bbbb")
for x in (b, c):
    nics(action="idea_vote_open", session="cccc", id=x)
nics(action="idea_vote", session="aaaa", id=b, vote="for")
nics(action="idea_vote", session="bbbb", id=b, vote="against")
psql("UPDATE aquaterra_nics_idea_votes SET ends_at = now() WHERE closed_at IS NULL")
r = {str(x["id"]): x for x in nics(action="idea_votes")["results"]}
check(r[b]["passed"] is False and r[c]["passed"] is False, "a tie or no votes at all is not a majority")
check(nics(action="ideas", status="rejected")["counts"]["rejected"] == 2, "declined")
psql("DELETE FROM aquaterra_nics_idea_ballots WHERE email = 'cat@example.com'")
check([x for x in nics(action="idea_votes")["results"] if str(x["id"]) == a][0]["yes"] == 2, "the final count stays")
nics(action="idea_decide", session="cccc", id=b, status="open")
check(nics(action="idea_vote_open", session="cccc", id=b)["ok"] and nics(action="idea_vote", session="aaaa", id=b, vote="for")["ok"], "a reopened idea is voted on afresh")
print(f"votes: {passed} checks passed")
