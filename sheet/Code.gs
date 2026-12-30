/**
 * Content Engine: lets n8n read and write this sheet, and nothing else in your Drive.
 * @OnlyCurrentDoc
 */
const TABS = { 'Company': 2, 'Add here': 7, 'Posts': 8 };

// n8n reads the three tabs.
function doGet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const valueRanges = Object.keys(TABS).map(name => {
    const sheet = book.getSheetByName(name);
    const rows = Math.max(1, sheet.getLastRow());
    return { values: sheet.getRange(1, 1, rows, TABS[name]).getDisplayValues() };
  });
  return reply({ valueRanges: valueRanges });
}

// n8n adds rows and changes a status. It cannot touch "Company" or the header rows.
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const jobs = JSON.parse(e.postData.contents).data.map(item => {
      const m = String(item.range).match(/^'?(Add here|Posts)'?!([A-H])(\d+)(?::[A-H]\d+)?$/);
      if (!m || Number(m[3]) < 2) throw new Error('Not allowed: ' + item.range);
      const values = item.values.map(row => row.map(v => typeof v === 'string' && /^[=+]/.test(v) ? "'" + v : v));
      return { sheet: book.getSheetByName(m[1]), row: Number(m[3]), col: m[2].charCodeAt(0) - 64, values: values };
    });
    jobs.forEach(j => {
      const need = j.row + j.values.length - 1 - j.sheet.getMaxRows();
      if (need > 0) j.sheet.insertRowsAfter(j.sheet.getMaxRows(), need);
      j.sheet.getRange(j.row, j.col, j.values.length, j.values[0].length).setValues(j.values);
    });
    SpreadsheetApp.flush();
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function reply(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once in a new sheet. It creates the three tabs. It never changes a tab that already exists.
function setUp() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const make = (name, rows) => {
    if (book.getSheetByName(name)) return null;
    const sheet = book.insertSheet(name);
    sheet.getRange(1, 1, rows.length, rows[0].length).setValues(rows).setWrap(true).setVerticalAlignment('top');
    sheet.getRange(1, 1, 1, rows[0].length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    return sheet;
  };
  const list = (sheet, col, options) => sheet && sheet.getRange(2, col, 500, 1).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(options, true).setAllowInvalid(true).build());

  make('Company', [
    ['Question', 'Answer'],
    ['Company name', ''],
    ['What does it do?', ''],
    ['Who buys it?', ''],
    ['The one idea behind every post', ''],
    ['How did it start?', ''],
    ['Who is the founder?', ''],
    ['How does the founder sound?', ''],
    ['How does the company sound?', ''],
    ['Numbers it can use', ''],
    ['What it should never say', ''],
    ['Where it posts', 'Company: LinkedIn, X and the blog. Founder: LinkedIn and X.'],
    ['News to watch', ''],
    ['Topics it posts about (anything else is skipped)', ''],
    ['Website', ''],
    ['Listen for (what people might ask online, separated by commas)', ''],
    ['Posts to learn from (paste a few you love)', '']
  ]);
  const add = make('Add here', [['No.', 'Type', 'What was said or what happened', 'Who or where', 'Link', 'Date', 'Status']]);
  list(add, 2, ['Sales call', 'Complaint', 'FAQ', 'Customer story', 'Online talk', 'Founder story', 'Brand story', 'Podcast', 'News', 'Borrowed story']);
  list(add, 7, ['New', 'Used', 'Trying again', 'Skipped']);
  const posts = make('Posts', [['From no.', 'Type', 'For', 'Where', 'Format', 'Post', 'Check before posting', 'Status']]);
  list(posts, 3, ['Company', 'Founder']);
  list(posts, 4, ['LinkedIn', 'X', 'Blog']);
  list(posts, 5, ['Text', 'Carousel outline', 'Video script']);
  list(posts, 8, ['Draft', 'Approved', 'Posted', 'Skip', 'Idea bank']);
}
