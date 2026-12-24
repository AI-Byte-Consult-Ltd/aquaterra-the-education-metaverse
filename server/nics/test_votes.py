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
check(nics(action="idea_decide", session="cccc", id=b, status="done")["error"] == "vote_first", "the Council cannot overrule the vote")
check(nics(action="idea_decide", session="cccc", id=a, status="rejected")["error"] == "vote_first", "nor decline what the residents want")
check(nics(action="idea_decide", session="cccc", id=a, status="open")["error"] == "vote_first", "nor put it back")
check(nics(action="idea_decide", session="cccc", id=b, status="open")["ok"], "it can reopen a declined idea")
check(nics(action="idea_vote_open", session="cccc", id=b)["ok"] and nics(action="idea_vote", session="aaaa", id=b, vote="for")["ok"], "a reopened idea is voted on afresh")

# only the vote decides, and the Founder can veto
psql("UPDATE aquaterra_players SET role = 'founder' WHERE email = 'bob@example.com'")
d = idea("Moon garden")
for st in ("accepted", "in_dev", "done", "rejected"):
    check(nics(action="idea_decide", session="cccc", id=d, status=st, note="because")["error"] == "vote_first", f"no {st} without a vote")
check(nics(action="idea_veto", session="cccc", id=d, note="because")["error"] == "founder", "the Council has no veto")
check(nics(action="idea_veto", id=d, note="because")["error"] == "session", "nor a guest")
check(nics(action="idea_veto", session="bbbb", id=d, note=" ")["error"] == "note", "a veto needs a reason")
nics(action="idea_vote_open", session="cccc", id=d)
nics(action="idea_vote", session="aaaa", id=d, vote="for")
check(nics(action="idea_veto", session="bbbb", id=d, note="Breaks the economy")["ok"], "veto during the vote")
r = nics(action="idea_votes")
x = [x for x in r["results"] if str(x["id"]) == d][0]
check(d not in [str(o["id"]) for o in r["open"]] and x["vetoed"] and not x["passed"] and x["note"] == "Breaks the economy" and x["yes"] == 1, "everyone sees the veto and the reason")
check(nics(action="idea_vote", session="cccc", id=d, vote="for")["error"] == "closed", "the vote is over")
check(nics(action="idea_decide", session="cccc", id=d, status="open")["error"] == "founder", "the Council does not lift a veto")
check(nics(action="idea_veto", session="bbbb", id=d, note="again")["error"] == "closed", "not twice")
check(nics(action="ideas", session="bbbb", status="rejected")["founder"] and not nics(action="ideas", session="cccc")["founder"], "the page knows the Founder")
psql("UPDATE aquaterra_council SET email = 'bob@example.com' WHERE seat = 1")
r = nics(action="idea_decide", session="bbbb", id=d, status="open")
check(r["ok"] and not r["idea"]["vetoed"], "the Founder lifts it")
psql(f"UPDATE aquaterra_nics_idea_votes SET closed_at = now() - interval '20 days' WHERE idea_id = {a}")
check(a not in [str(x["id"]) for x in nics(action="idea_votes")["results"]], "old results are gone")
check(nics(action="idea_veto", session="bbbb", id=a, note="Too costly")["ok"], "veto after the vote, before it is built")
check([x for x in nics(action="idea_votes")["results"] if str(x["id"]) == a][0]["vetoed"], "a late veto is shown again")

# the ferry stop
for _ in range(2):
    load(os.path.join(HERE, "ferry-stop-vote.sql"))
f = [x for x in nics(action="idea_votes")["open"] if x["title"].startswith("A ferry stop")]
check(len(f) == 1 and f[0]["author"] is None and f[0]["category"] == "transport", "on the board once, without an author")
check(len({[x for x in nics(action="idea_votes", lang=l)["open"] if x["id"] == f[0]["id"]][0]["title"] for l in "en vi zh id fr it de ar bg es pt ja ko th tr".split()}) == 15, "in every language")
check([x for x in nics(action="ideas")["ideas"] if x["id"] == f[0]["id"]][0]["author"] is None, "no author on the board")

# three more, and the ferry text grows without touching its ballots or its end
nics(action="idea_vote", session="aaaa", id=f[0]["id"], vote="for")
was = [x for x in nics(action="idea_votes", session="aaaa")["open"] if x["id"] == f[0]["id"]][0]
for _ in range(2):
    load(os.path.join(HERE, "idea-votes-2026-12-24.sql"))
o = nics(action="idea_votes", session="aaaa")["open"]
now = [x for x in o if x["id"] == was["id"]][0]
check((now["yes"], now["myVote"], now["endsAt"], now["title"]) == (1, "for", was["endsAt"], was["title"]) and "lanterns" in now["body"], "the ferry vote goes on")
new = [x["id"] for x in o if x["title"] in ("A postcard from the buyer of your harvest", "A tiny arcade on the street", "Something new every day")]
check(len(new) == 3 and all(x["author"] is None for x in o if x["id"] in new), "three new votes, once, without an author")
texts = {(x["id"], x["title"], x["body"]) for l in "en vi zh id fr it de ar bg es pt ja ko th tr".split() for x in nics(action="idea_votes", lang=l)["open"] if x["id"] in new + [was["id"]]}
check(len(texts) == 60, "all four in every language")
print(f"votes: {passed} checks passed")
