# Residents on the map, their card and private offers

- `residents.sql`: avatars, presence and who stands where. Never sends an email address.
- `card.sql` (1.8.2; run after the agency, resale and bank): `aquaterra_people()`, routed from `aquaterra_farm()`. `resident` {handle} is the card; `deals`, `dealmake`, `dealaccept`, `dealdecline`, `dealcancel` are private offers.

An offer gives and asks for an asset, TIDE or both. The TIDE of the offer and the deal duty of its maker wait in `market:escrow` for 3 days and come back in full on a refusal, a withdrawal or no answer. Commission and sales tax are those of the agency, paid by the side that receives TIDE. Do not move the escrow to an account that counts as spending: welcome TIDE would become free TIDE on the way back.

Test: `test_card.py` (runs the agency tests first).
