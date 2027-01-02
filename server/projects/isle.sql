-- Signal Isle: the city project "signal" and the land under the isle. One-off migration, safe to run again.
-- Needs: projects.sql; roads.sql with bridge.sql if they are there.
-- Run it right AFTER the site with the isle is live: the hourly land sync of an older site puts the plots back.
-- n8n quirks: no double-dollar quotes (use $fn$), no positional parameters in the text,
-- no dollar sign right before a quote, no apostrophes in comments.
--
--  * Residents give building materials, food, seafood and Tide. When every part is full the project is done by itself
--    (aquaterra_projects, action give): the site lifts the cloud, and the hourly syncs take the district and the road.
--  * The 321 water plots under the isle (the same ids as in the game, checked by signalIsle.test.ts) leave the catalog.
--    Nobody owns one; if that changed, the migration stops. A plot outside the catalog cannot be bought.
--    In land-registry.json they are land with the key signal-land, which no project has: they stay off sale
--    until the state decides otherwise. Then the sync adds them with their land addresses.
--  * The road over the stone bridge (Goldgrass Plains 15, Signal Isle 65) is not for sale: it gets no row in
--    aquaterra_roads, and its fares stay in the state treasury.

INSERT INTO aquaterra_city_projects (key, sort, goods, tide) VALUES
  ('signal', 2, '{"bricks": 300, "steel": 120, "glass": 120, "concrete": 200, "materials": 150, "food": 1500, "seafood": 600}'::jsonb, 25000)
ON CONFLICT (key) DO NOTHING;

DO $do$
DECLARE
  ids int[] := ARRAY[
    5225, 5273, 5274, 5323, 5324, 5325, 5372, 5373, 5374, 5375, 5421, 5422, 5423, 5424, 5465, 5466, 5467,
    5468, 5469, 5511, 5512, 5513, 5514, 5559, 5560, 5561, 5861, 5914, 5966, 5967, 6013, 6014, 6015, 6055,
    6056, 6057, 6093, 6094, 6095, 6096, 6126, 6127, 6128, 6129, 8595, 8596, 8597, 8620, 8621, 8622, 8623,
    8624, 8646, 8647, 8648, 8649, 8650, 8651, 8673, 8674, 8675, 8676, 8677, 8699, 8700, 8701, 8702, 8703,
    8725, 8726, 8727, 8728, 8729, 8752, 8753, 8754, 8755, 8779, 8780, 8781, 8782, 8783, 8807, 8808, 8809,
    8810, 8811, 8812, 8835, 8836, 8837, 8838, 8839, 8840, 8841, 8860, 8861, 8862, 8863, 8864, 8865, 8866,
    8867, 8868, 8869, 8870, 8888, 8889, 8890, 8891, 8892, 8893, 8894, 8895, 8896, 8897, 8898, 8899, 8917,
    8918, 8919, 8920, 8921, 8922, 8923, 8924, 8925, 8926, 8927, 8945, 8946, 8947, 8948, 8949, 8950, 8951,
    8952, 8953, 8954, 8955, 8973, 8974, 8975, 8976, 8977, 8978, 8979, 8980, 8981, 8982, 8983, 9001, 9002,
    9003, 9004, 9005, 9006, 9007, 9008, 9009, 9010, 9011, 9028, 9029, 9030, 9031, 9032, 9033, 9034, 9035,
    9036, 9037, 9038, 9054, 9055, 9056, 9057, 9058, 9059, 9060, 9061, 9062, 9063, 9064, 9080, 9081, 9082,
    9083, 9084, 9085, 9086, 9087, 9088, 9089, 9090, 9107, 9108, 9109, 9110, 9111, 9112, 9113, 9134, 9135,
    9136, 9137, 9138, 9139, 9161, 9162, 9163, 9164, 9165, 9166, 9186, 9187, 9188, 9189, 9190, 9191, 9209,
    9210, 9211, 9212, 9213, 9214, 9215, 9216, 9233, 9234, 9235, 9236, 9237, 9238, 9239, 9240, 9241, 9256,
    9257, 9258, 9259, 9260, 9261, 9262, 9263, 9264, 9278, 9279, 9280, 9281, 9282, 9283, 9284, 9285, 9286,
    9299, 9300, 9301, 9302, 9303, 9304, 9305, 9306, 9307, 9320, 9321, 9322, 9323, 9324, 9325, 9326, 9327,
    9340, 9341, 9342, 9343, 9344, 9345, 9346, 9347, 9359, 9360, 9361, 9362, 9363, 9364, 9365, 9366, 9378,
    9379, 9380, 9381, 9382, 9383, 9384, 9395, 9396, 9397, 9398, 9399, 9400, 9410, 9411, 9412, 9413, 9414,
    9415, 9425, 9426, 9427, 9428, 9429, 9439, 9440, 9441, 9442, 9443, 9451, 9452, 9453, 9454
  ];
  n int; src text;
  a text := 'WHERE r.mode = ''car''';
  b text := 'WHERE r.mode = ''car'' AND NOT (r.a = 15 AND r.b = 65)';
BEGIN
  IF cardinality(ids) <> 321 THEN RAISE EXCEPTION 'isle.sql: % plots, not 321', cardinality(ids); END IF;
  LOCK TABLE aquaterra_plot_owners IN SHARE ROW EXCLUSIVE MODE; -- nobody buys one while this runs
  SELECT count(*) INTO n FROM aquaterra_plot_owners WHERE plot_id = ANY (ids);
  IF n > 0 AND EXISTS (SELECT 1 FROM aquaterra_plots WHERE id = ANY (ids) AND address LIKE 'Water Plot %') THEN
    RAISE EXCEPTION 'isle.sql: % plots under the isle have an owner', n;
  END IF;
  DELETE FROM aquaterra_plots WHERE id = ANY (ids) AND address LIKE 'Water Plot %';
  GET DIAGNOSTICS n = ROW_COUNT;
  RAISE NOTICE 'isle.sql: % water plots left the catalog', n;

  -- the deployed function carries patches, so it is changed in place
  IF to_regprocedure('aquaterra_roads_sync()') IS NOT NULL THEN
    src := pg_get_functiondef('aquaterra_roads_sync()'::regprocedure);
    IF position(b IN src) = 0 THEN
      IF position(a IN src) = 0 THEN RAISE EXCEPTION 'isle.sql: aquaterra_roads_sync has no anchor'; END IF;
      EXECUTE replace(src, a, b);
    END IF;
  END IF;
END $do$;
