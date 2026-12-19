import { workflow, node, trigger, expr } from '@n8n/workflow-sdk';

const every = trigger({ type: 'n8n-nodes-base.scheduleTrigger', version: 1.2, config: { name: 'Every 3 Hours', parameters: {
  rule: { interval: [{ field: 'hours', hoursInterval: 3, triggerAtMinute: 17 }] } } } });

const planAssets = __PLAN(Plan Assets)__;
const pages = __CODE(Asset Pages|__PAGES__)__;
const askPages = __ASK(Read Assets)__;
const assetRows = __CODE(Asset Rows|__ASSETS__)__;
const saveAssets = __SQL(Save Assets)__;
const planEditions = __PLAN(Plan Editions)__;
const batches = __CODE(Edition Batches|__BATCHES__)__;
const askEditions = __ASK(Read Copies)__;
const editionRows = __CODE(Edition Rows|__EDITIONS__)__;
const saveEditions = __SQL(Save Copies)__;
const done = __CODE(Done Steps|__DONE__)__;
const finish = __SQL(Finish Sync)__;

export default workflow('aquaterra-nft-sync', '[79 OPS] AquaTerra NFT Sync')
  .add(every).to(planAssets).to(pages).to(askPages).to(assetRows).to(saveAssets).to(planEditions).to(batches)
  .to(askEditions).to(editionRows).to(saveEditions).to(done).to(finish);
