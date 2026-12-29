"""Test of gift Tide, the new friend rewards and creators (server/funnel/gifts.sql), on a scratch Postgres.

  PGHOST=/var/tmp/pg PGPORT=5433 python3 server/funnel/test_gifts.py

Runs test_funnel.py first (it builds the scratch database with the rules before gifts.sql).
"""
import os, subprocess
import test_funnel as t
from test_funnel import ROOT, HERE, J, S, bal, check, eco, ex, lit, load, player, psql, ref

src = open(os.path.join(ROOT, "server", "projects", "projects.sql")).read()
at = src.index("CREATE TABLE IF NOT EXISTS aquaterra_streaks")
psql(src[at:src.index(");", at) + 2])
ret = open(os.path.join(ROOT, "server", "retention", "retention.sql")).read()
psql(ret[:ret.index("CREATE OR REPLACE FUNCTION aquaterra_retention")])
old_locked = psql("SELECT aquaterra_locked('a@x.io')")
for _ in range(2):
    load(os.path.join(HERE, "gifts.sql"))
check(psql("SELECT prosrc FROM pg_proc WHERE proname = 'aquaterra_locked'").count("gift_locked") == 1, "lock patched once")
check(psql("SELECT aquaterra_locked('a@x.io')") == old_locked, "older referral rewards are not locked afterwards")
t.passed = 0

total = lambda: int(psql("SELECT sum(balance) FROM aquaterra_wallets"))
gift = lambda e: int(psql(f"SELECT aquaterra_gift_locked({lit(e)})"))
free = lambda e: int(psql(f"SELECT aquaterra_x_free({lit(e)})"))
def fails(sql):
    r = subprocess.run(t.BASE + ["-d", t.DB, "-c", sql], capture_output=True, text=True)
    return r.returncode != 0
def new(nm, handle=None):
    e = nm.lower() + "@g.io"
    player(e, nm)
    if handle:
        psql(f"UPDATE aquaterra_players SET handle = {lit(handle)} WHERE email = {lit(e)}")
    return e
def played(e, days):
    """The resident joined days - 1 days ago and was active every day; the last day arrives through the trigger."""
    psql(f"UPDATE aquaterra_players SET created_at = now() - interval '{days - 1} days' WHERE email = {lit(e)}")
    psql(f"UPDATE aquaterra_referrals SET created_at = now() - interval '{days - 1} days' WHERE invitee = {lit(e)}")
    psql(f"DELETE FROM aquaterra_active_days WHERE email = {lit(e)}")
    for i in range(days - 1, -1, -1):
        psql(f"SELECT aquaterra_active_mark({lit(e)}, (now() AT TIME ZONE 'UTC')::date - {i})")
plots = iter(range(900001, 900100))
def plot(e):
    i = next(plots)
    psql(f"INSERT INTO aquaterra_plots SELECT (jsonb_populate_record(p, jsonb_build_object('id', {i}))).* FROM aquaterra_plots p LIMIT 1") if psql("SELECT count(*) FROM aquaterra_plots") != "0" else \
        psql(f"INSERT INTO aquaterra_plots (id, address, district, tiles, price) VALUES ({i}, 'Test {i}', 'Test', 1, 100)")
    psql(f"INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES ({i}, {lit(e)}, 100)")
start = total()

# ------------------------------------------------------------------ gift Tide cannot leave the world
ann = new("Ann", "ann_g"); ben = new("Ben", "ben_g")
r = ref("Ben", action="ref_claim", ref="@ann_g")
check(r["ok"] and r["tide"] == 250 and gift(ben) == 250, f"welcome gift is gift Tide {r}")
check(free(ben) == 0, "nothing of it is free")
check(eco("Ben", action="transfer", to="Ann", amount=100)["error"] == "insufficient", "cannot be sent")
sell = lambda who, n: ex(who, action="market_sell", tide=n, priceMicro=5000, address="0x" + "c" * 40)
r = sell("Ben", 100)
check(r.get("error") == "insufficient", f"cannot be sold {r}")
psql("UPDATE aquaterra_exchange_params SET value = 1 WHERE key = 'token_enabled'")
check(not ex("Ben", action="withdraw", tide=100, address="0x" + "c" * 40)["ok"], "cannot be withdrawn")
psql("UPDATE aquaterra_exchange_params SET value = 0 WHERE key = 'token_enabled'")
# welcome coins buy land (20 more pay the deal duty): the gift is still a gift
psql(f"SELECT aquaterra_move('treasury', {lit(ben)}, 20, 'grant', NULL, 'test', NULL)")
psql(f"SELECT aquaterra_move({lit(ben)}, 'treasury', 1000, 'plot_purchase', NULL, 'land', {lit(ben)})")
check(bal(ben) == 250 and gift(ben) == 250 and free(ben) == 0, "land bought with welcome coins does not free the gift")
# own Tide stays free, and pays first
psql(f"SELECT aquaterra_move('treasury', {lit(ben)}, 300, 'grant', NULL, 'test', NULL)")
check(free(ben) == 300 and gift(ben) == 250, "earned Tide is free")
check(eco("Ben", action="transfer", to="Ann", amount=290)["ok"], "earned Tide can be sent")
check(eco("Ben", action="transfer", to="Ann", amount=20)["error"] == "insufficient", "the gift behind it cannot")
have = bal(ben)
psql(f"SELECT aquaterra_move({lit(ben)}, 'state:treasury', {have - 100}, 'build', NULL, 'build', {lit(ben)})")
check(gift(ben) == 100 and free(ben) == 0, "the gift is spent in the world")
psql(f"SELECT aquaterra_move('treasury', {lit(ben)}, 50, 'grant', NULL, 'test', NULL)")
check(gift(ben) == 100 and free(ben) == 50, "and does not grow back")

# ------------------------------------------------------------------ friends who play
b = bal(ben)
played(ben, 2)
check(bal(ben) == b, "two days: nothing yet")
played(ben, 3)
check(bal(ben) == b + 250, "third day: the newcomer gets the bonus")
a = bal(ann)
played(ben, 5)
check(bal(ben) == b + 250, "the bonus comes once")
check(bal(ann) == a, "five days without land: no reward for the inviter")
plot(ben)
psql(f"SELECT aquaterra_ref_settle({lit(ben)})")
check(bal(ann) == a + 250 and gift(ann) == 250, "five days and a plot: the inviter gets gift Tide")
psql(f"SELECT aquaterra_ref_settle({lit(ben)})")
check(bal(ann) == a + 250, "once")
late = new("Late"); ref("Late", action="ref_claim", ref="ann_g"); plot(late)
psql(f"UPDATE aquaterra_players SET created_at = now() - interval '40 days' WHERE email = {lit(late)}")
psql(f"DELETE FROM aquaterra_active_days WHERE email = {lit(late)}")
for i in range(8):
    psql(f"SELECT aquaterra_active_mark({lit(late)}, (now() AT TIME ZONE 'UTC')::date - {i})")
check(bal(ann) == a + 250, "days after the first 14 do not count")

# ------------------------------------------------------------------ the first purchase
o = ex("Ben", action="buy_card", pack=1)
psql(f"SELECT aquaterra_x_credit({o['order']['id']}, NULL)")
a = bal(ann)
psql("SELECT aquaterra_ref_settle_due()")
check(bal(ann) == a, "the reward waits three days")
psql(f"UPDATE aquaterra_referrals SET purchase_at = now() - interval '4 days' WHERE invitee = {lit(ben)}")
psql(f"UPDATE aquaterra_tide_orders SET status = 'cancelled' WHERE account = {lit(ben)}")
psql("SELECT aquaterra_ref_settle_due()")
check(bal(ann) == a, "no reward when the payment does not stand")
psql(f"UPDATE aquaterra_tide_orders SET status = 'credited' WHERE account = {lit(ben)}")
i = ref("Ann", action="ref_info")
check(bal(ann) == a + 1000 and i["rewarded"] == 1 and i["earned"] == 1250, f"then it is paid {i}")
psql("SELECT aquaterra_ref_settle_due()")
check(bal(ann) == a + 1000, "once")
check(free(ann) <= bal(ann) - 1250, "and stays in the world")

# ------------------------------------------------------------------ limits
max_ = new("Max", "max_g")
psql("UPDATE aquaterra_exchange_params SET value = 2 WHERE key = 'ref_active_month'")
fr = [new(f"Mx{k}") for k in range(3)]
for k, e in enumerate(fr):
    check(ref(f"Mx{k}", action="ref_claim", ref="max_g")["ok"], "claimed"); plot(e); played(e, 5)
check(gift(max_) == 500, f"at most ref_active_month rewards in 30 days {gift(max_)}")
psql("UPDATE aquaterra_exchange_params SET value = 10 WHERE key = 'ref_active_month'")
psql(f"SELECT aquaterra_ref_settle({lit(fr[2])})")
check(gift(max_) == 750, "the third was waiting, not lost")
hal = new("Hal", "hal_g")
hs = [new(f"Ha{k}") for k in range(4)]
for k in range(4):
    ref(f"Ha{k}", action="ref_claim", ref="hal_g")
psql("UPDATE aquaterra_referrals SET created_at = now() - interval '3 days' WHERE referrer = 'hal@g.io'")
plot(hs[0]); played(hs[0], 5)
check(gift(hal) == 0, "one of four came back: the reward waits")
played(hs[1], 2)
psql(f"SELECT aquaterra_ref_settle({lit(hs[0])})")
check(gift(hal) == 250, "half came back: paid")

# ------------------------------------------------------------------ creators
cre = new("Cre", "cre_g")
check(fails("SELECT aquaterra_partner_gift('cre_g', 'trial')"), "not a creator: no gift")
check(fails("SELECT aquaterra_partner_add('nobody_here', 'x')"), "unknown handle")
psql("SELECT aquaterra_partner_add('@cre_g', 'https://example.com/c')")
b = bal(cre)
check(psql("SELECT aquaterra_partner_gift('cre_g', 'trial')") == "2500" and bal(cre) == b + 2500 and gift(cre) == 2500, "trial gift")
check(fails("SELECT aquaterra_partner_gift('cre_g', 'trial')") and bal(cre) == b + 2500, "each step once")
check(fails("SELECT aquaterra_partner_gift('cre_g', 'other')") and fails("SELECT aquaterra_partner_gift('cre_g', NULL)"), "only known steps")
i = ref("Cre", action="ref_info")
check(i["partner"] and i["inviteeTide"] == 500 and i["max"] == 200 and i["activeTide"] == 0, f"creator card {i}")
psql("UPDATE aquaterra_exchange_params SET value = 2 WHERE key = 'partner_max_invites'")
vs = [new(f"Vi{k}") for k in range(3)]
rs = [ref(f"Vi{k}", action="ref_claim", ref="cre_g") for k in range(3)]
check([x.get("tide") for x in rs] == [500, 500, None] and rs[2]["error"] == "full", f"viewers get 500 up to the limit {rs}")
b, c = bal(vs[0]), bal(cre)
plot(vs[0]); played(vs[0], 5)
check(bal(vs[0]) == b and bal(cre) == c, "no activity rewards through a creator")
o = ex("Vi0", action="buy_card", pack=1)
psql(f"SELECT aquaterra_x_credit({o['order']['id']}, NULL)")
psql(f"UPDATE aquaterra_referrals SET purchase_at = now() - interval '4 days' WHERE invitee = {lit(vs[0])}")
psql("SELECT aquaterra_ref_settle_due()")
check(bal(cre) == c + 1000, "the purchase reward is the same")
psql("UPDATE aquaterra_exchange_params SET value = 0 WHERE key = 'ref_enabled'")
off = new("Off")
check(ref("Off", action="ref_claim", ref="ann_g")["error"] == "disabled", "the switch works")
check(ref("", action="ref_claim", ref="ann_g")["error"] == "session", "needs sign-in")
check(total() == start, "no Tide came from nowhere")
print(f"OK {t.passed} checks (gifts)")
