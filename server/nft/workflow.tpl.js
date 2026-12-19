import { workflow, node, trigger, ifElse, expr } from '@n8n/workflow-sdk';

const hook = trigger({ type: 'n8n-nodes-base.webhook', version: 2.1, config: { name: 'NFT Request', parameters: {
  httpMethod: 'POST', path: 'aquaterra-nft', authentication: 'none', responseMode: 'responseNode',
  options: { allowedOrigins: 'https://aquaterra.aibyteconsult.com,http://localhost:8080,http://localhost:4173' } } } });

const validate = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Validate NFT', parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: __VALIDATE__ } } });

const pg = { postgres: { id: 'MM4lAhvovYd5Gu5D', name: 'NICS Trading' } };
const run = node({ type: 'n8n-nodes-base.postgres', version: 2.6, config: { name: 'Run NFT', credentials: pg, parameters: {
  operation: 'executeQuery', query: 'SELECT aquaterra_cdc($1::jsonb) AS r;', options: { queryReplacement: expr('{{ [$json.req] }}') } } } });

const needsCdc = ifElse({ version: 2.2, config: { name: 'Needs Crypto.com', parameters: { conditions: {
  options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' },
  conditions: [{ leftValue: expr('{{ $json.r.check ? true : false }}'), operator: { type: 'boolean', operation: 'true', singleValue: true } }],
  combinator: 'and' } } } });

const ask = node({ type: 'n8n-nodes-base.httpRequest', version: 4.2, config: { name: 'Ask Crypto.com', onError: 'continueRegularOutput', parameters: {
  method: 'POST', url: 'https://crypto.com/nft-api/graphql', sendBody: true, contentType: 'json', specifyBody: 'json',
  jsonBody: expr('{{ JSON.stringify($json.r.check.body) }}'),
  options: { timeout: 15000, response: { response: { neverError: true, responseFormat: 'json' } } } } } });

const answer = node({ type: 'n8n-nodes-base.code', version: 2, config: { name: 'Read Answer', parameters: { mode: 'runOnceForAllItems', language: 'javaScript', jsCode: __ANSWER__ } } });

const internal = node({ type: 'n8n-nodes-base.postgres', version: 2.6, config: { name: 'NFT Result', credentials: pg, parameters: {
  operation: 'executeQuery', query: 'SELECT aquaterra_cdc_internal($1::jsonb) AS r;', options: { queryReplacement: expr('{{ [$json.req] }}') } } } });

const respondCdc = node({ type: 'n8n-nodes-base.respondToWebhook', version: 1.5, config: { name: 'Respond Checked', parameters: {
  respondWith: 'json', responseBody: expr('{{ $json.r }}'), options: { responseCode: expr('{{ $json.r.status || 200 }}') } } } });
const respond = node({ type: 'n8n-nodes-base.respondToWebhook', version: 1.5, config: { name: 'Respond NFT', parameters: {
  respondWith: 'json', responseBody: expr('{{ $json.r }}'), options: { responseCode: expr('{{ $json.r.status || 200 }}') } } } });

export default workflow('aquaterra-nft', '[79 PUBLIC] AquaTerra NFT Homes')
  .add(hook).to(validate).to(run)
  .to(needsCdc.onTrue(ask.to(answer.to(internal.to(respondCdc)))).onFalse(respond));
