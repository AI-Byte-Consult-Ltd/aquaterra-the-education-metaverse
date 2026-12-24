# Farms and the Harvest Market

Rules: `farm.sql` (one-off migration, safe to run again; run after `server/build/build.sql` and the treasury).
Test: `PGHOST=/var/tmp/pg PGPORT=5433 python3 server/farm/test_farm.py`.

n8n **[73 PUBLIC] AquaTerra Farm**, `POST /webhook/aquaterra-farm`
(market | book | me | plant | harvest | clear | reserve | order | cancel):
webhook → Code node `validate.js` → Postgres `SELECT aquaterra_farm($1::jsonb)` → respond.

- 16 crops in `aquaterra_crops` (flowers, fruit, vegetables, wheat, rice, tea, coffee; rice came with `rice.sql`). A field covers the whole plot:
  seed `seed_per_tile × tiles` (min 1) to the Reserve, yield `yield_per_tile × tiles` after `hours`.
  Ripe for longer than `farm_wilt_hours` → half. A building on the field destroys it.
- Reserve buys at `price × farm_price_pct` as kind `income` (income tax), at most `farm_reserve_cap` Tide a day per resident.
- Harvest Market: limit orders, matched at the resting price; buy orders hold Tide in `farm:escrow`;
  the seller pays `farm_market_tax_pct` (10) to `state:treasury`. No trades with yourself.

## Farms that grow (1.7.0)

`growth.sql`, run after `farm.sql` and again after every new run of it: it adds its lines to `aquaterra_farm()`.
Test: `python3 server/farm/test_growth.py` (same variables). Then load `public/world/farm-neighbours.json` (written by
`scripts/export-farm-neighbours.ts` before each build) with `SELECT aquaterra_farm_near_sync(<json>)`, once and after every new land.

- `plantall` {crop}: every free plot the crop fits, largest first, until the free Tide ends. One payment.
- One farm: own fields on plots that share a border. `farm_group_pct` more harvest for every further field, up to `farm_group_max_pct`.
- Rare crops (`rare`): saffron, vanilla, truffle, pearl. Worth 3x the seed (others 2x), `farm_rare_max` fields at a time.
- Harvest orders (`farmorder` {orderId}): `farm_orders_day` a day for each farmer, by the size of their land, paid at
  `farm_order_bonus_pct` of the Reserve price as income, open for `farm_order_hours`.
- `me` answers with `growth`: orders, rules, workers, and free land that borders my farm.
- The n8n Code node (`validate.js`) must let the actions `plantall` and `farmorder` through.

## Seaweed (1.8.2)

`seaweed.sql`, run after `growth.sql`: the crop `kelp` for water plots, recipes for sushi and sea soap, and `feed` {plotId?}: seaweed from the barn makes the crop of a land field 20% larger, once per crop. Test: `test_seaweed.py`.
