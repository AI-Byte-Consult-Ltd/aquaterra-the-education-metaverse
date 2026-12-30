// AquaTerra achievements for Google Play Games. The app sends JSON as text/plain. Counting: aquaterra_playgames() (server/playgames/playgames.sql).
let b = $input.first().json.body || {};
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
const req = { action: b.action === 'progress' ? 'progress' : 'invalid' };
const s = String(b.session || '').replace(/[^a-f0-9]/g, '').slice(0, 64);
if (s) req.session = s;
return [{ json: { req: JSON.stringify(req) } }];
