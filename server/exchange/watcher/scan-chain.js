// Reads Cronos for money that arrived: USDT from the log of the token, CRO from the balance of the project wallet.
// The public node takes at most 10 calls in one request and 2,000 blocks of logs (until 2027-01-02 we sent 42 calls, and every answer was a refusal).
// Any refusal stops the scan and leaves the block pointer where it is: the next run reads the same blocks again, SQL ignores duplicates.
const plan = $('Plan').first().json.r;
const rpc = async (calls) => {
  const out = [];
  for (let i = 0; i < calls.length; i += 10) {
    const body = calls.slice(i, i + 10).map(([method, params], k) => ({ jsonrpc: '2.0', id: k, method, params }));
    const r = await this.helpers.httpRequest({ method: 'POST', url: 'https://evm.cronos.org', body, json: true, timeout: 20000 });
    for (let k = 0; k < body.length; k++) {
      const a = Array.isArray(r) ? r.find((x) => x.id === k) : null;
      if (!a || a.error || a.result === undefined || a.result === null) throw new Error(body[k].method + ': ' + ((a && a.error && a.error.message) || 'no answer'));
      out.push(a.result);
    }
  }
  return out;
};
const hex = (n) => '0x' + n.toString(16);
const pad = (a) => '0x' + '0'.repeat(24) + a.slice(2).toLowerCase();
const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const transfers = [];
let from = 0, to = 0, error = null, unexplained = 0;
try {
  const latest = parseInt((await rpc([['eth_blockNumber', []]]))[0], 16) - 1;
  from = plan.lastBlock ? Number(plan.lastBlock) + 1 : latest - 5;
  if (from > latest) from = latest;
  to = Math.min(latest, from + 1999);
  const addrs = (plan.addresses || []).filter((a) => /^0x[0-9a-f]{40}/.test(a));
  if (addrs.length && plan.usdtContract) {
    const [logs] = await rpc([['eth_getLogs', [{ fromBlock: hex(from), toBlock: hex(to), address: plan.usdtContract, topics: [TRANSFER, null, addrs.map(pad)] }]]]);
    for (const log of logs) {
      if (log.removed) continue;
      transfers.push({ hash: log.transactionHash, logIndex: parseInt(log.logIndex, 16), token: 'USDT', from: '0x' + log.topics[1].slice(26), to: '0x' + log.topics[2].slice(26), amount: BigInt(log.data).toString(), block: parseInt(log.blockNumber, 16) });
    }
  }
  if (plan.cro && plan.deposit) {
    const deposit = plan.deposit.toLowerCase();
    // balance and number of sent transactions after a block: the same at both ends means that nothing came and nothing went
    const state = async (b) => (await rpc([['eth_getBalance', [deposit, hex(b)]], ['eth_getTransactionCount', [deposit, hex(b)]]])).join('|');
    const look = async (a, before, b, after) => {
      if (before === after) return;
      if (b - a === 1) {
        const [block] = await rpc([['eth_getBlockByNumber', [hex(b), true]]]);
        let found = 0;
        for (const tx of block.transactions || []) {
          if (tx.to && tx.to.toLowerCase() === deposit && BigInt(tx.value) > 0n) {
            const [receipt] = await rpc([['eth_getTransactionReceipt', [tx.hash]]]);
            if (receipt.status !== '0x1') continue; // a refused transfer stays in the block, the money does not move
            found++;
            transfers.push({ hash: tx.hash, logIndex: -1, token: 'CRO', from: tx.from, to: deposit, amount: BigInt(tx.value).toString(), block: b });
          }
        }
        if (!found && BigInt(after.split('|')[0]) > BigInt(before.split('|')[0])) unexplained++;
        return;
      }
      const m = Math.floor((a + b) / 2);
      const mid = await state(m);
      await look(a, before, m, mid);
      await look(m, mid, b, after);
    };
    await look(from - 1, await state(from - 1), to, await state(to));
  }
} catch (e) {
  error = String((e && e.message) || e).slice(0, 300);
}
return [{ json: { from, to, transfers, complete: !error, error, unexplained } }];
