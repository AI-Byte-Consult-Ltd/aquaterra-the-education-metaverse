// n8n Code node "Done Steps": one step 'done' per collection once every copy is read.
const plan = $('Plan Editions').first().json.r;
return (plan.collections || []).map((c) => ({ json: { req: JSON.stringify({ step: 'done', collection: c.id }) } }));
