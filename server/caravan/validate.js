// AquaTerra Star Caravan. The browser sends JSON as text/plain.
// All rules live in the SQL function aquaterra_caravan() (server/caravan/caravan.sql).
let b = $input.first().json.body || {};
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
const actions = ['status', 'sell', 'buy'];
const req = { action: actions.includes(b.action) ? b.action : 'invalid' };
const s = String(b.session || '').replace(/[^a-f0-9]/g, '').slice(0, 64);
if (s) req.session = s;
if (typeof b.good === 'string') req.good = b.good.replace(/[^A-Za-z0-9]/g, '').slice(0, 30);
if (b.qty !== undefined) { const n = Math.trunc(Number(b.qty)); if (Number.isFinite(n) && n > 0 && n < 1e9) req.qty = String(n); }
return [{ json: { req: JSON.stringify(req) } }];
