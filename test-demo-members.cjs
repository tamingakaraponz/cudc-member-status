// Checks the demo members in Code.gs. Run: node test-demo-members.cjs
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const code = fs.readFileSync(path.resolve(__dirname, 'Code.gs'), 'utf8');
let sheetCalls = 0;
// Any sheet access during a demo lookup counts as a failure.
const ctx = vm.createContext({ SpreadsheetApp: { openById: () => { sheetCalls++; throw new Error('sheet touched'); } } });
vm.runInContext(code, ctx);
const run = (fn, ...args) => JSON.parse(JSON.stringify(ctx[fn](...args)));
const ok = (name, fn) => { fn(); console.log('PASS', name); };

ok('qualified by student ID', () => {
  const r = run('searchMembers', '6999999901');
  assert.equal(r.ok, true); assert.equal(r.result.kind, 'single');
  assert.equal(r.result.member.status, 'Qualified'); assert.equal(r.result.member.dancer, 2);
  assert.equal(r.result.member.activities.length, 3);
});
ok('unqualified by phone', () => {
  const r = run('searchMembers', '0999999902');
  assert.equal(r.result.member.status, 'Unqualified');
});
ok('phone with +66 format', () => {
  const r = run('searchMembers', '+66 99 999 9902');
  assert.equal(r.result.member.name, 'Demo Unqualified');
});
ok('choreo member', () => {
  const m = run('searchMembers', '6999999903').result.member;
  assert.equal(m.isChoreo, true); assert.equal(m.choreo, 2); assert.equal(m.activities[0].role, 'Choreo');
});
ok('not recorded member', () => {
  const m = run('searchMembers', '6999999904').result.member;
  assert.equal(m.status, 'Not recorded'); assert.equal(m.dancer, null); assert.equal(m.hasUnrecognizedRole, true);
});
ok('shared phone lists two members', () => {
  const r = run('searchMembers', '0999999905');
  assert.equal(r.result.kind, 'matches'); assert.equal(r.result.matches.length, 2);
});
ok('selecting a duplicate returns that member', () => {
  const pick = run('searchMembers', '0999999905').result.matches[1];
  const m = run('getMember', '0999999905', pick).result.member;
  assert.equal(m.nickname, 'Beta'); assert.equal(m.status, 'Unqualified');
});
ok('selection with wrong name falls through to the real sheet', () => {
  const r = run('getMember', '0999999905', { row: 9005, name: 'Someone Else', nickname: 'Alpha' });
  assert.equal(r.ok, false);
});
ok('no internal fields leak', () => {
  const m = run('searchMembers', '6999999901').result.member;
  for (const key of ['studentId', 'phone', 'row']) assert.equal(key in m, false);
});
ok('demo lookups never touched the sheet', () => {
  assert.equal(sheetCalls, 1); // only the wrong-selection case above
});
ok('DEMO_ENABLED=false hides demo members', () => {
  const off = vm.createContext({ SpreadsheetApp: { openById: () => { throw new Error('no sheet'); } } });
  vm.runInContext(code.replace('const DEMO_ENABLED = true;', 'const DEMO_ENABLED = false;'), off);
  const r = JSON.parse(JSON.stringify(off.searchMembers('6999999901')));
  assert.equal(r.ok, false); // falls through to the (stubbed, failing) sheet
});
console.log('All demo member checks passed.');
