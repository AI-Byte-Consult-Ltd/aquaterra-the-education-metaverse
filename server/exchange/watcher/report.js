// A scan that failed must look like a failure: for five weeks refusals of the node passed for success.
const s = $('Scan Chain').first().json;
if (!s.complete) throw new Error('Cronos was not read, blocks from ' + s.from + ' wait: ' + s.error);
if (s.unexplained) throw new Error('CRO came to the project wallet through a contract, blocks ' + s.from + '-' + s.to + ': look at it by hand');
return [{ json: { ok: true, from: s.from, to: s.to, found: s.transfers.length } }];
