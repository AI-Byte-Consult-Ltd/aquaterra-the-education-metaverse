// AquaTerra Support: asks Revolut (Merchant API). Used by both ways into the workflow:
//   the browser: one item {api_key, r} from aquaterra_support_open()
//   the schedule: one item {api_key, due} from aquaterra_support_due()
// Out: {save: [what aquaterra_support_save() stores], response: what the browser gets, or null for the schedule}.
// The key is read from protected storage at run time and never leaves this node.
const API = 'https://merchant.revolut.com/api';
const API_VERSION = '2026-08-17';
const PAGE = 'https://aquaterra.aibyteconsult.com/costs';
const row = $input.first().json;
const save = [];
const log = []; // stays in n8n

const rv = async (method, path, body, extra = {}) => {
  const res = await this.helpers.httpRequest({ method, url: API + path, json: true, body,
    headers: { Authorization: 'Bearer ' + row.api_key, 'Revolut-Api-Version': API_VERSION, ...extra },
    returnFullResponse: true, ignoreHttpStatusErrors: true });
  if (res.statusCode < 200 || res.statusCode >= 300) throw new Error(method + ' ' + path.split('/')[1] + ' -> ' + res.statusCode + ' ' + JSON.stringify(res.body ?? '').slice(0, 300));
  return res.body;
};
const id = encodeURIComponent;
const payUrl = (o) => {
  const url = String(o.checkout_url || (o.token ? 'https://checkout.revolut.com/payment-link/' + o.token : ''));
  if (!/^https:\/\/([a-z0-9-]+\.)*revolut\.com\//.test(url)) throw new Error('no checkout address');
  return url;
};
const paid = (o) => String(o.state || '').toLowerCase() === 'completed';

/** What Revolut says about one support now. */
const look = async (s) => {
  if (!s.monthly) {
    const o = await rv('GET', '/orders/' + id(s.order_id));
    if (paid(o)) return { id: s.id, state: 'paid', payments: [{ order_id: s.order_id, cents: Number(o.amount) }] };
    return { id: s.id, state: ['cancelled', 'failed'].includes(String(o.state).toLowerCase()) && !s.stop ? 'expired' : 'pending' };
  }
  const sub = await rv('GET', '/subscriptions/' + id(s.subscription_id));
  const answer = await rv('GET', '/subscriptions/' + id(s.subscription_id) + '/cycles');
  const cycles = Array.isArray(answer) ? answer : Array.isArray(answer?.cycles) ? answer.cycles : [];
  const payments = [];
  for (const c of cycles.slice(-3)) {
    if (!c.order_id) continue;
    const o = await rv('GET', '/orders/' + id(c.order_id));
    if (paid(o) && Number(o.amount) > 0) payments.push({ order_id: c.order_id, cents: Number(o.amount) });
  }
  const st = String(sub.state || '').toLowerCase();
  return { id: s.id, state: { active: 'active', paused: 'active', overdue: 'overdue', cancelled: 'cancelled', finished: 'finished' }[st] || 'pending', payments };
};

if (Array.isArray(row.due)) {
  for (const s of row.due) {
    try {
      const now = await look(s);
      if (s.stop && ['pending', 'active', 'overdue'].includes(now.state)) {
        // closed at Revolut first: nobody may be charged for a support that is closed here
        await rv('POST', s.monthly ? '/subscriptions/' + id(s.subscription_id) + '/cancel' : '/orders/' + id(s.order_id) + '/cancel');
        now.state = now.state === 'pending' ? 'expired' : 'cancelled';
      }
      save.push(now);
    } catch (e) {
      save.push({ id: s.id }); // asked again at the next check
      log.push(s.id + ': ' + e.message);
    }
  }
  return [{ json: { save: JSON.stringify(save), response: null, log } }];
}

const r = row.r || {};
let response = { ok: false, error: r.error || 'provider' };
try {
  if (!r.ok) {
    // the answer above
  } else if (r.do === 'start') {
    const back = PAGE + '?support=' + r.ref;
    if (r.monthly) {
      let variation = r.variation;
      if (!variation) {
        const plan = await rv('POST', '/subscription-plans', { name: 'AquaTerra World monthly support ' + r.cents / 100 + ' EUR',
          variations: [{ phases: [{ ordinal: 1, cycle_duration: 'P1M', amount: r.cents, currency: 'EUR' }] }] });
        variation = plan.variations[0].id;
        save.push({ id: r.id, plan: { cents: r.cents, variation_id: variation } });
      }
      const customer = await rv('POST', '/customers', { email: r.email });
      const sub = await rv('POST', '/subscriptions', { plan_variation_id: variation, customer_id: customer.id,
        external_reference: 'aqs_' + r.id, setup_order_redirect_url: back }, { 'Idempotency-Key': 'aqs-' + r.ref });
      save.push({ id: r.id, order_id: sub.setup_order_id, subscription_id: sub.id });
      response = { ok: true, ref: r.ref, checkoutUrl: payUrl(await rv('GET', '/orders/' + id(sub.setup_order_id))) };
    } else {
      const o = await rv('POST', '/orders', { amount: r.cents, currency: 'EUR', capture_mode: 'automatic',
        description: 'Support for AquaTerra World', merchant_order_data: { reference: 'aqs_' + r.id }, redirect_url: back });
      save.push({ id: r.id, order_id: o.id });
      response = { ok: true, ref: r.ref, checkoutUrl: payUrl(o) };
    }
  } else if (r.do === 'check') {
    const now = await look(r);
    save.push(now);
    response = { ok: true, state: now.state, monthly: r.monthly };
  } else if (r.do === 'cancel') {
    await rv('POST', '/subscriptions/' + id(r.subscription_id) + '/cancel');
    save.push({ id: r.id, state: 'cancelled' });
    response = { ok: true };
  } else {
    response = { ok: true, ...(r.mine ? { mine: r.mine } : { state: r.state, monthly: r.monthly }) };
  }
} catch (e) {
  log.push(e.message);
  response = { ok: false, error: 'provider' };
}
return [{ json: { save: JSON.stringify(save), response, log } }];
