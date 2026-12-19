// n8n Code node "Edition Batches": the owners of every copy, 25 assets per GraphQL request (aliases a0..a24).
const plan = $input.first().json.r;
const out = [];
for (const c of plan.collections || []) {
  const ids = c.assets || [];
  for (let i = 0; i < ids.length; i += 25) {
    const part = ids.slice(i, i + 25);
    const q = part.map((id, k) => `a${k}: editions(assetId: "${id}") { editions { id index owner { username } } }`).join(' ');
    out.push({ json: { assets: part, body: { query: `{ public { ${q} } }` } } });
  }
}
return out.length ? out : [{ json: { assets: [], body: { query: '{ public { collectedEditionsTotal(ownerId: "aquaterraworld") } }' } } }];
