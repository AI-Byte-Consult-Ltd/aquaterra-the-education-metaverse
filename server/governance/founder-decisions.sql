-- AquaTerra: decisions of the Founder in the statute book (Alexander, 2026-12-22). One-off, safe to run again.
-- Run after schema.sql, functions.sql and api.sql. The game shows a decision with a code in the language of the player
-- (src/game/state/codex.ts); the text here is what the API, the journal and NICS AI read.
-- Only decisions he really made are listed. farm_rest sets a number that citizens can change by vote: then the new
-- law takes its place.

INSERT INTO aquaterra_gov_laws (code, kind, source, title, body, param_key, enacted_at)
SELECT x.code, 'founder', 'founder', x.title, x.body, x.param_key, x.at::timestamptz FROM (VALUES
  ('first_field', 'A reward for the first field',
   'Every resident who plants a first field receives 200 TIDE from the Reserve, once.', NULL, '2026-12-21 22:36+00'),
  ('farm_growth', 'Farms that grow',
   'A field that borders other fields of the same farm gives a larger harvest. Farmers may grow rare crops and receive harvest orders every day.', NULL, '2026-12-21 23:44+00'),
  ('farm_rest', 'Farms work without workers',
   'A farm without workers still brings in most of its harvest, so a newcomer can live from the land.', 'farm_base_pct', '2026-12-22 00:46+00'),
  ('storm_goal', 'Storms count those who are here',
   'The goal of a storm depends on the residents who come back to the game, not on everyone who ever signed up.', NULL, '2026-12-22 00:46+00'),
  ('council_votes', 'No law without the Council',
   'A law voted by the citizens takes effect only when the Council has voted for it as well. Silence is not consent.', NULL, '2026-12-22 00:54+00'),
  ('council_ladder', 'The Council is the last step',
   'A citizen may stand for an elected seat of the Council of First Light only after serving in office as a Mayor, an elected deputy or a Director. Nobody takes a Council seat unopposed or without votes. Service accounts of the game do not stand for office.', 'council_min_office_days', '2026-12-25 21:10+00')
) x(code, title, body, param_key, at)
ON CONFLICT (code) DO NOTHING;
