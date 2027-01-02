# City projects, district levels, briefing

`projects.sql` (one-off, rerun-safe; needs farm, industry, city, quests, handles). Reached through the farm
webhook: `aquaterra_farm()` hands `projects | give | briefing` to `aquaterra_projects()`; the n8n
"[73] Validate Farm" node must list these actions (`server/farm/validate.js`).

- `aquaterra_city_projects` / `aquaterra_city_project_gifts`: the Bridge to Terra Incognita. Materials leave the
  game, Tide goes to `state:projects`. Done when every part is complete.
- District level from NPC residents + jobs (laws `district_town|city|metropolis`).
- `aquaterra_streaks`: day streak, counted by the `briefing` call when the world opens.

Terra Incognita itself is client-side: `src/game/world/expansions.ts` (entry "Terra Incognita", region
`incognita` with `fog`), `src/game/world/fog.ts`. Its plots and districts are left out of the land registry,
districts, travel and build-site exports, so they are not on the server and not on sale.

`isle.sql` (one-off, rerun-safe) opens the second project, `signal`: Signal Isle and its stone bridge
(`src/game/world/signalIsle.ts`). Run it right after the site with the isle is live. It also takes the 321 water
plots under the isle out of the catalog and keeps the road over the bridge off sale.

`isle-badge.sql` (one-off, rerun-safe): the badge Mist Lifter for everyone who gave to `signal`.

Test: `python3 server/projects/test_projects.py` (scratch Postgres).
