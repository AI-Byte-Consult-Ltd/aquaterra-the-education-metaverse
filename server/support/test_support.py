"""Test of the support for a line of /costs (server/support): the SQL on a scratch Postgres, revolut.js against a stub of Revolut.

  PGHOST=/var/tmp PGPORT=5433 python3 server/support/test_support.py
"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
DB = "aquaterra_support_test"
BASE = ["psql", "-U", os.environ.get("PGUSER", "postgres"), "-v", "ON_ERROR_STOP=1", "-q", "-tA"]

def psql(sql, db=DB):
    r = subprocess.run(BASE + ["-d", db, "-c", sql], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"SQL failed: {sql[:200]}\n{r.stderr}")
    return r.stdout.strip()

def check(cond, msg):
    if not cond:
        raise SystemExit("FAIL: " + msg)

q = lambda o: "'" + json.dumps(o).replace("'", "''") + "'::jsonb"
ask = lambda **req: json.loads(psql(f"SELECT aquaterra_support_open({q(req)})"))
due = lambda: json.loads(psql("SELECT aquaterra_support_due()"))
row = lambda i, col: psql(f"SELECT {col} FROM aquaterra_support WHERE id = {i}")

# revolut.js as the n8n Code node runs it. `routes`: [method, path start, answer]; the first match answers, none is a 500.
NODE = """
const fs = require('fs'); const [code, item, routes] = JSON.parse(fs.readFileSync(0, 'utf8')); const calls = [];
const ctx = { helpers: { httpRequest: async (o) => { const path = o.url.replace('https://merchant.revolut.com/api', '');
  calls.push([o.method, path, o.body ?? null]);
  const m = routes.find((r) => r[0] === o.method && path.startsWith(r[1])); return m ? { statusCode: 200, body: m[2] } : { statusCode: 500, body: {} }; } } };
const F = Object.getPrototypeOf(async function () {}).constructor;
new F('$input', code).call(ctx, { first: () => ({ json: item }) }).then((out) => console.log(JSON.stringify({ ...out[0].json, calls })));
"""
def revolut(item, routes):
    code = open(os.path.join(HERE, "revolut.js")).read()
    r = subprocess.run(["node", "-e", NODE], input=json.dumps([code, {"api_key": "KEY", **item}, routes]), capture_output=True, text=True)
    check(r.returncode == 0, r.stderr)
    check("KEY" not in r.stdout, "the key never leaves the node")
    out = json.loads(r.stdout)
    for d in json.loads(out["save"]):
        psql(f"SELECT aquaterra_support_save({q(d)})")
    return out

psql(f"DROP DATABASE IF EXISTS {DB}", db="postgres")
psql(f"CREATE DATABASE {DB}", db="postgres")
psql("""CREATE TABLE aquaterra_players (email text PRIMARY KEY);
INSERT INTO aquaterra_players VALUES ('a@x.com'),('b@x.com');
CREATE FUNCTION aquaterra_session_email(s text) RETURNS text LANGUAGE sql AS $$ SELECT CASE WHEN s='sa' THEN 'a@x.com' WHEN s='sb' THEN 'b@x.com' END $$;""")
for _ in range(2):  # safe to run again
    r = subprocess.run(BASE + ["-d", DB, "-f", os.path.join(HERE, "support.sql")], capture_output=True, text=True)
    check(r.returncode == 0, r.stderr)

# what is refused
for bad in (0, 99, 150, 50100, -500):
    check(ask(action="start", line="ai", cents=bad) == {"ok": False, "error": "amount"}, f"amount {bad}")
check(ask(action="start", line="x", cents=500)["error"] == "line", "unknown line")
check(ask(action="start", line="ai", cents=500, monthly=True)["error"] == "session", "a guest cannot pay monthly")
check(ask(action="mine")["error"] == "session", "a guest has no list")
check(ask(action="drop")["error"] == "action", "unknown action")

# once, as a guest
PAY = "https://checkout.revolut.com/payment-link/t1"
s1 = ask(action="start", line="server1", cents=500)
out = revolut({"r": s1}, [["POST", "/orders", {"id": "o1", "checkout_url": PAY}]])
check(out["response"] == {"ok": True, "ref": s1["ref"], "checkoutUrl": PAY}, "pay address")
check(out["calls"][0][2]["amount"] == 500 and out["calls"][0][2]["redirect_url"].endswith(s1["ref"]), "order")
out = revolut({"r": ask(action="status", ref=s1["ref"])}, [["GET", "/orders/o1", {"state": "pending"}]])
check(out["response"]["state"] == "pending", "no thanks before the money")
for _ in range(2):
    out = revolut({"r": ask(action="status", ref=s1["ref"])}, [["GET", "/orders/o1", {"state": "completed", "amount": 500}]])
    check(out["response"]["state"] == "paid", "paid")
check(out["calls"] == [], "a paid support is not asked about again")
check(psql("SELECT count(*), sum(cents) FROM aquaterra_support_payments") == "1|500", "one payment")

# every month
s2 = ask(action="start", line="team", cents=1000, monthly=True, session="sa")
new = [["POST", "/subscription-plans", {"variations": [{"id": "v10"}]}], ["POST", "/customers", {"id": "c1"}],
       ["POST", "/subscriptions", {"id": "sub1", "setup_order_id": "o2"}], ["GET", "/orders/o2", {"token": "t2"}]]
out = revolut({"r": s2}, new)
check(out["response"]["checkoutUrl"].endswith("/t2") and "a@x.com" not in json.dumps(out["response"]), "monthly address, no e-mail")
s3 = ask(action="start", line="ai", cents=1000, monthly=True, session="sb")
check(s3["variation"] == "v10", "the plan of an amount is used again")
check(ask(action="mine", session="sa")["mine"] == [], "an unpaid support is not in the list")
live = [["GET", "/subscriptions/sub1/cycles", {"cycles": [{"order_id": "o2"}, {"order_id": "o3"}]}], ["GET", "/subscriptions/sub1", {"state": "active"}],
        ["GET", "/orders/o2", {"state": "completed", "amount": 1000}], ["GET", "/orders/o3", {"state": "pending", "amount": 1000}]]
revolut({"due": due()}, live)
check(row(s2["id"], "state") == "active" and psql("SELECT count(*) FROM aquaterra_support_payments") == "2", "the first month arrived")
check(due() == [], "a running support rests until the next check")
mine = ask(action="mine", session="sa")["mine"]
check(len(mine) == 1 and mine[0]["cents"] == 1000 and mine[0]["ref"] == s2["ref"], "the list")
check(ask(action="cancel", ref=s2["ref"], session="sb")["error"] == "ref", "nobody stops the support of another")
stop = ask(action="cancel", ref=s2["ref"], session="sa")
check(revolut({"r": stop}, [])["response"]["error"] == "provider" and row(s2["id"], "state") == "active", "not stopped when Revolut did not stop it")
check(revolut({"r": stop}, [["POST", "/subscriptions/sub1/cancel", {}]])["response"] == {"ok": True}, "stopped")
check(row(s2["id"], "state") == "cancelled" and ask(action="mine", session="sa")["mine"] == [], "and gone from the list")

# Revolut is silent: an honest error, nothing stored
check(revolut({"r": s3}, [])["response"] == {"ok": False, "error": "provider"} and row(s3["id"], "order_id") == "", "silent provider")

# an account that was deleted is not charged any more; an abandoned payment is closed
psql(f"""UPDATE aquaterra_support SET state='active', order_id='o4', subscription_id='sub4', resident='former-1@deleted.invalid', checked_at=now() - interval '7 hours' WHERE id = {s3['id']};
INSERT INTO aquaterra_players VALUES ('former-1@deleted.invalid');""")
s4 = ask(action="start", line="ai", cents=300)
psql(f"UPDATE aquaterra_support SET order_id='o5', created_at=now() - interval '8 days' WHERE id = {s4['id']}")
out = revolut({"due": due()}, [["GET", "/subscriptions/sub4/cycles", []], ["GET", "/subscriptions/sub4", {"state": "active"}], ["POST", "/subscriptions/sub4/cancel", {}],
                               ["GET", "/orders/o5", {"state": "pending"}], ["POST", "/orders/o5/cancel", {}]])
check(row(s3["id"], "state") == "cancelled" and row(s4["id"], "state") == "expired", "closed")

for _ in range(12):
    last = ask(action="start", line="ai", cents=300, session="sb")
check(last == {"ok": False, "error": "busy"}, "limit an hour")
psql(f"DROP DATABASE {DB}", db="postgres")
print("support: all checks passed")
