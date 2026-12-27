-- AquaTerra: support for one line of /costs by card through Revolut, once or every month.
-- One-off migration, safe to run again. n8n "[84 PUBLIC] AquaTerra Support" calls it:
--   aquaterra_support_open(req)   what the browser asked: start | mine | cancel | status
--   aquaterra_support_due()       what the 10-minute check has to ask Revolut about
--   aquaterra_support_save(d)     what Revolut answered
-- A support is a thank-you: no Tide, no income, no votes. It never touches aquaterra_tide_orders.
-- Monthly support needs a signed-in resident, so that everyone who is charged can see and stop it on /costs.

CREATE TABLE IF NOT EXISTS aquaterra_support (
  id bigserial PRIMARY KEY,
  ref uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),  -- in the return address; says nothing about the person
  line text NOT NULL,
  cents integer NOT NULL CHECK (cents BETWEEN 100 AND 50000),
  monthly boolean NOT NULL,
  resident text,                                       -- login e-mail, NULL for a guest
  state text NOT NULL DEFAULT 'pending'
    CHECK (state IN ('pending', 'paid', 'active', 'overdue', 'cancelled', 'finished', 'expired')),
  order_id text,                                       -- Revolut order (once) or setup order (monthly)
  subscription_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  checked_at timestamptz,
  CHECK (NOT monthly OR resident IS NOT NULL)
);
CREATE INDEX IF NOT EXISTS aquaterra_support_live ON aquaterra_support (checked_at) WHERE state IN ('pending', 'active', 'overdue');
CREATE INDEX IF NOT EXISTS aquaterra_support_resident ON aquaterra_support (resident);

-- Every charge that arrived, one row for each Revolut order.
CREATE TABLE IF NOT EXISTS aquaterra_support_payments (
  order_id text PRIMARY KEY,
  support_id bigint NOT NULL REFERENCES aquaterra_support (id),
  cents integer NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

-- Revolut plan variation of each monthly amount, made once and used again.
CREATE TABLE IF NOT EXISTS aquaterra_support_plans (
  cents integer PRIMARY KEY,
  variation_id text NOT NULL
);

CREATE OR REPLACE FUNCTION aquaterra_support_open(req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  me text := aquaterra_session_email(req->>'session');
  act text := req->>'action';
  v_cents integer; v_monthly boolean := COALESCE(req->>'monthly', '') = 'true';
  s aquaterra_support;
BEGIN
  IF act = 'start' THEN
    IF COALESCE(req->>'line', '') NOT IN ('server1','server2','ai','hosting','ads','fees','team','other','apple','google') THEN
      RETURN jsonb_build_object('ok', false, 'error', 'line');
    END IF;
    IF COALESCE(req->>'cents', '') !~ '^[0-9]{3,5}\Z' THEN RETURN jsonb_build_object('ok', false, 'error', 'amount'); END IF;
    v_cents := (req->>'cents')::integer;
    -- whole euros
    IF v_cents NOT BETWEEN 100 AND 50000 OR v_cents % 100 <> 0 THEN RETURN jsonb_build_object('ok', false, 'error', 'amount'); END IF;
    IF v_monthly AND me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session'); END IF;
    IF (SELECT count(*) FROM aquaterra_support WHERE created_at > now() - interval '1 hour'
         AND (me IS NULL OR resident = me)) >= (CASE WHEN me IS NULL THEN 60 ELSE 10 END) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'busy');
    END IF;
    INSERT INTO aquaterra_support (line, cents, monthly, resident) VALUES (req->>'line', v_cents, v_monthly, me) RETURNING * INTO s;
    RETURN jsonb_build_object('ok', true, 'do', 'start', 'id', s.id, 'ref', s.ref, 'line', s.line, 'cents', s.cents, 'monthly', s.monthly,
      'email', CASE WHEN v_monthly THEN me END,
      'variation', (SELECT variation_id FROM aquaterra_support_plans p WHERE p.cents = s.cents));
  ELSIF act = 'status' THEN
    IF COALESCE(req->>'ref', '') !~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\Z' THEN RETURN jsonb_build_object('ok', false, 'error', 'ref'); END IF;
    SELECT * INTO s FROM aquaterra_support WHERE ref = (req->>'ref')::uuid;
    IF s.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'ref'); END IF;
    -- Revolut is asked only while the payment is open
    RETURN jsonb_build_object('ok', true, 'do', CASE WHEN s.state = 'pending' AND s.order_id IS NOT NULL THEN 'check' ELSE 'none' END,
      'id', s.id, 'monthly', s.monthly, 'order_id', s.order_id, 'subscription_id', s.subscription_id, 'state', s.state);
  ELSIF act IN ('mine', 'cancel') THEN
    IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session'); END IF;
    IF act = 'cancel' THEN
      SELECT * INTO s FROM aquaterra_support
       WHERE ref::text = req->>'ref' AND resident = me AND monthly AND state IN ('active', 'overdue') AND subscription_id IS NOT NULL;
      IF s.id IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'ref'); END IF;
      RETURN jsonb_build_object('ok', true, 'do', 'cancel', 'id', s.id, 'subscription_id', s.subscription_id);
    END IF;
    RETURN jsonb_build_object('ok', true, 'do', 'none', 'mine', COALESCE((SELECT jsonb_agg(jsonb_build_object(
        'ref', x.ref, 'line', x.line, 'cents', x.cents, 'overdue', x.state = 'overdue') ORDER BY x.id)
      FROM aquaterra_support x WHERE x.resident = me AND x.monthly AND x.state IN ('active', 'overdue')), '[]'::jsonb));
  END IF;
  RETURN jsonb_build_object('ok', false, 'error', 'action');
END $fn$;

-- Open payments: each run in the first two hours, then every six hours; after seven days they are closed.
-- Running monthly support: every six hours. stop = cancel at Revolut (abandoned, or the account was deleted).
CREATE OR REPLACE FUNCTION aquaterra_support_due() RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT COALESCE(jsonb_agg(to_jsonb(q)), '[]'::jsonb) FROM (
    SELECT s.id, s.monthly, s.state, s.order_id, s.subscription_id,
      (s.state = 'pending' AND s.created_at < now() - interval '7 days')
        OR (s.monthly AND NOT EXISTS (SELECT 1 FROM aquaterra_players p WHERE p.email = s.resident AND p.email NOT LIKE 'former-%@deleted.invalid')) AS stop
    FROM aquaterra_support s
    WHERE s.state IN ('pending', 'active', 'overdue') AND s.order_id IS NOT NULL
      AND (s.checked_at IS NULL OR s.checked_at < now() - interval '6 hours'
        OR (s.state = 'pending' AND s.created_at > now() - interval '2 hours'))
    ORDER BY s.checked_at NULLS FIRST LIMIT 40) q
$fn$;

-- d: {id, state?, order_id?, subscription_id?, plan?: {cents, variation_id}, payments?: [{order_id, cents}]}
CREATE OR REPLACE FUNCTION aquaterra_support_save(d jsonb) RETURNS boolean LANGUAGE plpgsql AS $fn$
BEGIN
  IF d->'plan' IS NOT NULL AND jsonb_typeof(d->'plan') = 'object' THEN
    INSERT INTO aquaterra_support_plans (cents, variation_id)
    VALUES ((d->'plan'->>'cents')::integer, d->'plan'->>'variation_id') ON CONFLICT (cents) DO NOTHING;
  END IF;
  UPDATE aquaterra_support s SET
    -- a payment that arrived never goes back to open
    state = CASE WHEN s.state IN ('paid', 'cancelled', 'finished') OR (s.state <> 'pending' AND d->>'state' = 'pending')
                 THEN s.state ELSE COALESCE(d->>'state', s.state) END,
    order_id = COALESCE(s.order_id, d->>'order_id'),
    subscription_id = COALESCE(s.subscription_id, d->>'subscription_id'),
    checked_at = now()
  WHERE s.id = (d->>'id')::bigint;
  IF NOT FOUND THEN RETURN false; END IF;
  INSERT INTO aquaterra_support_payments (order_id, support_id, cents)
  SELECT p->>'order_id', (d->>'id')::bigint, (p->>'cents')::integer
  FROM jsonb_array_elements(COALESCE(d->'payments', '[]'::jsonb)) p
  ON CONFLICT (order_id) DO NOTHING;
  RETURN true;
END $fn$;
