// n8n Code node "Asset Rows": each page answer becomes one aquaterra_cdc_internal step 'assets'. Empty pages are dropped.
const pages = $('Asset Pages').all();
const out = [];
$input.all().forEach((it, i) => {
  const d = it.json && it.json.data;
  const list = d && d.public && Array.isArray(d.public.assets) ? d.public.assets : [];
  if (list.length && pages[i]) out.push({ json: { req: JSON.stringify({ step: 'assets', collection: pages[i].json.collection, data: d }) } });
});
return out.length ? out : [{ json: { req: JSON.stringify({ step: 'noop' }) } }];
