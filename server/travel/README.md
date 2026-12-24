# Travel

`travel.sql`, then `boats.sql` and `water.sql`; piers are in `server/build/piers.sql`.

`visits.sql` (1.8.2): the guest fee. A trip that ends on the plot of another resident pays its owner `visit_fee` (5 TIDE, the travel tax comes out of it), at most once in 24 hours for the same guest and plot. Free on own and state land, and for guests without enough free TIDE: welcome TIDE is never taken, so a newcomer walks everywhere. The owner sets the fee of a plot from 0 to `visit_fee_max` (20) with `guestfee` {plotId, units} on the farm webhook (`aquaterra_guestfee`); a raise is charged after 15 minutes, a new owner starts with `visit_fee`. `network` answers with `visit` {fee, max, own {plot: fee}, free, paid}, `go` with `visitFee`.

Tests: `test_travel.py`, `test_visits.py` (runs the first one).
