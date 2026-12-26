"""Test of the Ko-fi patrons (server/patrons/patrons.sql) on a scratch Postgres, with a stub of aquaterra_founders.

  PGHOST=/var/tmp PGPORT=5433 python3 server/patrons/test_patrons.py
"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
DB = "aquaterra_patrons_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]

def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:200]}\n{r.stderr}")
    return r.stdout.strip()

J = lambda sql: json.loads(psql(sql))
def check(cond, msg):
    if not cond:
        raise SystemExit("FAIL: " + msg)

psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
psql("""CREATE TABLE aquaterra_players (email text PRIMARY KEY, display_name text, handle text);
INSERT INTO aquaterra_players VALUES ('a@x.com','Anna','anna'),('b@x.com','Bob','bobby');
CREATE FUNCTION aquaterra_session_email(s text) RETURNS text LANGUAGE sql AS $$ SELECT CASE WHEN s='sa' THEN 'a@x.com' WHEN s='sb' THEN 'b@x.com' END $$;
CREATE FUNCTION aquaterra_founders(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE me text := aquaterra_session_email(req->>'session');
BEGIN
  RETURN jsonb_build_object('ok', true,
    'friends', COALESCE(NULL, '[]'::jsonb));
END $fn$;""")
for _ in range(2):  # safe to run again
    r = subprocess.run(BASE + ["-d", DB, "-f", os.path.join(HERE, "patrons.sql")], capture_output=True, text=True)
    check(r.returncode == 0, r.stderr)

check(J("""SELECT aquaterra_kofi_receive('{"message_id":"m1","email":"A@X.com","amount":"3.00","currency":"eur","is_public":true}')""") == {"ok": True, "new": True, "matched": True}, "match by e-mail")
check(J("""SELECT aquaterra_kofi_receive('{"message_id":"m1","email":"a@x.com"}')""")["new"] is False, "repeat delivery dropped")
check(J("""SELECT aquaterra_kofi_receive('{"message_id":"m2","email":"z@y.com","message":"for @Bobby","is_public":false}')""")["matched"], "match by @handle")
check(not J("""SELECT aquaterra_kofi_receive('{"message_id":"m3","email":"q@y.com","is_public":true}')""")["matched"], "unknown waits")
check(J("""SELECT aquaterra_kofi_receive('{"email":"q@y.com"}')""")["ok"] is False, "no message_id")
check(psql("SELECT aquaterra_patron_link('m3', '@bobby')") == "t", "admin link")
b = J("""SELECT aquaterra_founders('{"session":"sb"}')""")["patrons"]
check(b["mine"] and b["count"] == 3 and [p["handle"] for p in b["list"]] == ["anna", "bobby"], f"founders answer {b}")
g = J("""SELECT aquaterra_founders('{"session":""}')""")["patrons"]
check(not g["mine"] and "a@x.com" not in json.dumps(g), "guest sees no e-mails")
psql(f"DROP DATABASE {DB}", db="postgres")
print("patrons: all checks passed")
