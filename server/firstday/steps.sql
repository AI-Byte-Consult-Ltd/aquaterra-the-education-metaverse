-- Read only. How far residents who planted their first field since a date have come (Alexander, 2026-12-30: harvest promised
-- for tomorrow and shown in the bell, notifications offered right after the offer of a pack). Compare the weeks before and after the release.
WITH ff AS (SELECT email, at, at >= '2026-12-30 19:45+00' AS new_card FROM aquaterra_first_field WHERE at >= '2026-12-19')
SELECT new_card, count(*) AS first_field,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM aquaterra_farm_log l WHERE l.email = ff.email AND l.kind = 'harvest')) AS harvested,
  count(*) FILTER (WHERE (SELECT count(*) FROM aquaterra_farm_log l WHERE l.email = ff.email AND l.kind = 'plant') >= 2) AS second_field,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM aquaterra_push_devices d WHERE d.email = ff.email)) AS notifications_on,
  count(*) FILTER (WHERE EXISTS (SELECT 1 FROM aquaterra_active_days a WHERE a.email = ff.email AND a.day > (ff.at AT TIME ZONE 'UTC')::date)) AS came_back
FROM ff GROUP BY 1 ORDER BY 1;
