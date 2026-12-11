const TEST_ID = 'TEST_SPREADSHEET_ID';
const TAB = 'Тренировъчен Мезоцикъл 2';
function reply(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return reply({ok:false,error:'POST required'}); }
function doPost(e) {
  try {
    const p = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty('SYNC_TOKEN');
    if (!token || typeof p.token !== 'string' || p.token !== token) return reply({ok:false,error:'Unauthorized'});
    const sheet = SpreadsheetApp.openById(TEST_ID).getSheetByName(TAB);
    if (p.action === 'read') return reply({ok:true,rows:sheet.getRange('A1:J33').getDisplayValues()});
    if (p.action !== 'write' || !Number.isInteger(p.row) || p.row < 4 || p.row > 33 || !Number.isInteger(p.week) || p.week < 1 || p.week > 4 || typeof p.name !== 'string' || typeof p.value !== 'string' || p.value.length > 200 || !/^[0-9.,x×&\s]*$/.test(p.value)) return reply({ok:false,error:'Invalid request'});
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      if (sheet.getRange(p.row,1).getDisplayValue() !== p.name || !Number(sheet.getRange(p.row,3).getValue())) return reply({ok:false,error:'Exercise mismatch'});
      const cell = sheet.getRange(p.row,p.week+6);
      if (cell.getDisplayValue() !== p.expected) return reply({ok:false,error:'Conflict',current:cell.getDisplayValue()});
      if (p.value === '') cell.clearContent(); else cell.setValue(p.value);
      SpreadsheetApp.flush(); return reply({ok:true,value:cell.getDisplayValue()});
    } finally { lock.releaseLock(); }
  } catch(err) { return reply({ok:false,error:'Request failed'}); }
}
