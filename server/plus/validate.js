// AquaTerra Resident+. The browser sends JSON as text/plain. All rules live in aquaterra_plus() (server/plus/plus.sql).
let b = $input.first().json.body || {};
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
const req = { action: ['plus', 'plus_color', 'plus_claim'].includes(b.action) ? b.action : 'invalid' };
const s = String(b.session || '').replace(/[^a-f0-9]/g, '').slice(0, 64);
if (s) req.session = s;
if (typeof b.color === 'string') req.color = b.color.replace(/[^a-z]/g, '').slice(0, 12);
// a Google Play token with any other character is not one, so it is not cut to fit
if (typeof b.token === 'string' && /^[A-Za-z0-9._-]{16,1500}$/.test(b.token)) req.token = b.token;
return [{ json: { req: JSON.stringify(req), session: s } }];
