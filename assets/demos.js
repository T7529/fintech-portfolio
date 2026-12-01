const demo = (input, label, result, tone, findings) => ({input, label, result, tone, findings});
const row = (title, text) => ({title, text});

function risk(index) {
  const [delay, blockers, defects, response, configuration, uat] = [
    [12, 5, 2, 8, 65, 60], [1, 1, 0, 2, 95, 92],
  ][index];
  const score = Math.min(
    Math.min(delay * 2, 30) + Math.min(blockers * 4, 24) + Math.min(defects * 12, 24)
    + Math.min(Math.max(response - 3, 0) * 2, 12) + Math.max(0, 80 - configuration) * 0.2
    + Math.max(0, 80 - uat) * 0.2, 100,
  );
  const actions = [
    [defects > 0, 'Escalate critical defects and assign a resolution owner'],
    [delay > 5, 'Rebaseline delayed milestones with the customer'],
    [blockers >= 4, 'Review blockers at a daily standup'],
    [response >= 7, 'Escalate overdue customer dependencies'],
    [uat < 75, 'Run targeted UAT defect triage'],
  ].filter(([applies]) => applies).map(([, action]) => action);
  const band = score >= 65 ? 'High' : score >= 35 ? 'Medium' : 'Low';
  return demo(
    [row('Milestone delay', delay + ' days'), row('Open blockers', blockers), row('Critical defects', defects),
      row('Customer response', response + ' days'), row('Configuration complete', configuration + '%'), row('UAT passed', uat + '%')],
    band + ' delivery risk', Math.round(score) + ' / 100', score >= 35 ? 'review' : 'pass',
    (actions.length ? actions : ['Maintain the weekly delivery cadence']).map(action => row(action)),
  );
}

function readiness(index) {
  const mappings = [
    {source: 'vendor_id', target: 'entityId', sample: 'V-105', active: true},
    {source: 'subsidiary', target: 'subsidiary', sample: 'US-01', active: true, entity: index ? 'US parent' : ''},
    {source: 'gl_account', target: index ? 'account' : '', sample: '6010', active: true},
    {source: 'tax_code', target: 'taxCode', sample: index ? 'US-STD' : '', active: Boolean(index)},
  ];
  const findings = mappings.map(({source, target, sample, active, entity}) => {
    const issues = [];
    if (!target) issues.push('Required target mapping missing');
    if (!sample) issues.push('Required sample value empty');
    if (!active) issues.push('Mapping inactive');
    if (source === 'subsidiary' && !entity) issues.push('Entity context missing');
    return row(source, issues.join(' · ') || 'Pass');
  });
  const passed = findings.filter(result => result.text === 'Pass').length;
  return demo(mappings.map(mapping => row(mapping.source, mapping.target || 'Target missing')),
    'Mapping rows passed', (passed / mappings.length * 100) + '%',
    passed === mappings.length ? 'pass' : 'review', findings);
}

function activation(index) {
  const [milestones, invited, enabled, trained, payments, inactive, elapsed] = [
    [80, 70, 18, 65, 0, 8, 44], [100, 80, 60, 90, 1, 2, 40],
  ][index];
  const supplierPct = Math.min(100, 100 * enabled / Math.max(1, invited));
  const score = Math.round(0.35 * milestones + 0.2 * supplierPct + 0.2 * trained
    + 0.15 * Math.min(payments, 1) * 100 + 0.1 * (100 - Math.min(inactive, 30) / 30 * 100));
  const band = score >= 75 ? 'Healthy' : score >= 50 ? 'Watch' : 'At risk';
  const nextAction = [
    [inactive >= 14, 'Schedule re-engagement and identify the stalled owner'],
    [payments === 0 && elapsed > 30, 'Coordinate a first-payment activation workshop'],
    [trained < 60, 'Target role-specific enablement and training'],
    [supplierPct < 45, 'Follow up on supplier invitations'],
  ].find(([applies]) => applies)?.[1] ?? 'Track the next activation milestone';
  return demo([row('Onboarding milestones', milestones + '%'), row('Suppliers activated', enabled + ' of ' + invited),
    row('Users trained', trained + '%'), row('First payment', payments ? 'Complete' : 'Pending'),
    row('Days since last activity', inactive), row('Days since kickoff', elapsed)],
  band + ' · activation health', score + ' / 100', score >= 75 ? 'pass' : 'review', [row('Next action', nextAction)]);
}

function onboarding(index) {
  const [erp, entities, countries, volume, scope] = [
    ['NetSuite', 3, 'US, GB, DE', '8,000', 'AP automation, global payments, supplier onboarding, ERP integration'],
    ['QuickBooks Online', 1, 'US', '700', 'AP automation, supplier onboarding, ERP integration'],
  ][index];
  return demo([row('ERP', erp), row('Legal entities', entities), row('Payment countries', countries),
    row('Invoices per month', volume), row('Scope', scope)], 'Phases in the draft plan', '5', 'neutral', [
    row('Discover · week 1', 'Finance confirms ' + entities + ' legal entities, payment countries, approval flows, and ownership.'),
    row('Configure · weeks 2–3', 'IT and the implementation lead validate ' + erp + ' connectivity, mapping, permissions, and payment setup.'),
    row('Validate · weeks 4–5', 'Run UAT for invoice, supplier, payment, and integration workflows.'),
    row('Launch · week 6', 'Get customer approval, reconcile cutover balances, and coordinate first payment.'),
    row('Hypercare · weeks 7–8', 'Track issues and adoption. Agree on exit criteria with support.'),
  ]);
}

function uat(index) {
  const [id, requirement, outcomes] = [
    ['AP-04', 'Invoices above $5,000 require Finance Director approval', [
      'A $5,001 invoice reaches the Finance Director and posts after approval.',
      'An unauthorized user cannot approve the invoice or bypass routing.',
      'An invoice below the threshold follows its existing approval path.',
    ]],
    ['AP-07', 'Duplicate invoices from the same supplier are flagged', [
      'A unique invoice is accepted for processing.',
      'A repeated supplier and invoice number is flagged for review.',
      'A different supplier can submit an invoice with the same number.',
    ]],
  ][index];
  return demo([row('Requirement ID', id), row('Business rule', requirement)], 'Test cases generated', '3', 'neutral', [
    row(id + '-H · Happy path', outcomes[0]), row(id + '-E · Exception path', outcomes[1]), row(id + '-R · Regression', outcomes[2]),
  ]);
}

function launch(index) {
  const defects = index ? 0 : 1;
  const checks = [
    ['Configuration at least 90%', 96 >= 90, 20],
    ['UAT pass rate at least 90%', 94 >= 90, 25],
    ['No critical defects', defects === 0, 25],
    ['Users trained at least 80%', 87 >= 80, 15],
    ['At most one open blocker', 1 <= 1, 15],
  ];
  const score = checks.reduce((sum, [, passed, weight]) => sum + (passed ? weight : 0), 0);
  const go = score >= 85 && !defects;
  return demo([row('Configuration complete', '96%'), row('UAT passed', '94%'), row('Users trained', '87%'),
    row('Critical defects', defects), row('Open blockers', 1)],
  go ? 'Go · business owner review required' : 'No-go · remediation required', score + ' / 100',
  go ? 'pass' : 'review', checks.map(([criterion, passed, weight]) => row(criterion, (passed ? 'Pass' : 'Fail') + ' · ' + weight + ' points')));
}

function meeting(index) {
  const notes = [
    ['Decision: subsidiaries will be mapped by external ID.', 'Finance will send the updated chart of accounts by Friday.', 'Risk: the sandbox role lacks bill-creation permission.'],
    ['Agreed to keep the pilot to one entity.', 'Action: Support will confirm the escalation roster.', 'Open question: who owns the first-payment reconciliation?'],
  ][index];
  const rules = [
    ['Decisions', /\b(decision|agreed|prioritize)\b/i],
    ['Actions and commitments', /\b(will|action:|need to|by november|by friday)\b/i],
    ['Risks and open questions', /\b(risk|undecided|open question|dependency)\b/i],
  ];
  const findings = rules.map(([title, signal]) => row(title, notes.filter(line => signal.test(line)).join(' ') || 'No clear match'));
  return demo(notes.map(line => row(line)), 'Recap categories', '3', 'neutral', findings);
}

function vendor(index) {
  const supplierRows = [
    ['Northwind Parts', 'ap@northwind.example', 'TAX-01', '4812', 'US', 'ACH', 'US'],
    ['Maple Fixture Co.', index ? 'payables@maple.example' : 'ap@northwind.example', index ? 'TAX-02' : '',
      index ? '2250' : '', index ? 'CA' : '', index ? 'Wire' : 'ACH', 'CA'],
  ];
  const findings = supplierRows.map(([name, email, tax, lastFour, bankCountry, method, country]) => {
    const flags = [];
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) flags.push('Missing or invalid email');
    else if (supplierRows.filter(supplier => supplier[1] === email).length > 1) flags.push('Duplicate email');
    if (!tax) flags.push('Missing tax ID');
    if (!/^\d{4}$/.test(lastFour)) flags.push('Invalid demo account last four');
    if (!bankCountry) flags.push('Missing bank country');
    if (method === 'ACH' && country !== 'US') flags.push('Verify ACH availability');
    return row(name, flags.join(' · ') || 'Pass');
  });
  const count = findings.filter(finding => finding.text !== 'Pass').length;
  return demo(supplierRows.map(([name, email, , , , method, country]) => row(name, email + ' · ' + country + ' · ' + method)),
    'Suppliers requiring review', count, count ? 'review' : 'pass', findings);
}

function knowledge(index) {
  const query = ['What should we validate for NetSuite mapping?', 'What should we track for hypercare ownership?'][index];
  const excerpts = [
    row('NetSuite mapping', 'Validate vendor external IDs, subsidiaries, GL accounts, departments, tax codes, posting periods and required integration permissions. Unmapped required fields must be resolved before UAT.'),
    row('UAT', 'Cover happy paths and exceptions for invoice intake, approvals, duplicate checks, PO matching, vendor onboarding, payment validation, sync failures and roles/permissions.'),
    row('Hypercare', 'Track ticket severity, issue owners, SLA, repeat defects and ownership transfer. Agree on exit criteria with support and customer stakeholders.'),
  ];
  const terms = query.toLowerCase().match(/[a-z]{3,}/g).filter(word => !['what', 'how', 'the', 'and', 'for', 'with', 'are', 'can', 'does'].includes(word));
  const rank = excerpt => terms.filter(term => (excerpt.title + ' ' + excerpt.text).toLowerCase().includes(term)).length;
  const match = excerpts.sort((a, b) => rank(b) - rank(a))[0];
  return demo([row('Playbook query', query)], 'Top source excerpt', match.title, 'neutral', [match]);
}

function handoff(index) {
  const [subject, description, severity] = [
    ['Bill sync failed after cutover', 'The integration rejected a batch of approved bills.', 'Critical'],
    ['First payment pending', 'The payment is pending after bank review.', 'High'],
  ][index];
  const signal = (subject + ' ' + description).toLowerCase();
  const routes = [
    ['ERP / Integration', 'Integration Support', ['sync', 'integration', 'gl mapping', 'authentication']],
    ['Payments', 'Payments Operations', ['payment', 'currency', 'bank', 'fx']],
  ];
  const [category, team] = routes.find(([, , keywords]) => keywords.some(word => signal.includes(word)))
    ?? ['Other', 'Customer Support'];
  const recommendation = severity === 'Critical' ? 'Escalate now' : 'Review within 1 business day';
  return demo([row('Subject', subject), row('Description', description), row('Severity', severity)],
    'Suggested routing team', team, 'review', [row('Category', category), row('Triage priority', recommendation)]);
}

export const demos = {
  'implementation-risk-predictor': risk,
  'erp-integration-readiness-analyzer': readiness,
  'customer-activation-health-dashboard': activation,
  'customer-onboarding-copilot': onboarding,
  'uat-test-case-generator': uat,
  'go-live-readiness-scorecard': launch,
  'implementation-meeting-assistant': meeting,
  'vendor-onboarding-validator': vendor,
  'implementation-knowledge-assistant': knowledge,
  'hypercare-support-handoff-assistant': handoff,
};
