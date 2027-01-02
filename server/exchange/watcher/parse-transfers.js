// What the scan found, for SQL. The block pointer moves only after a scan without errors.
const s = $('Scan Chain').first().json;
const usd = Number((($('CRO Price').first() || {}).json || {})['crypto-com-chain']?.usd);
const req = { action: 'scan_result', toBlock: s.complete ? s.to : 0, transfers: s.transfers, croUsdMicro: usd > 0 ? Math.round(usd * 1e6) : 0 };
return [{ json: { req: JSON.stringify(req), found: s.transfers.length, complete: s.complete } }];
