// Runs the Code, If and Switch logic of n8n/tiktok_shop_ai_ugc_product_feed_pipeline.json against fixture SKUs.
// The Code nodes are executed from the workflow JSON itself, and routing follows the workflow's own rules and connections.
// OpenAI replies are fixtures in the shape the OpenAI node v1 returns (image analyze: { content }, message + JSON output: choices[0]).
//
//   node --test "tests/**/*.test.mjs"
//
// Reference-angle cases come from community feedback: https://community.n8n.io/t/333933/6
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const wf = JSON.parse(readFileSync(new URL('../../n8n/tiktok_shop_ai_ugc_product_feed_pipeline.json', import.meta.url), 'utf8'));
const node = (name) => {
  const found = wf.nodes.find((n) => n.name === name);
  assert.ok(found, `workflow has no node named ${name}`);
  return found;
};
const nextNode = (name, output = 0) => wf.connections[name].main[output][0].node;

const items = (list) => ({ first: () => list[0], last: () => list[list.length - 1], all: () => list });
// Same rules as n8n's $('Node'): first()/all() read the last run, all(branch, run) reads one run and throws past the end.
const nodeRuns = (runs) => {
  const pick = (run) => {
    const index = run === undefined ? runs.length - 1 : run;
    if (index >= runs.length) throw new Error(`Run ${index} not found`);
    return runs[index];
  };
  return { first: () => pick()[0], last: () => pick().at(-1), all: (branch, run) => pick(run) };
};
const runCode = (name, input, refs = {}) => {
  const $ = (ref) => {
    if (!(ref in refs)) throw new Error(`Code node ${name} read ${ref}, which this test did not provide`);
    return refs[ref].runs ? nodeRuns(refs[ref].runs) : nodeRuns([refs[ref]]);
  };
  return new Function('$input', '$', node(name).parameters.jsCode)(items(input), $);
};
const evalExpression = (expression, json) => new Function('$json', `return (${expression.replace(/^=\{\{/, '').replace(/\}\}$/, '')});`)(json);
const ifOutput = (name, json) => {
  const { conditions } = node(name).parameters.conditions;
  const pass = conditions.every((c) => {
    assert.equal(c.operator.operation, 'true', 'test only models boolean-true If conditions');
    return evalExpression(c.leftValue, json) === true;
  });
  return pass ? 0 : 1;
};
const switchOutput = (name, json) => {
  const { values } = node(name).parameters.rules;
  const hit = values.findIndex((rule) => rule.conditions.conditions.every((c) => {
    assert.equal(c.operator.operation, 'equals', 'test only models string-equals Switch rules');
    return evalExpression(c.leftValue, json) === c.rightValue;
  }));
  return hit >= 0 ? hit : values.length;
};
const sheetOf = (name) => node(name).parameters.sheetName.value;

const FRONT = 'https://p16-oec-va.ibyteimg.com/tos-maliva-i-o3syd03w52-us/tote-front~tplv-o3syd03w52-origin-jpeg.jpeg';
const shot = (view) => FRONT.replace('tote-front', `tote-${view}`);

const bag = (gallery = [FRONT]) => ({
  product_id: '1731590000000000001',
  title: 'Structured Faux Leather Tote Bag with Silver Buckle',
  category_id: '824584',
  category_name: 'Luggage & Bags',
  visual_vertical: 'bags_luggage',
  suggested_everyday_scene: 'Bright apartment entryway bench, clean city sidewalk daylight, or neutral bedroom mirror for scale check',
  rank_position: 3,
  sale_price_usd: 24.99,
  original_price_usd: 39.99,
  discount_pct: 37.5,
  sold_count: 12500,
  estimated_gmv_usd: 312375,
  gmv_discount_rank_score: 370945.31,
  sales_velocity_tier: 'hot',
  rating: 4.7,
  review_count: 2300,
  seller_id: '7495000000000000001',
  shop_name: 'Example Bags Co',
  canonical_url: 'https://shop.tiktok.com/us/pdp/1731590000000000001',
  primary_image_url: FRONT,
  gallery_images: gallery,
  base_visual_score: 82
});

const storefront = {
  status: 'ok',
  seller_id: '7495000000000000001',
  shop_name: 'Example Bags Co',
  shop_url: 'https://www.tiktok.com/shop/store/example-bags-co/7495000000000000001',
  shop_rating: 4.8,
  shop_sold_count: 250000,
  shop_followers: 18000,
  shop_on_sell_product_count: 60,
  store_catalog_stats: { avg_sale_price_usd: 27.5, avg_product_rating: 4.6 }
};

const visionReply = (referenceViews) => ({
  content: JSON.stringify({
    verifiedMustKeepDetails: ['two rolled top handles', 'polished silver front buckle', 'black pebbled faux leather'],
    verifiedColorway: 'black pebbled faux leather with polished silver hardware',
    hasPromoOverlayClutter: false,
    visualCleanlinessScore: 88,
    firstFrameAnchor: 'front buckle centered between both handles',
    ...(referenceViews === undefined ? {} : { referenceViews })
  })
});

const briefReply = (overrides) => ({
  index: 0,
  message: {
    role: 'assistant',
    content: {
      productionTier: 'ready',
      visualFitScore: 86,
      productVisualNotes: 'Structured black pebbled tote, two rolled handles, silver front buckle.',
      faceCardPrompt: 'Friendly US lifestyle creator in soft window daylight.',
      backgroundPrompt: 'Bright apartment entryway with an oak bench.',
      compositeShotPrompt: 'Stage the unmodified tote on the oak bench beside the creator.',
      cameraMove: 'slow handheld push-in',
      subjectAction: 'stationary tote on an oak entryway bench',
      mustKeep: 'two rolled top handles, polished silver front buckle',
      firstFrameCheck: 'front buckle centered between both handles',
      lastFrameCheck: 'buckle and handle count unchanged',
      revealedAngles: ['front'],
      onScreenTextHook: 'The everyday tote that holds its shape',
      aigcDisclosureNote: 'Toggle TikTok AI-generated content label.',
      ...overrides
    }
  },
  finish_reason: 'stop'
});

// Join -> Loop -> Vision -> Lock -> If -> Brief -> Parse -> Switch -> Sheets, one SKU at a time.
function runSku({ product, referenceViews, brief }) {
  const batch = { products: [product], studioModelPersona: 'Friendly US creator', creativeDirection: 'Authorized fashion only' };
  const [loopItem] = runCode('Join Visual Assets with Storefront Health', [{ json: storefront }], {
    'Compliance Filter, Image Check & GMV Ranker': [{ json: batch }]
  });
  const visionNode = node('Inspect Product Photo Fidelity (Vision)');
  assert.equal(nextNode('Loop Shortlisted Products One by One', 1), visionNode.name);
  const imageUrls = evalExpression(visionNode.parameters.imageUrls, loopItem.json).split(',').map((u) => u.trim());

  const [locked] = runCode('Lock Verified Must-Keep Details', [{ json: visionReply(referenceViews) }], {
    'Loop Shortlisted Products One by One': [loopItem]
  });
  const gate = 'If Product Photo Passes Vision QA';
  if (ifOutput(gate, locked.json) !== 0) {
    const [row] = runCode(nextNode(gate, 1), [locked]);
    const target = nextNode(nextNode(gate, 1));
    return { imageUrls, locked: locked.json, row: row.json, target, sheet: sheetOf(target) };
  }
  assert.equal(nextNode(gate, 0), 'OpenAI 3-Asset AI UGC Studio Brief');
  const [row] = runCode(nextNode('OpenAI 3-Asset AI UGC Studio Brief'), [{ json: briefReply(brief) }], {
    'Lock Verified Must-Keep Details': [locked]
  });
  const target = nextNode('Route by Production Tier', switchOutput('Route by Production Tier', row.json));
  return { imageUrls, locked: locked.json, row: row.json, target, sheet: sheetOf(target) };
}

test('front-only bag with an orbit cameraMove goes to Manual_Review', () => {
  const out = runSku({
    product: bag(),
    referenceViews: [['front']],
    brief: { cameraMove: 'slow 360-degree orbit around the tote', revealedAngles: ['front'] }
  });
  assert.deepEqual(out.locked.reference_angles_covered, ['front']);
  assert.equal(out.row.production_tier, 'review');
  assert.match(out.row.review_reason, /UNREFERENCED_ANGLE_IN_MOTION:back\/side/);
  assert.equal(out.sheet, 'Manual_Review');
});

test('front-only bag with a slow push-in stays in Production_Queue', () => {
  const out = runSku({ product: bag(), referenceViews: [['front']], brief: {} });
  assert.equal(out.row.production_tier, 'ready');
  assert.equal(out.row.review_reason, 'OK');
  assert.equal(out.sheet, 'Production_Queue');
});

test('negated orbit wording does not trip the gate', () => {
  const out = runSku({
    product: bag(),
    referenceViews: [['front']],
    brief: { cameraMove: 'slow push-in, no orbit or rotation', subjectAction: "stationary tote, don't open the bag" }
  });
  assert.equal(out.row.production_tier, 'ready');
  assert.equal(out.sheet, 'Production_Queue');
});

test('orbit is allowed once back, side and interior reference photos exist', () => {
  const gallery = [FRONT, shot('back'), shot('side'), shot('inside')];
  const out = runSku({
    product: bag(gallery),
    referenceViews: [['front'], ['back'], ['side'], ['interior', 'top']],
    brief: { cameraMove: 'slow orbit around the tote', revealedAngles: ['front', 'side', 'back'] }
  });
  assert.deepEqual(out.imageUrls, gallery);
  assert.deepEqual(out.locked.reference_angles_covered, ['front', 'back', 'side', 'top', 'interior']);
  assert.equal(out.row.production_tier, 'ready');
  assert.equal(out.sheet, 'Production_Queue');
});

test('opening a front-only bag to show the lining goes to Manual_Review', () => {
  const out = runSku({
    product: bag(),
    referenceViews: [['front']],
    brief: { subjectAction: 'hand unzips the top to show the lining' }
  });
  assert.equal(out.row.production_tier, 'review');
  assert.match(out.row.review_reason, /UNREFERENCED_ANGLE_IN_MOTION:interior/);
  assert.equal(out.sheet, 'Manual_Review');
});

test('an angle the brief itself declares is checked even when the wording has no orbit cue', () => {
  const out = runSku({
    product: bag(),
    referenceViews: [['front']],
    brief: { cameraMove: 'camera glides to the far end of the bench', revealedAngles: ['front', 'back'] }
  });
  assert.equal(out.row.production_tier, 'review');
  assert.match(out.row.review_reason, /UNREFERENCED_ANGLE_IN_MOTION:back/);
  assert.equal(out.sheet, 'Manual_Review');
});

test('a Vision reply without referenceViews counts as front only', () => {
  const out = runSku({ product: bag(), referenceViews: undefined, brief: { cameraMove: 'slow orbit around the tote' } });
  assert.deepEqual(out.locked.reference_angles_covered, ['front']);
  assert.equal(out.row.production_tier, 'review');
  assert.equal(out.sheet, 'Manual_Review');
});

test('the Vision node gets the primary photo first and skips gallery URLs that contain a comma', () => {
  const gallery = [FRONT, `${shot('back')}?x=1,2`, shot('side'), shot('inside'), shot('detail')];
  const out = runSku({ product: bag(gallery), referenceViews: [['front'], ['side'], ['interior']], brief: {} });
  assert.deepEqual(out.imageUrls, [FRONT, shot('side'), shot('inside'), shot('detail')]);
  assert.equal(out.locked.reference_photo_count, 4);
});

test('the batch summary counts every product in the loop, not only the last one', () => {
  const held = runSku({ product: bag(), referenceViews: [['front']], brief: { cameraMove: 'slow orbit around the tote' } }).row;
  const ready = runSku({ product: bag(), referenceViews: [['front']], brief: {} }).row;
  const [summary] = runCode('Compile Run & Compliance Summary', [], {
    'Compliance Filter, Image Check & GMV Ranker': [{ json: { qualifiedCount: 2, sellerCount: 1 } }],
    'Parse 3-Asset Brief & Format Queue Row': { runs: [[{ json: held }], [{ json: ready }]] }
  });
  assert.equal(summary.json.ready_count, 1);
  assert.equal(summary.json.review_count, 1);
  assert.equal(summary.json.angle_held_count, 1);
});

test('the brief prompt receives the covered angles', () => {
  const [, user] = node('OpenAI 3-Asset AI UGC Studio Brief').parameters.messages.values;
  assert.match(user.content, /referenceAnglesCovered: \$json\.reference_angles_covered/);
});
