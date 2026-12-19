// n8n Code node "Read Answer": the Crypto.com GraphQL answer goes back to the rules with the step and session.
// A failed call (Crypto.com down, not JSON) sends data: null, and the rules answer cdc_down.
const check = $('Run NFT').first().json.r.check;
const req0 = JSON.parse($('Validate NFT').first().json.req);
const r = $input.first().json || {};
const data = r && typeof r.data === 'object' && r.data && !Array.isArray(r.data) ? r.data : null;
return [{ json: { req: JSON.stringify({ step: check.step, session: req0.session || '', data }) } }];
