-- AquaTerra 1.9.2: the price of land on the City Market. One-off migration (never per request). Safe to run again.
-- landprices {}: for every district the average price of a square metre of the plots on sale now, land and water apart:
-- all TIDE asked, divided by all square metres offered. One cell of the map is 400 square metres.
-- Water plots have no district of their own (they are all "Open water"), so each counts for the nearest district.
-- State = the registry price, shown where nobody sells.
-- goods (1.9.6, page /prices): the average price of one unit of each good in the deals between residents of the last 30 days,
-- weighted by units. A good without a deal is left out: the page then shows the price the city pays.
CREATE OR REPLACE FUNCTION aquaterra_land_prices() RETURNS jsonb LANGUAGE sql STABLE AS $fn$
  WITH d AS (
    SELECT id, name, cx, cy FROM aquaterra_districts WHERE merged_into IS NULL
  ), offers AS (
    SELECT p.district = 'Open water' AS water, l.price, p.tiles * 400 AS m2,
      CASE WHEN p.district = 'Open water' THEN (SELECT d.name FROM d WHERE d.cx IS NOT NULL ORDER BY (d.cx - p.ax) ^ 2 + (d.cy - p.ay) ^ 2, d.id LIMIT 1) ELSE p.district END AS district
    FROM aquaterra_agency_listings l JOIN aquaterra_plots p ON p.id::text = l.ref JOIN aquaterra_plot_owners o ON o.plot_id = p.id AND o.owner = l.seller
    WHERE l.kind = 'plot' AND l.status = 'open'
  ), s AS (
    SELECT district, water, round(sum(price)::numeric / sum(m2), 2) AS avg, count(*) AS n FROM offers GROUP BY 1, 2
  ), reg AS (
    SELECT district, round(sum(price)::numeric / sum(tiles * 400), 2) AS avg FROM aquaterra_plots GROUP BY 1
  )
  SELECT jsonb_build_object('ok', true, 'tileM2', 400,
    'goods', COALESCE((SELECT jsonb_agg(jsonb_build_object('key', g.crop, 'avg', g.avg, 'units', g.units) ORDER BY g.crop)
      FROM (SELECT crop, round(sum(price * qty) / sum(qty), 2) AS avg, sum(qty) AS units FROM aquaterra_farm_trades
        WHERE at > now() - interval '30 days' AND qty > 0 GROUP BY crop) g), '[]'::jsonb),
    'waterState', (SELECT avg FROM reg WHERE district = 'Open water'),
    'districts', COALESCE((SELECT jsonb_agg(jsonb_build_object('name', d.name, 'land', a.avg, 'landN', COALESCE(a.n, 0), 'state', reg.avg,
        'water', w.avg, 'waterN', COALESCE(w.n, 0)) ORDER BY d.name)
      FROM d LEFT JOIN s a ON a.district = d.name AND NOT a.water LEFT JOIN s w ON w.district = d.name AND w.water LEFT JOIN reg ON reg.district = d.name), '[]'::jsonb))
$fn$;
