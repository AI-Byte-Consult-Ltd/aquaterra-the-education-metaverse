# City orders and workforce

Rules: `city.sql` (one-off migration, safe to run again; run after farm and industry).
Test: `PGHOST=/var/tmp/pg PGPORT=5433 python3 server/city/test_city.py`.

Same webhook as farms (n8n **[73 PUBLIC] AquaTerra Farm**): `aquaterra_farm()` hands `city | deliver` to `aquaterra_city()`.

- Workforce: homes house NPC residents (starter house, cottage, skyscraper by height, laws `workforce_*`); companies and
  fields have jobs (`aquaterra_city_jobs`). Output = `workforce_base_pct` + the rest times people/jobs. Industry applies it
  in `aquaterra_ind_per_day`, farms at harvest (`aquaterra_farm_staff`, 1 while the city is not installed).
- City orders: each UTC day NICS AI posts `city_orders_day` orders (land crop, material, raw, sea crop), goods made last
  week first. Pay = Reserve price × `city_order_bonus_pct`, from the Reserve as income (10% tax). Limits:
  `city_order_share_pct` of an order per resident, `city_order_cap` TIDE a day, `city_orders_pot` for the whole day.

## Crews (1.8.2)

`crews.sql`, run after `city.sql` and the farm: a free base crew of 2 for every landowner, crews sent to one place (a full crew gives 100%, a double crew 125%, shift of 4 hours), and crews hired for TIDE (field, company, builders). Without any choice free people share all jobs as before. Test: `test_crews.py`. What each trade wears on the map: `src/game/orders/outfits.ts`.

`sendall.sql`, run after `crews.sql` and `server/tech/progress.sql` (and again after a new run of `farm.sql` or `crews.sql`): `crewall` {plan: "plot:people,..."} sends many crews in one request, all or nothing, and `crews` tells `readyAt` and `worth` of each place. The page /workers makes the plan (`src/game/crew/plan.ts`). The n8n Code node (`server/farm/validate.js`) must let `crewall` and `plan` through. Test: `test_sendall.py`.

`server/tech/progress.sql` (homes move into the next era without demolition, tool sets per land, trained workers) adds its part to the farm, city, crew, level and industry functions. Run it again after any rerun of `build.sql`, `levels.sql`, `industry.sql`, `farm.sql`, `city.sql` or `crews.sql`; it is safe to repeat. Test: `server/tech/test_progress.py`.
