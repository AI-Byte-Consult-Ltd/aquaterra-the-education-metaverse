// AquaTerra Farms and Harvest Market. The browser sends JSON as text/plain.
// All rules live in the SQL function aquaterra_farm() (server/farm/farm.sql).
let b = $input.first().json.body || {};
if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
if (!b || typeof b !== 'object' || Array.isArray(b)) b = {};
const actions = ['market', 'book', 'me', 'plant', 'harvest', 'clear', 'reserve', 'order', 'cancel', 'works', 'setup', 'produce', 'dismantle', 'ship', 'city', 'deliver', 'fields', 'winter', 'wintergift', 'landdrive', 'landdriveplot', 'projects', 'give', 'briefing', 'tech', 'techgive', 'crafts', 'craft', 'autoline', 'career', 'venture', 'invent', 'cipher', 'sea', 'boatbuy', 'fish', 'haul', 'comb', 'bankset', 'findsell', 'collect', 'hunt', 'huntticket', 'dig', 'season', 'checkin', 'seasonclaim', 'seasonpass', 'census', 'decor', 'decorbuy', 'decorplace', 'decorremove', 'decorcollect', 'designadd', 'designbuy', 'designretire', 'bundleadd', 'bundlecancel', 'bundlebuy', 'garage', 'vehiclebuy', 'routego', 'routedone', 'raceenter', 'storm', 'stormshift', 'stormgive', 'stormfund', 'stormrepair', 'bonds', 'bondbuy', 'bondredeem', 'officeopen', 'officecollect', 'freight', 'freightsend', 'freightdone', 'storage', 'warehousebuy', 'news', 'guilds', 'guildcreate', 'guildjoin', 'guildleave', 'guilddeposit', 'guildpay', 'guildbuild', 'guildlevel', 'guildcollect', 'guildsell', 'estates', 'estateup', 'social', 'sign', 'like', 'chat', 'chatreport', 'chatdelete', 'naming', 'namingbid', 'namingset', 'namingclear', 'firststeps', 'firstday', 'away', 'forage', 'gather', 'cook', 'dishkeep', 'dishgive', 'dishsell', 'dishfeed', 'retention', 'plantall', 'farmorder', 'feed', 'crews', 'crew', 'crewhire', 'crewall', 'resident', 'deals', 'dealmake', 'dealaccept', 'dealdecline', 'dealcancel', 'guestfee', 'chatfind', 'landprices', 'playercard', 'progress', 'toolup', 'train', 'homeera'];
const req = { action: actions.includes(b.action) ? b.action : 'invalid' };
const s = String(b.session || '').replace(/[^a-f0-9]/g, '').slice(0, 64);
if (s) req.session = s;
if (typeof b.crop === 'string') req.crop = b.crop.replace(/[^a-z]/g, '').slice(0, 20);
if (typeof b.realm === 'string') req.realm = b.realm.replace(/[^a-z0-9]/g, '').slice(0, 20);
for (const k of ['boat', 'ground', 'set', 'find']) if (typeof b[k] === 'string') req[k] = b[k].replace(/[^a-z]/g, '').slice(0, 20);
if (typeof b.item === 'string') req.item = b.item.replace(/[^a-z]/g, '').slice(0, 20);
if (typeof b.color === 'string') req.color = b.color.replace(/[^a-z]/g, '').slice(0, 12);
if (typeof b.name === 'string') req.name = b.name.replace(/[^A-Za-z0-9 '-]/g, '').slice(0, 28);
if (typeof b.plots === 'string') req.plots = b.plots.replace(/[^0-9,]/g, '').slice(0, 120);
// many crews at once, plot:people. Too long: left out whole, a cut plan would send the wrong people
if (typeof b.plan === 'string' && b.plan.length <= 20000) req.plan = b.plan.replace(/[^0-9:,]/g, '');
if (typeof b.text === 'string') req.text = b.text.replace(/[\u0000-\u001f\u007f<>]/g, ' ').slice(0, 300);
if (typeof b.card === 'string') req.card = b.card.replace(/[^a-z]/g, '').slice(0, 20);
if (typeof b.picks === 'string') req.picks = b.picks.replace(/[^a-z,]/g, '').slice(0, 80);
if (typeof b.project === 'string') req.project = b.project.replace(/[^a-z]/g, '').slice(0, 20);
if (typeof b.works === 'string') req.works = b.works.replace(/[^a-z]/g, '').slice(0, 20);
if (typeof b.resource === 'string') req.resource = b.resource.replace(/[^A-Za-z0-9 -]/g, '').slice(0, 30);
if (typeof b.handle === 'string') req.handle = b.handle.toLowerCase().replace(/[^a-z0-9_.-]/g, '').slice(0, 40);
for (const k of ['giveKind', 'wantKind']) if (typeof b[k] === 'string') req[k] = b[k].replace(/[^a-z]/g, '').slice(0, 12);
for (const k of ['giveRef', 'wantRef']) if (typeof b[k] === 'string') req[k] = b[k].replace(/[^A-Za-z0-9:_. -]/g, '').slice(0, 80);
if (b.side === 'buy' || b.side === 'sell') req.side = b.side;
const int = (v, max) => { const n = Math.trunc(Number(v)); return Number.isFinite(n) && n >= 0 && n < max ? String(n) : undefined; };
for (const k of ['plotId', 'orderId', 'units', 'qty', 'era', 'id', 'giveTide', 'wantTide']) if (b[k] !== undefined) { const v = int(b[k], 1e15); if (v !== undefined) req[k] = v; }
if (b.price !== undefined) req.price = String(b.price).replace(/[^0-9.]/g, '').slice(0, 9);
return [{ json: { req: JSON.stringify(req) } }];
