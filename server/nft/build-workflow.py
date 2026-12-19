"""Writes the n8n SDK code of [79 PUBLIC] AquaTerra NFT Homes and [79 OPS] AquaTerra NFT Sync.
python3 server/nft/build-workflow.py public > public.js; python3 server/nft/build-workflow.py sync > sync.js"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(H, f)).read()
J = json.dumps
if sys.argv[1:] == ['sync']:
    import re
    t = rd('sync.tpl.js')
    PG = "{ postgres: { id: 'MM4lAhvovYd5Gu5D', name: 'NICS Trading' } }"
    t = re.sub(r'__PLAN\(([^)]+)\)__', lambda m: "node({ type: 'n8n-nodes-base.postgres', version: 2.6, config: { name: '%s', credentials: %s, executeOnce: true, parameters: { operation: 'executeQuery', query: `SELECT aquaterra_cdc_internal('{\"step\":\"plan\"}'::jsonb) AS r;` } } })" % (m.group(1), PG), t)
    t = re.sub(r'__SQL\(([^)]+)\)__', lambda m: "node({ type: 'n8n-nodes-base.postgres', version: 2.6, config: { name: '%s', credentials: %s, parameters: { operation: 'executeQuery', query: 'SELECT aquaterra_cdc_internal($1::jsonb) AS r;', options: { queryReplacement: expr('{{ [$json.req] }}') } } } })" % (m.group(1), PG), t)
    t = re.sub(r'__ASK\(([^)]+)\)__', lambda m: "node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: '%s', onError: 'continueRegularOutput', parameters: { method: 'POST', url: 'https://crypto.com/nft-api/graphql', sendBody: true, contentType: 'json', specifyBody: 'json', jsonBody: expr('{{ JSON.stringify($json.body) }}'), options: { timeout: 20000, batching: { batch: { batchSize: 1, batchInterval: 400 } }, response: { response: { neverError: true, responseFormat: 'json' } } } } } })" % m.group(1), t)
    t = re.sub(r'__CODE\(([^|]+)\|(__[A-Z]+__)\)__', lambda m: "node({ type: 'n8n-nodes-base.code', version: 2, config: { name: '%s', parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: %s } } })" % (m.group(1), m.group(2)), t)
    for k, f in [('__PAGES__', 'sync-pages.js'), ('__ASSETS__', 'sync-assets.js'), ('__BATCHES__', 'sync-batches.js'),
                 ('__EDITIONS__', 'sync-editions.js'), ('__DONE__', 'sync-done.js')]:
        t = t.replace(k, J(rd(f)))
    print(t)
else:
    print(rd('workflow.tpl.js').replace('__VALIDATE__', J(rd('validate.js'))).replace('__ANSWER__', J(rd('answer.js'))))
