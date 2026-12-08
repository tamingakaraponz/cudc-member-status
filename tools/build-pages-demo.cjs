// Builds docs/index.html: a static GitHub Pages demo of Index.html.
// The real Code.gs runs in the browser against an EMPTY fake sheet, so only the
// fictional demo members (6999999xxx / 0999999xxx) can be found. No Google Sheets access.
// Run from the repo root: node tools/build-pages-demo.cjs
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'Index.html'), 'utf8');
const code = fs.readFileSync(path.join(root, 'Code.gs'), 'utf8');
if (code.includes('</script')) throw new Error('Code.gs cannot be inlined safely');

const backend = `<script>
// Demo-only backend: Code.gs runs in its own scope with a fake, empty spreadsheet.
(function () {
  const headers = ['Criteria', 'คำนำหน้า', 'ชื่อ - สกุล', 'ชื่อเล่น', 'รหัสนิสิต', 'เบอร์โทร', 'Workshop', 'Dancer', 'Staff'];
  const attendance = { getSheetId: () => 0, getName: () => 'Attendance', getLastColumn: () => headers.length,
    getLastRow: () => 1, getRange: () => ({ getDisplayValues: () => [headers.slice()] }) };
  const SpreadsheetApp = { openById: () => ({
    getSheets: () => [attendance],
    getSheetByName: name => name === 'ชีต4' ? { getRange: () => ({ getDisplayValue: () => 'Demo data' }) } : null
  }) };
  const api = (function (SpreadsheetApp) {
${code}
    return { searchMembers, getMember, getLastUpdated };
  })(SpreadsheetApp);
  window.google = { script: { run: {
    withSuccessHandler(success) {
      return { withFailureHandler(failure) {
        const call = (method, args) => setTimeout(() => {
          try { success(JSON.parse(JSON.stringify(api[method](...args)))); } catch (error) { failure(error); }
        }, 250);
        return { searchMembers: (...a) => call('searchMembers', a), getMember: (...a) => call('getMember', a), getLastUpdated: (...a) => call('getLastUpdated', a) };
      } };
    }
  } } };
})();
</script>`;

const notice = '<p style="margin:0;padding:8px 16px;background:#241338;color:#D9C7FF;text-align:center;font-size:13px" role="note">Demo · Fictional data only · Not connected to the club\'s Google Sheet</p>';
const examples = '<div class="examples"><span>Try:</span>' +
  [['6999999901', 'Qualified'], ['6999999902', 'Unqualified'], ['6999999903', 'Choreo'], ['6999999904', 'Not recorded'], ['0999999905', 'Duplicate phone']]
    .map(([q, label]) => `<button class="example" type="button" data-query="${q}">${label}</button>`).join('') + '</div>';

// A function replacer keeps "$" in the inserted code from being read as a pattern.
const replaceOnce = (text, find, value) => {
  const matches = text.match(new RegExp(find.source, 'g')) || [];
  if (matches.length !== 1) throw new Error('Expected exactly one match for ' + find);
  return text.replace(find, () => value);
};
let page = replaceOnce(html, /<body data-view="search">/, '<body data-view="search">\n' + notice);
page = replaceOnce(page, /<\/form>/, '</form>' + examples);
page = replaceOnce(page, /<title>CUDC • Member Status<\/title>/, '<title>CUDC • Member Status (Demo)</title>\n  <meta name="robots" content="noindex">');
// The app's own script starts with "const $ = id"; the demo backend goes right before it.
page = replaceOnce(page, /<script>(?=\r?\nconst \$ = id)/, backend + '\n  <script>');

fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
fs.writeFileSync(path.join(root, 'docs', 'index.html'), page);
fs.writeFileSync(path.join(root, 'docs', '.nojekyll'), '');
console.log('Wrote docs/index.html (' + Math.round(page.length / 1024) + ' KB)');
