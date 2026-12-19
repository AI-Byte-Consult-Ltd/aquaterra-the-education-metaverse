// n8n Code node "Edition Rows": each answer becomes one aquaterra_cdc_internal step 'editions'.
const batches = $('Edition Batches').all();
const out = [];
$input.all().forEach((it, i) => {
  const d = it.json && it.json.data;
  if (d && d.public && batches[i] && batches[i].json.assets.length) out.push({ json: { req: JSON.stringify({ step: 'editions', assets: batches[i].json.assets, data: d }) } });
});
return out.length ? out : [{ json: { req: JSON.stringify({ step: 'noop' }) } }];
