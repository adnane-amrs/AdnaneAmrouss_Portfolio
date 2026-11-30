/**
 * Portfolio contact form → this Google Sheet (private).
 *
 * Paste this file into Extensions → Apps Script of your sheet. Setup steps: docs/contact-sheet/README.md
 *
 * - Only accepts requests that carry the secret stored in Script properties (key: SECRET).
 * - Only writes: there is no doGet and nothing ever returns the sheet's data.
 * - Cells are written as plain text, so a message can't run a formula in your sheet.
 * - Emails you each new message; "Reply" goes straight to the sender.
 */

const SHEET_NAME = "Messages";
const HEADERS = ["Date", "Name", "Email", "Message", "Language", "Project", "Replied"];

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || data.secret !== secret) return json_({ ok: false, error: "unauthorized" });

    const row = {
      name: clean_(data.name, 100),
      email: clean_(data.email, 200),
      message: clean_(data.message, 5000),
      locale: data.locale === "fr" ? "FR" : "EN",
      project: clean_(data.project, 120),
    };
    if (!row.name || !row.message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(row.email)) {
      return json_({ ok: false, error: "invalid" });
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = sheet_();
      sheet.appendRow([new Date(), safe_(row.name), safe_(row.email), safe_(row.message), row.locale, safe_(row.project), false]);
      sheet.getRange(sheet.getLastRow(), HEADERS.length).insertCheckboxes();
    } finally {
      lock.releaseLock();
    }

    // The row is saved: a failed email (e.g. daily quota reached) must not report the message as lost
    try {
      notify_(row);
    } catch (mailError) {}
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: "server" });
  }
}

/** The "Messages" tab, created with a header row the first time. */
function sheet_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(4, 420);
  }
  return sheet;
}

/** Email to the sheet owner (you). Remove the call in doPost if you only want the sheet. */
function notify_(row) {
  const me = Session.getEffectiveUser().getEmail();
  const url = SpreadsheetApp.getActiveSpreadsheet().getUrl();
  const body = [
    "New message from your portfolio",
    "",
    "Name: " + row.name,
    "Email: " + row.email,
    row.project ? "Project: " + row.project : "",
    "Language: " + row.locale,
    "",
    row.message,
    "",
    "All messages: " + url,
  ].filter((line, i, all) => line !== "" || all[i - 1] !== "").join("\n");
  MailApp.sendEmail({ to: me, replyTo: row.email, subject: "Portfolio message from " + row.name, body: body });
}

function clean_(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Text starting with = + - @ would be read as a formula: prefix it with ' so it stays plain text. */
function safe_(value) {
  return /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
