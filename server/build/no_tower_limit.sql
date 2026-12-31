-- AquaTerra, next version after 1.9.9: residents may own any number of skyscrapers (Alexander, 2026-12-31).
-- One-off, safe to run again. The limit is checked on the server only, so this works at once on the site and in every app.
-- To bring the limit back, set value to 5 here or in /admin.
UPDATE aquaterra_build_params SET value = 1000000, note = 'Skyscrapers one resident may own (1000000: no limit)'
WHERE key = 'max_towers_per_citizen';
