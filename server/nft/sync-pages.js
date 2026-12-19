// n8n Code node "Asset Pages": one GraphQL request per page of 100 assets of every enabled collection.
const plan = $input.first().json.r;
const out = [];
for (const c of plan.collections || []) {
  for (let skip = 0; skip < 2000; skip += 100) {
    out.push({ json: { collection: c.id, body: { query: `{ public { assets(collectionId: "${c.id}", first: 100, skip: ${skip}) { id name description copies cover { url } main { url } } } }` } } });
  }
}
return out;
