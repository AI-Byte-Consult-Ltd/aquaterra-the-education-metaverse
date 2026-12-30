// Checks that a rewarded-video callback really comes from Google (AdMob server-side verification):
// ECDSA P-256 with SHA-256 over the query string before "&signature=", keys from
// https://gstatic.com/admob/reward/verifier-keys.json (developers.google.com/admob/android/ssv).
// n8n Code nodes have no crypto module, so the public check is written out here. It holds no secret: a wrong
// signature is refused, and test_verify.mjs compares it with the crypto module of Node on many signatures.
const P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffffn;
const N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;
const B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604bn;
const G = [0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296n, 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5n];
const mod = (a, m) => { const r = a % m; return r < 0n ? r + m : r; };
const inv = (a, m) => { let [r0, r1, s0, s1] = [m, mod(a, m), 0n, 1n]; while (r1) { const q = r0 / r1; [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1]; } return mod(s0, m); };
// points are [x, y], null is the point at infinity
const add = (p, q) => {
  if (!p) return q;
  if (!q) return p;
  let k;
  if (p[0] === q[0]) { if (mod(p[1] + q[1], P) === 0n) return null; k = mod((3n * p[0] * p[0] - 3n) * inv(2n * p[1], P), P); }
  else k = mod((q[1] - p[1]) * inv(q[0] - p[0], P), P);
  const x = mod(k * k - p[0] - q[0], P);
  return [x, mod(k * (p[0] - x) - p[1], P)];
};
const mul = (n, p) => { let r = null; for (; n > 0n; n >>= 1n) { if (n & 1n) r = add(r, p); p = add(p, p); } return r; };
const big = (bytes) => bytes.reduce((a, x) => (a << 8n) | BigInt(x), 0n);
const bytesOf = (s) => { // base64 or base64url
  const t = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const out = []; let v = 0, n = 0;
  for (const ch of String(s).replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')) {
    const i = t.indexOf(ch); if (i < 0) return [];
    v = ((v << 6) | i) & 0xffff; n += 6;
    if (n >= 8) { n -= 8; out.push((v >> n) & 255); }
  }
  return out;
};
const sha256 = (text) => { // ASCII only, which the caller makes sure of
  const K = [], H = []; const frac = (x) => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let c = 2; K.length < 64; c++) { let p = true; for (let i = 2; i * i <= c; i++) if (c % i === 0) { p = false; break; } if (p) { if (H.length < 8) H.push(frac(Math.sqrt(c))); K.push(frac(Math.cbrt(c))); } }
  const m = [...text].map((c) => c.charCodeAt(0)); const bits = m.length * 8;
  m.push(128); while (m.length % 64 !== 56) m.push(0);
  for (let i = 7; i >= 0; i--) m.push(Math.floor(bits / 2 ** (8 * i)) & 255);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < m.length; o += 64) {
    const w = []; for (let i = 0; i < 16; i++) w[i] = (m[o + 4 * i] << 24) | (m[o + 4 * i + 1] << 16) | (m[o + 4 * i + 2] << 8) | m[o + 4 * i + 3];
    for (let i = 16; i < 64; i++) w[i] = (w[i - 16] + (rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  }
  return H.reduce((r, x) => (r << 32n) | BigInt(x >>> 0), 0n);
};
const verify = (text, sig64, key64) => {
  const d = bytesOf(sig64), k = bytesOf(key64);
  // public key: the last 65 bytes of its DER form are 04, x, y
  const pt = k.slice(-65); if (k.length !== 91 || pt[0] !== 4) return false;
  const Q = [big(pt.slice(1, 33)), big(pt.slice(33))];
  if (Q[0] >= P || Q[1] >= P || mod(Q[1] * Q[1] - (Q[0] * Q[0] * Q[0] - 3n * Q[0] + B), P) !== 0n) return false;
  // signature: 30 len 02 len r 02 len s
  if (d[0] !== 48 || d[1] !== d.length - 2 || d[2] !== 2) return false;
  const a = d[3]; if (d[4 + a] !== 2 || d[5 + a] !== d.length - 6 - a) return false;
  const r = big(d.slice(4, 4 + a)), s = big(d.slice(6 + a));
  if (r <= 0n || r >= N || s <= 0n || s >= N) return false;
  const w = inv(s, N);
  const X = add(mul(mod(sha256(text) * w, N), G), mul(mod(r * w, N), Q));
  return !!X && mod(X[0], N) === r;
};
// Google signs the parameters in alphabetical order, signature and key_id come after them.
// Our own values are plain letters and digits, so nothing needs encoding again; anything else is refused.
const check = (query, keys) => {
  const names = Object.keys(query || {});
  if (names.length < 3 || names.length > 20) return null;
  if (names.some((n) => !/^[a-z_]{1,30}$/.test(n) || !/^[A-Za-z0-9_=-]{0,300}$/.test(String(query[n])) || typeof query[n] !== 'string')) return null;
  const key = ((keys && keys.keys) || []).find((x) => String(x.keyId) === query.key_id);
  if (!key) return null;
  const text = names.filter((n) => n !== 'signature' && n !== 'key_id').sort().map((n) => n + '=' + query[n]).join('&');
  if (!verify(text, query.signature, key.base64)) return null;
  return { tx: query.transaction_id || '', unit: query.ad_unit || '', ticket: query.custom_data || '' };
};
let keys = $input.first().json;
if (typeof keys.data === 'string') { try { keys = JSON.parse(keys.data); } catch (e) { keys = {}; } }
const g = check($('Google Callback').first().json.query, keys);
return [{ json: { valid: !!g, g: JSON.stringify(g || {}) } }];
