-- 2026-12-16: the exchange quote includes the state's deal duty.
CREATE OR REPLACE FUNCTION aquaterra_rainbow_offer(old_price bigint, pid int) RETURNS jsonb LANGUAGE plpgsql STABLE AS $fn$
DECLARE o jsonb; ex bigint; du bigint := 0;
BEGIN
  SELECT jsonb_build_object('plotId', p.id, 'address', p.address, 'district', p.district, 'tiles', p.tiles, 'price', p.price,
    'capital', d.capital), aquaterra_hlaw('rainbow_exchange_fee') + greatest(0, p.price - old_price)
  INTO o, ex FROM aquaterra_plots p JOIN aquaterra_districts d ON d.name = p.district WHERE p.id = pid;
  IF o IS NULL THEN RETURN NULL; END IF;
  IF ex > 0 AND aquaterra_fisc('deal_duty_pct') > 0 THEN
    du := greatest(1, round(ex * aquaterra_fisc('deal_duty_pct') / 100.0))::bigint;
  END IF;
  RETURN o || jsonb_build_object('extra', ex, 'duty', du, 'total', ex + du);
END $fn$;

CREATE OR REPLACE FUNCTION aquaterra_rainbow_trade(me text, req jsonb) RETURNS jsonb LANGUAGE plpgsql AS $fn$
DECLARE
  act text := req->>'action'; t int; c aquaterra_rainbow_cells; p aquaterra_plots; old_price bigint; blk text;
  centre boolean := coalesce(req->>'centre', '') = 'true'; pid int; offer jsonb; v bigint; addr text;
BEGIN
  IF me IS NULL THEN RETURN jsonb_build_object('ok', false, 'error', 'session', 'status', 401); END IF;
  IF coalesce(req->>'token', '') ~ '[^0-9]' OR coalesce(req->>'token', '') = '' OR length(req->>'token') > 6 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'token', 'status', 400);
  END IF;
  t := (req->>'token')::int;
  SELECT * INTO c FROM aquaterra_rainbow_cells WHERE token_id = t FOR UPDATE;
  BEGIN
    blk := aquaterra_rainbow_trade_block(me, c);
    SELECT price_paid INTO old_price FROM aquaterra_plot_owners WHERE plot_id = c.plot_id;
    SELECT address INTO addr FROM aquaterra_plots WHERE id = c.plot_id;

    IF act = 'trade' THEN
      IF blk = 'not_owner' THEN RAISE EXCEPTION 'not_owner'; END IF;
      pid := aquaterra_rainbow_pick(centre);
      RETURN jsonb_build_object('ok', true, 'status', 200, 'block', blk, 'sellTide', aquaterra_rainbow_sell_price(),
        'fee', aquaterra_hlaw('rainbow_exchange_fee'), 'value', old_price, 'balance', aquaterra_balance(me),
        'offer', CASE WHEN pid IS NOT NULL THEN aquaterra_rainbow_offer(old_price, pid) END);
    END IF;

    IF act NOT IN ('sell', 'exchange') THEN RAISE EXCEPTION 'action'; END IF;
    IF blk IS NOT NULL THEN RAISE EXCEPTION '%', blk; END IF;
    PERFORM aquaterra_agency_settle_plot(c.plot_id, me);

    IF act = 'sell' THEN
      v := aquaterra_rainbow_sell_price();
      UPDATE aquaterra_plot_owners SET owner = 'state:treasury', price_paid = 0, bought_at = now(), income_from = now() WHERE plot_id = c.plot_id;
      UPDATE aquaterra_rainbow_cells SET email = 'state:treasury' WHERE token_id = t;
      IF v > 0 THEN
        PERFORM aquaterra_move('treasury', me, v, 'nft_swap_tide', c.plot_id, 'Sold to the State Treasury: ' || addr, me);
      END IF;
      RETURN jsonb_build_object('ok', true, 'status', 200, 'sold', jsonb_build_object('address', addr, 'tide', v), 'balance', aquaterra_balance(me));
    END IF;

    -- exchange
    pid := CASE WHEN coalesce(req->>'plotId', '') <> '' AND length(req->>'plotId') <= 9 AND req->>'plotId' !~ '[^0-9]' THEN (req->>'plotId')::int END;
    IF pid IS NULL THEN RAISE EXCEPTION 'plot'; END IF;
    PERFORM 1 FROM aquaterra_plots WHERE id = pid FOR UPDATE;
    IF NOT aquaterra_rainbow_pickable(pid, centre) THEN RAISE EXCEPTION 'taken'; END IF;
    offer := aquaterra_rainbow_offer(old_price, pid);
    v := (offer->>'extra')::bigint;
    IF aquaterra_balance(me) < (offer->>'total')::bigint THEN RAISE EXCEPTION 'insufficient'; END IF;
    SELECT * INTO p FROM aquaterra_plots WHERE id = pid;
    IF v > 0 THEN
      PERFORM aquaterra_move(me, 'treasury', v, 'plot_purchase', pid, 'Rainbowland exchange: ' || addr || ' for ' || p.address, me);
    END IF;
    UPDATE aquaterra_plot_owners SET owner = 'state:treasury', price_paid = 0, bought_at = now(), income_from = now() WHERE plot_id = c.plot_id;
    UPDATE aquaterra_rainbow_cells SET email = 'state:treasury' WHERE token_id = t;
    INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (pid, me, p.price);
    RETURN jsonb_build_object('ok', true, 'status', 200, 'exchanged', offer, 'balance', aquaterra_balance(me));
  EXCEPTION
    WHEN raise_exception THEN
      RETURN jsonb_build_object('ok', false, 'error', SQLERRM, 'status', 400);
  END;
END $fn$;
