# Star Caravan

A merchant from another world, Zahir al-Najm, visits First Light City a few times a day.

Rules: `caravan.sql` (one-off migration, safe to run again; run after farm, industry and orbit).
Test: `PGHOST=/var/tmp/pg PGPORT=5433 python3 server/caravan/test_caravan.py`.

n8n **[77 PUBLIC] AquaTerra Caravan**, `POST /webhook/aquaterra-caravan` (status | sell | buy):
webhook → Code node `validate.js` → Postgres `SELECT aquaterra_caravan($1::jsonb)` → respond.

- Visits start at the hours in `aquaterra_caravan_slots` (UTC, default 06, 12, 18 = 08:00, 14:00, 20:00 Sofia)
  and last `caravan_visit_minutes` (120). No scheduler: the visit comes from the clock.
- He buys every good of the storehouse (`aquaterra_farm_barn`); `caravan_wanted` goods a visit at 1.4–1.8× the
  Reserve price, the rest at 0.8–1.15×. Paid from the Reserve; `caravan_tax_pct` (10) to `state:treasury`.
  Per visit: demand per good worth `caravan_demand_tide`, shared by all residents. `caravan_purse` Tide per resident, 0 = no limit (the default since 2026-12-04).
- He sells `caravan_offers` goods a visit, always dearer than he buys them, stock worth `caravan_stock_tide`;
  the buyer pays the Reserve plus `caravan_tax_pct` import duty to `state:treasury`. Free Tide only.
- Prices come from md5 of the visit id: the same for everybody during a visit.
- The State storehouse is not touched.
