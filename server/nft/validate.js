// n8n Code node "Validate NFT". The browser sends JSON as text/plain.
// Rules live in aquaterra_cdc() (server/nft/nft.sql); this node only cleans the request.
let b = $input.first().json.body || {};
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
const actions = ['nft', 'nftmap', 'nftlink', 'nftverify', 'nftrefresh', 'nftunlink', 'nftplace', 'nftremove', 'nftcollect', 'nftkind'];
const req = { action: actions.includes(b.action) ? b.action : 'invalid' };
const s = String(b.session || '').replace(/[^a-f0-9]/g, '').slice(0, 64);
if (s) req.session = s;
if (typeof b.username === 'string') req.username = b.username.trim().replace(/^@/, '').replace(/[^A-Za-z0-9_.-]/g, '!').slice(0, 41);
for (const k of ['edition', 'asset']) if (typeof b[k] === 'string' && /^[a-f0-9]{16,64}$/.test(b[k])) req[k] = b[k];
const n = Math.trunc(Number(b.plotId));
if (b.plotId !== undefined && Number.isFinite(n) && n >= 0 && n < 1e9) req.plotId = String(n);
if (['home', 'business', 'landmark', 'vehicle', 'boat', 'decor', 'keepsake'].includes(b.kind)) req.kind = b.kind;
return [{ json: { req: JSON.stringify(req) } }];
