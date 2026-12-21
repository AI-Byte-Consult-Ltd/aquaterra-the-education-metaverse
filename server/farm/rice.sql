-- AquaTerra 1.6.0: rice paddies on land plots. One-off migration, safe to run again.
-- Same balance as every land crop (farm.sql): seed = hours / 40 Tide a tile, a harvest is worth twice the seed.
-- Grain group: Market News events for grain (drought, bumper harvest) move its price too.
INSERT INTO aquaterra_crops (key, grp, hours, seed_per_tile, yield_per_tile, price, sort) VALUES
  ('rice', 'grain', 10, 0.25, 5, 0.10, 41)
ON CONFLICT (key) DO NOTHING;
