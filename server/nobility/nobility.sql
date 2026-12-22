-- AquaTerra titles and coats of arms (2026-12-22). One-off migration, safe to run again.
-- Run after economy, governance and residents, together with server/governance/api.sql, which hands the actions
-- titles | title_buy | title_arms of the governance webhook to aquaterra_nobility().
--
-- Decisions of Alexander, 2026-12-22:
--  * A title is optional, is bought for TIDE and is an honour only: no votes, no income, no discount.
--  * Seven steps with one price each. Every step can be worn in any of nine traditions; the price is the same.
--  * The TIDE goes back to the Reserve. Rising pays only the difference between the two steps.
--  * One duke for every district: the seat is the duke's home district on the day of the purchase.
-- The arms are five keys (never free text), drawn by src/game/nobility/Arms.tsx. Tradition and arms change for free.

CREATE TABLE IF NOT EXISTS aquaterra_noble_steps (rank text PRIMARY KEY, step int NOT NULL UNIQUE, price bigint NOT NULL CHECK (price > 0));
INSERT INTO aquaterra_noble_steps (rank, step, price) VALUES
  ('knight', 1, 500), ('baronet', 2, 1200), ('baron', 3, 2500), ('viscount', 4, 6000), ('count', 5, 15000), ('marquis', 6, 40000), ('duke', 7, 100000)
ON CONFLICT (rank) DO NOTHING;

CREATE TABLE IF NOT EXISTS aquaterra_nobles (
  email text PRIMARY KEY,
  rank text NOT NULL REFERENCES aquaterra_noble_steps (rank),
  tradition text NOT NULL,
  form text NOT NULL DEFAULT 'm' CHECK (form IN ('m', 'f')),  -- Count or Countess
  arms jsonb NOT NULL,
  paid bigint NOT NULL,             -- TIDE paid for all steps so far
  seat int REFERENCES aquaterra_districts (id),  -- the district of a duke, NULL for the other steps
  since timestamptz NOT NULL DEFAULT now(),
  CHECK ((rank = 'duke') = (seat IS NOT NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS aquaterra_nobles_seat ON aquaterra_nobles (seat) WHERE seat IS NOT NULL;

-- The arms as stored: exactly the five known keys, or NULL when anything is not on the lists.
CREATE OR REPLACE FUNCTION aquaterra_noble_arms(a jsonb) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $fn$
  SELECT CASE WHEN a->>'field' IN ('plain', 'pale', 'fess', 'bend', 'chevron', 'quarterly', 'cross', 'waves')
    AND a->>'charge' IN ('sun', 'anchor', 'fish', 'wheat', 'tower', 'tree', 'star', 'ship')
    AND a->>'a' = ANY (t.c) AND a->>'b' = ANY (t.c) AND a->>'c' = ANY (t.c)
  THEN jsonb_build_object('field', a->>'field', 'a', a->>'a', 'b', a->>'b', 'charge', a->>'charge', 'c', a->>'c') END
  FROM (SELECT ARRAY['gold', 'silver', 'blue', 'red', 'green', 'black', 'purple', 'sea'] c) t
$fn$;

-- A deleted account keeps no title: its record is anonymous and its duchy is free again.
CREATE OR REPLACE FUNCTION aquaterra_noble_tidy() RETURNS void LANGUAGE sql AS $fn$
  DELETE FROM aquaterra_nobles WHERE email LIKE '%@deleted.invalid'
$fn$;

CREATE OR REPLACE FUNCTION aquaterra_nobility_view(me text) RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  SELECT jsonb_build_object('ok', true,
    'steps', (SELECT jsonb_agg(jsonb_build_object('rank', rank, 'price', price) ORDER BY step) FROM aquaterra_noble_steps),
    'districts', (SELECT count(*) FROM aquaterra_districts),
    'nobles', COALESCE((SELECT jsonb_agg(x.j ORDER BY x.step DESC, x.since) FROM (
      SELECT s.step, n.since, jsonb_build_object('name', p.display_name, 'handle', to_jsonb(p)->>'handle', 'rank', n.rank, 'tradition', n.tradition, 'form', n.form, 'arms', n.arms,
        'district', d.name, 'since', n.since, 'mine', me IS NOT NULL AND n.email = me) j
      FROM aquaterra_nobles n JOIN aquaterra_noble_steps s ON s.rank = n.rank JOIN aquaterra_players p ON p.email = n.email
        LEFT JOIN aquaterra_residents r ON r.email = n.email LEFT JOIN aquaterra_districts d ON d.id = COALESCE(n.seat, r.district_id)
      WHERE p.display_name IS NOT NULL AND n.email NOT LIKE '%@deleted.invalid'
      ORDER BY s.step DESC, n.since LIMIT 200) x), '[]'::jsonb),
    'me', CASE WHEN me IS NOT NULL THEN (
      SELECT jsonb_build_object('name', p.display_name,
        'free', greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)),
        'paid', COALESCE(n.paid, 0), 'rank', n.rank, 'tradition', n.tradition, 'form', n.form, 'arms', n.arms,
        'district', d.name,
        'duchyTaken', EXISTS (SELECT 1 FROM aquaterra_nobles o WHERE o.seat = r.district_id AND o.email <> me AND o.email NOT LIKE '%@deleted.invalid'))
      FROM aquaterra_players p LEFT JOIN aquaterra_nobles n ON n.email = p.email
        LEFT JOIN aquaterra_residents r ON r.email = p.email LEFT JOIN aquaterra_districts d ON d.id = COALESCE(n.seat, r.district_id)
      WHERE p.email = me) END)
$fn$;

-- req: {action, rank, price, tradition, form, arms}. price is what the resident saw: a purchase never costs more than that.
CREATE OR REPLACE FUNCTION aquaterra_nobility(req jsonb, me text) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action'; v_arms jsonb; v_trad text := req->>'tradition';
  mine aquaterra_nobles; st aquaterra_noble_steps; v_step int; v_cost bigint; v_home int; v_place text;
  v_form text := CASE WHEN req->>'form' = 'f' THEN 'f' ELSE 'm' END;
BEGIN
  IF act = 'titles' THEN RETURN aquaterra_nobility_view(me); END IF;
  IF me IS NULL THEN RETURN aquaterra_gov_err('session'); END IF;
  v_arms := aquaterra_noble_arms(req->'arms');
  IF v_arms IS NULL OR v_trad IS NULL
    OR v_trad NOT IN ('europe', 'china', 'japan', 'vietnam', 'india', 'ottoman', 'arab', 'java', 'ethiopia') THEN RETURN aquaterra_gov_err('arms'); END IF;

  IF act = 'title_arms' THEN
    UPDATE aquaterra_nobles SET arms = v_arms, tradition = v_trad, form = v_form WHERE email = me;
    IF NOT FOUND THEN RETURN aquaterra_gov_err('rank'); END IF;
    RETURN aquaterra_nobility_view(me);
  END IF;

  IF act = 'title_buy' THEN
    IF NOT EXISTS (SELECT 1 FROM aquaterra_players WHERE email = me AND btrim(COALESCE(display_name, '')) <> '') THEN RETURN aquaterra_gov_err('name'); END IF;
    -- the wallet lock makes two taps one purchase
    PERFORM 1 FROM aquaterra_wallets WHERE account = me FOR UPDATE;
    SELECT * INTO st FROM aquaterra_noble_steps WHERE rank = req->>'rank';
    SELECT * INTO mine FROM aquaterra_nobles WHERE email = me;
    SELECT step INTO v_step FROM aquaterra_noble_steps WHERE rank = mine.rank;
    IF st.rank IS NULL OR st.step <= COALESCE(v_step, 0) THEN RETURN aquaterra_gov_err('rank'); END IF;
    v_cost := st.price - COALESCE(mine.paid, 0);
    IF v_cost <= 0 THEN RETURN aquaterra_gov_err('rank'); END IF;
    IF (req->>'price') IS DISTINCT FROM v_cost::text THEN RETURN aquaterra_gov_err('price'); END IF;
    IF greatest(0, COALESCE((SELECT balance FROM aquaterra_wallets WHERE account = me), 0) - aquaterra_locked(me)) < v_cost THEN RETURN aquaterra_gov_err('insufficient'); END IF;
    IF st.rank = 'duke' THEN
      SELECT r.district_id, d.name INTO v_home, v_place FROM aquaterra_residents r JOIN aquaterra_districts d ON d.id = r.district_id WHERE r.email = me;
      IF v_home IS NULL THEN RETURN aquaterra_gov_err('district'); END IF;
      PERFORM aquaterra_noble_tidy();
    END IF;
    BEGIN
      INSERT INTO aquaterra_nobles (email, rank, tradition, form, arms, paid, seat) VALUES (me, st.rank, v_trad, v_form, v_arms, st.price, v_home)
        ON CONFLICT (email) DO UPDATE SET rank = EXCLUDED.rank, tradition = EXCLUDED.tradition, form = EXCLUDED.form, arms = EXCLUDED.arms, paid = EXCLUDED.paid, seat = EXCLUDED.seat, since = now();
      PERFORM aquaterra_move(me, 'treasury', v_cost, 'title', NULL, 'Title: ' || st.rank, me);
    EXCEPTION
      WHEN unique_violation THEN RETURN aquaterra_gov_err('taken');
      WHEN raise_exception THEN RETURN aquaterra_gov_err('insufficient');
    END;
    PERFORM aquaterra_gov_log_add('title', NULL, format('%s took the title of %s%s.', aquaterra_gov_name(me), initcap(st.rank), COALESCE(' of ' || v_place, '')));
    RETURN aquaterra_nobility_view(me);
  END IF;
  RETURN aquaterra_gov_err('action');
END $fn$;
