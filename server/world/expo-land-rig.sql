-- AquaTerra: moves the oil platform from under Expo Park to open water of the same owner (Alexander, 2026-12-28).
-- One-off, run once after expo-land.sql. A second run finds no platform under the park and does nothing.
-- n8n quirks: no double-dollar quotes, no positional parameters in the text, no apostrophes in comments.
--
--  * Water Plot 49-30 (5316) to Water Plot 50-27 (5179): 58 tiles at 1.00 become 53 tiles at 1.18, a little more oil.
--  * The oil made until now goes to the storehouse first. The price paid, the building date and the crew move along.
--  * All water of the owner had fish in it. The fish of 50-27 go to the storehouse as a full harvest.

DO $do$
DECLARE src int := 5316; dst int := 5179; w aquaterra_works; f aquaterra_farm_fields; v_f numeric; old jsonb;
BEGIN
  SELECT * INTO w FROM aquaterra_works WHERE plot_id = src AND kind = 'oilrig' FOR UPDATE;
  IF w.plot_id IS NULL THEN RETURN; END IF;
  IF NOT EXISTS (SELECT 1 FROM aquaterra_plot_owners WHERE plot_id = dst AND owner = w.owner) THEN RAISE EXCEPTION 'rig: other owner'; END IF;
  old := aquaterra_crew_keep(w.owner, NULL);
  PERFORM aquaterra_ind_collect(src, w.owner);
  DELETE FROM aquaterra_farm_fields WHERE plot_id = dst AND owner = w.owner RETURNING * INTO f;
  IF f.plot_id IS NOT NULL THEN
    PERFORM aquaterra_farm_put(w.owner, f.crop, f.units);
    INSERT INTO aquaterra_farm_log (email, kind, crop, plot_id, units) VALUES (w.owner, 'harvest', f.crop, dst, f.units);
  END IF;
  v_f := aquaterra_ind_factor(dst, 'oilrig');
  IF v_f IS NULL OR aquaterra_farm_block(dst) IS NOT NULL THEN RAISE EXCEPTION 'rig: no place'; END IF;
  UPDATE aquaterra_works SET plot_id = dst, factor = v_f WHERE plot_id = src;
  UPDATE aquaterra_crews SET plot_id = dst WHERE plot_id = src;
  PERFORM aquaterra_crew_keep(w.owner, old - src::text);
END $do$;
