// node server/ads/test_verify.mjs: verify.js against the crypto module of Node.
import { createSign, generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("./verify.js", import.meta.url), "utf8");
const run = (query, keys) => new Function("$input", "$", src)({ first: () => ({ json: keys }) }, () => ({ first: () => ({ json: { query } }) }))[0].json;
let n = 0;
const ok = (c, m) => { if (!c) { console.error("FAIL: " + m); process.exit(1); } n++; };
const pair = () => { const k = generateKeyPairSync("ec", { namedCurve: "prime256v1" }); return { ...k, b64: k.publicKey.export({ type: "spki", format: "der" }).toString("base64") }; };
const k1 = pair(), k2 = pair();
const keys = { keys: [{ keyId: 11, base64: k1.b64 }, { keyId: 22, base64: k2.b64 }] };
const sign = (text, key) => createSign("SHA256").update(text).sign(key).toString("base64url");
const make = (i, k = k1, id = "11") => {
  const q = { ad_network: "5450213213286189855", ad_unit: "2747237135", custom_data: i.toString(16).padStart(32, "a"), reward_amount: "1", reward_item: "boost", timestamp: String(1507770365237 + i), transaction_id: "18fa792de1bca816048293fc7" + i };
  q.signature = sign(Object.entries(q).map((e) => e.join("=")).join("&"), k.privateKey); q.key_id = id;
  return q;
};
for (let i = 0; i < 60; i++) { const q = make(i, i % 2 ? k1 : k2, i % 2 ? "11" : "22"); const r = run(q, keys); ok(r.valid && JSON.parse(r.g).ticket === q.custom_data && JSON.parse(r.g).tx === q.transaction_id, "good " + i); }
ok(run(Object.fromEntries(Object.entries(make(1)).reverse()), keys).valid, "any order of the parsed query");
ok(run(make(1), { data: JSON.stringify(keys) }).valid, "keys as text");
const bad = (m, change, k) => { const q = make(7); const r = run(change(q) || q, k || keys); ok(!r.valid && r.g === "{}", m); };
bad("another ticket", (q) => { q.custom_data = "b".repeat(32); });
bad("another transaction", (q) => { q.transaction_id += "1"; });
bad("another key", (q) => { q.key_id = "22"; });
bad("unknown key", (q) => { q.key_id = "33"; });
bad("changed signature", (q) => { q.signature = q.signature.slice(0, -4) + "AAAA"; });
bad("no signature", (q) => { delete q.signature; });
bad("something after the key", (q) => { q.extra = "1"; });
bad("a list instead of text", (q) => { q.custom_data = [q.custom_data]; });
bad("a character that needs encoding", (q) => { q.reward_item = "a&b"; });
bad("empty", () => ({}));
bad("no keys", () => undefined, {});
bad("zero signature", (q) => { q.signature = Buffer.from([48, 6, 2, 1, 0, 2, 1, 0]).toString("base64url"); });
bad("r of zero", (q) => { q.signature = Buffer.from([48, 6, 2, 1, 0, 2, 1, 1]).toString("base64url"); });
console.log(`verify: ${n} checks passed`);
