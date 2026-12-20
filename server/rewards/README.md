# Rewards for coming back and exploring (2026-12-20)

`rewards.sql` (one-off, rerun-safe; run after `projects.sql` and `travel.sql`, and again if one of them is re-run).

- **Week streak prize.** The day streak (`aquaterra_streaks`, counted by the briefing when the world opens) pays
  on day 7, 14, 21… : week 1 `streak_week_prize` (100), each further week in a row `streak_week_step` (+50),
  at most `streak_week_max` (500). A missed day starts again from week 1. Table `aquaterra_streak_prizes`,
  ledger kind `streak_prize`.
- **Explorer prize.** First arrival in a district (any leg of a trip) pays `explore_district_prize` (25),
  at most `explore_daily_max` (5) districts a day. Trigger on `aquaterra_trips`; never stops a trip.
  Districts visited before the migration count as visited, unpaid. Table `aquaterra_explorer_visits`,
  ledger kind `explore_prize`.
- Paid from the AquaTerra Reserve (`treasury`); an empty Reserve pays 0, recorded.
- The briefing answer gets `streak.weekDay|nextPrize|prize|explored|districts|explorePrize`, the travel `go`
  answer gets `explorer` — added by text replace in `aquaterra_projects` / `aquaterra_travel`; the last
  SELECT of the migration says whether both were patched.

All five numbers are laws (`aquaterra_gov_params`). Test: `python3 server/rewards/test_rewards.py`.
