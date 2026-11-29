# State storehouse

Everything residents sell to the state is kept in `aquaterra_state_stock` (per good) with every
receipt in `aquaterra_state_stock_log`. Nothing leaves it yet: how the state uses its stock is
decided later.

| Source | How it is caught |
| --- | --- |
| `reserve` crops/resources sold to the Reserve on /farm | trigger on `aquaterra_farm_log` |
| `city` city orders on /orders | trigger on `aquaterra_farm_log` |
| `orbit` Orbit hold sold (kept as `sky*` goods) | trigger on `aquaterra_orbit_log` |
| `house_sale` house sold to the Reserve | `aquaterra_industry_salvage(act 'sell')` |
| `plot_sale` plot sold to the state on /agency | trigger on `aquaterra_state_buybacks` |

Migration `statestock.sql` is one-off and rerun-safe; it also backfills what was sold before.
Test: `python3 server/statestock/test_statestock.py` (scratch Postgres, runs the city test first).
