-- AquaTerra 1.9.3: a house a resident built is taken down (or sold) before a new one goes up. One-off patch for the
-- live function, which carries later patches of tech, levels and tools. Safe to run again. build.sql already has the rule.
-- The starter home of the map still makes room by itself: it was never built by the resident.
DO $do$
DECLARE src text; a text := 'IF act = ''build'' AND NOT COALESCE((req->>''replace'')::boolean, false) THEN RAISE EXCEPTION ''occupied''; END IF;';
BEGIN
  src := pg_get_functiondef('aquaterra_build(jsonb)'::regprocedure);
  IF position('b.plot_id IS NOT NULL OR NOT COALESCE((req->>''replace'')' IN src) > 0 THEN RETURN; END IF;
  IF (length(src) - length(replace(src, a, ''))) / length(a) <> 1 THEN RAISE EXCEPTION 'demolish first: anchor not found once'; END IF;
  EXECUTE replace(src, a, 'IF act = ''build'' AND (b.plot_id IS NOT NULL OR NOT COALESCE((req->>''replace'')::boolean, false)) THEN RAISE EXCEPTION ''occupied''; END IF;');
END $do$;
