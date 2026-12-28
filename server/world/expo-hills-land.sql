-- Expo Hills. Run in production on 28 December 2026: the land under the new island goes to VoyageR. 36 of its 38 water plots were
-- VoyageR's already; the last two had no owner. It takes nothing from anybody: a plot that somebody owns by
-- then stops the whole change. Price 1, like the land of new islands (build/islands.sql): no Tide moves, no income to speak of.
DO $fn$
DECLARE
  who text;
  n int;
BEGIN
  SELECT count(*), min(email) INTO n, who FROM aquaterra_players WHERE lower(display_name) = 'voyager';
  IF n <> 1 THEN RAISE EXCEPTION 'VoyageR: % accounts', n; END IF;
  -- the same account as next door
  IF NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners o JOIN aquaterra_plots p ON p.id = o.plot_id
                 WHERE p.address = 'Water Plot 42-28' AND o.owner = who) THEN
    RAISE EXCEPTION 'Water Plot 42-28 is not of this VoyageR';
  END IF;
  SELECT count(*) INTO n FROM aquaterra_plots WHERE (id, address) IN ((5210, 'Water Plot 41-28'), (5259, 'Water Plot 41-29'));
  IF n <> 2 THEN RAISE EXCEPTION 'plots: % of 2', n; END IF;
  IF EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id IN (5210, 5259) AND owner <> who) THEN
    RAISE EXCEPTION 'somebody else owns one of the plots now';
  END IF;
  INSERT INTO aquaterra_plot_owners (plot_id, owner, price_paid) VALUES (5210, who, 1), (5259, who, 1) ON CONFLICT DO NOTHING;
END $fn$;
