// Runs the Code nodes and the If rule of the two website contact workflows on rows in the shape the Actor returns.
//
//   node --test "tests/**/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = (file) => JSON.parse(readFileSync(new URL(`../../n8n/${file}`, import.meta.url), 'utf8'));
const node = (wf, name) => {
  const found = wf.nodes.find((n) => n.name === name);
  assert.ok(found, `workflow has no node named ${name}`);
  return found;
};
const run = (wf, name, rows) => {
  const items = rows.map((json) => ({ json }));
  return new Function('$input', node(wf, name).parameters.jsCode)({ all: () => items, first: () => items[0] });
};

const ROWS = [
  { type: 'business_contact', domain: 'figma.com', email: 'press@figma.com', businessEmails: ['press@figma.com'], phones: [], socialLinks: [{ platform: 'x', url: 'https://x.com/figma' }], verificationStatus: 'mx_valid_smtp_unchecked', smtpChecked: false, mailProvider: 'Google Workspace' },
  { type: 'business_contact', domain: 'acme.example', email: null, businessEmails: [], phones: [{ number: '+1 212 555 0100', source: 'official_tel_link' }], socialLinks: [], verificationStatus: 'business_contact_found', smtpChecked: false, mailProvider: null },
  { type: 'business_contact', domain: 'basecamp.com', email: null, businessEmails: [], phones: [], socialLinks: [], verificationStatus: 'no_business_contact', smtpChecked: false, mailProvider: null },
];

test('website_contacts_crm splits websites into runs of 25 and refuses an empty body', () => {
  const wf = load('website_contacts_crm.json');
  const domains = Array.from({ length: 60 }, (_, i) => `site${i}.example`);
  const runs = run(wf, 'Split Websites into Runs of 25', [{ body: { domains: [...domains, ' site0.example '] } }]);
  assert.deepEqual(runs.map((r) => r.json.domainsToHarvest.length), [25, 25, 10]);
  assert.deepEqual(runs.flatMap((r) => r.json.domainsToHarvest), domains);
  assert.throws(() => run(wf, 'Split Websites into Runs of 25', [{ body: {} }]), /domains/);
});

test('website_contacts_crm sends only companies with a contact to the CRM', () => {
  const wf = load('website_contacts_crm.json');
  const shaped = run(wf, 'Shape Contact Rows', ROWS).map((i) => i.json);
  assert.deepEqual(shaped.map((r) => r.hasContact), [true, true, false]);
  assert.deepEqual(shaped[0].roleEmails, ['press@figma.com']);
  assert.deepEqual(shaped[1].phones, ['+1 212 555 0100']);
  assert.ok(shaped.every((r) => r.mailboxChecked === false));
  assert.equal(node(wf, 'Has a Contact?').parameters.conditions.conditions[0].leftValue, '={{ $json.hasContact }}');
  assert.deepEqual(wf.connections['Has a Contact?'].main.map((out) => out[0].node), ['Send Company Contacts to CRM', 'No Contact Found ($0)']);
});

test('ats_jobs_website_contacts_crm keeps companies with a contact', () => {
  const wf = load('ats_jobs_website_contacts_crm.json');
  const runs = run(wf, 'Extract Hiring Company Domains', [{ status: 'ok', companySlug: 'figma', applyUrl: 'https://boards.greenhouse.io/figma/jobs/1' }, { status: 'error', companySlug: 'x' }]);
  assert.deepEqual(runs.map((r) => r.json.domainsToHarvest), [['figma.com']]);
  assert.deepEqual(run(wf, 'Extract Hiring Company Domains', [{ status: 'error' }]), []);
  assert.deepEqual(run(wf, 'Keep Companies with a Contact', ROWS).map((i) => i.json.domain), ['figma.com', 'acme.example']);
});
