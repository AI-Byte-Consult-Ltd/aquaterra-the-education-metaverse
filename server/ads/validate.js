// AquaTerra videos for a reward. The app sends JSON as text/plain. All rules live in aquaterra_ads() (server/ads/ads.sql).
let b = $input.first().json.body || {};
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
const req = { action: ['ads', 'ads_offer', 'ads_status', 'ads_use'].includes(b.action) ? b.action : 'invalid' };
const s = String(b.session || '').replace(/[^a-f0-9]/g, '').slice(0, 64);
if (s) req.session = s;
if (b.kind === 'field' || b.kind === 'build') req.kind = b.kind;
if (/^[0-9]{1,9}$/.test(String(b.plotId))) req.plotId = String(b.plotId);
if (typeof b.ticket === 'string' && /^[a-f0-9]{32}$/.test(b.ticket)) req.ticket = b.ticket;
return [{ json: { req: JSON.stringify(req) } }];
