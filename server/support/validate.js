// AquaTerra Support. The browser sends JSON as text/plain. All rules live in aquaterra_support_open() (server/support/support.sql).
let b = $input.first().json.body || {};
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
const req = { action: ['start', 'mine', 'cancel', 'status'].includes(b.action) ? b.action : 'invalid' };
const s = String(b.session || '').replace(/[^a-f0-9]/g, '').slice(0, 64);
if (s) req.session = s;
if (typeof b.line === 'string') req.line = b.line.replace(/[^a-z0-9]/g, '').slice(0, 12);
if (Number.isInteger(b.cents)) req.cents = b.cents;
if (b.monthly === true) req.monthly = true;
if (typeof b.ref === 'string') req.ref = b.ref.toLowerCase().replace(/[^a-f0-9-]/g, '').slice(0, 36);
return [{ json: { req: JSON.stringify(req) } }];
