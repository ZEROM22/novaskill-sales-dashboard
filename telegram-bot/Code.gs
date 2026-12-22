/**
 * Telegram bot that stores e-mails in the "Задача 2" sheet of this spreadsheet.
 *
 * Setup (details in telegram-bot/README.md):
 *   1. Paste this file into Extensions -> Apps Script of the spreadsheet.
 *   2. Deploy -> New deployment -> Web app (execute as: me, access: anyone). Copy the /exec URL.
 *   3. Reload the spreadsheet, menu "Telegram-бот" -> "Подключить бота", paste the token and URL.
 */

var SHEET_TASK1 = 'Задание №1';
var SHEET_TASK2 = 'Задача 2';
var HEADERS_TASK2 = ['Получено', 'Email', 'Telegram ID', 'Username', 'Имя'];

// Answers for the "Задание №1" sheet, written by the "Подготовить листы" menu item.
var TASK1_ROWS = [
  ['Пункт', 'Ответ'],
  ['1. Опубликованная страница', 'https://zerom22.github.io/novaskill-sales-dashboard/'],
  ['2. Исходный код', 'https://github.com/ZEROM22/novaskill-sales-dashboard'],
  ['3. Вывод', 'Да, переходить на собственный отдел стоит, но поэтапно. Проблема подрядчика в скорости, а не в штате: при 9,2 менеджера в смене (нужно 6,9) медиана первого касания 8 ч 40 мин и только 6 % ответов за 15 минут, хотя 64 % контактов приходят с 18:30 до 22:30, а горячие заявки оплачивают в 6 раз чаще тёплых. Нужны 10 менеджеров (6 смен в неделю; 12 при 5/2) со сменами 14:30–23:00 и целью ответа на горячие заявки за 15 минут, месяц пилота параллельно с подрядчиком, а пики запусков (16–27 человек в смене) оставить подрядчику или временным операторам.'],
  ['4. Время работы', '40 минут'],
  ['4. AI-инструменты', 'Claude Code (модель Claude Opus 5.5): разбор задания, расчёт штата, дизайн, код React/TypeScript, тесты, Apps Script для бота, документация. Скиллы для агента: frontend-design (anthropics/skills) и сокращённая версия Anti-AI-UI (Vanszs) плюс собственные проектные скиллы. Конструкторы сайтов не использовались.'],
  ['Задача 2: Telegram-бот', 'https://t.me/iloyou777_bot (@iloyou777_bot)'],
];

var PROP_TOKEN = 'BOT_TOKEN';
var PROP_SECRET = 'WEBHOOK_SECRET';
var PROP_URL = 'WEBAPP_URL';
var PROP_OFFSET = 'POLL_OFFSET';

// An address is saved whole or not at all. The look-behind rejects a match that starts in the middle
// of a longer token (`just"right@mail.ru`, `a..b@mail.ru`), the look-ahead one that ends there
// (`ivan@mail.ru1`), so a malformed address is never stored as a shorter, different one.
// Inside the local part "'" and "&" are allowed only between letters or digits: o'brien, sales&support.
// \p{Mn}\p{Mc} are combining marks; Hindi and some other scripts cannot be written without them.
var EMAIL_RE =
  /(?<![\p{L}\p{N}\p{Mn}\p{Mc}._%+\-@\\]|[\p{L}\p{N}\p{Mn}\p{Mc}\\]["”'&]+)[\p{L}\p{N}](?:[\p{L}\p{N}\p{Mn}\p{Mc}_%+-]|\.(?![.@])|(?<=[\p{L}\p{N}\p{Mn}\p{Mc}])['&](?=[\p{L}\p{N}]))*@(?:[\p{L}\p{N}](?:[\p{L}\p{N}\p{Mn}\p{Mc}-]{0,61}[\p{L}\p{N}\p{Mn}\p{Mc}])?\.)+\p{L}[\p{L}\p{Mn}\p{Mc}]{1,23}(?![\p{L}\p{N}\p{Mn}\p{Mc}_%+\-@]|\.[\p{L}\p{N}])/gu;

// Zero-width spaces, soft hyphens, direction marks and emoji selectors that come along with copied text.
var INVISIBLE_RE = /[\u00AD\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFE0E\uFE0F\uFEFF]/g;

// Limits from RFC 5321.
var MAX_LOCAL_LENGTH = 64;
var MAX_EMAIL_LENGTH = 254;

// Telegram sends only the update types listed here.
var ALLOWED_UPDATES = ['message', 'edited_message'];

// One message can hold ~300 addresses; a cap keeps the sheet and the reply within limits.
var MAX_EMAILS_PER_MESSAGE = 50;
// Telegram rejects messages longer than 4096 characters.
var MAX_REPLY_LENGTH = 4000;

var TEXT_HELP =
  'Привет! Отправьте сюда email, и он сохранится в Google Таблицу на лист «Задача 2».\n' +
  'Можно прислать несколько адресов в одном сообщении.';

// ---------- Spreadsheet menu ----------

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Telegram-бот')
    .addItem('1. Подготовить листы', 'setupSheets')
    .addItem('2. Подключить бота', 'connectBot')
    .addSeparator()
    .addItem('Статус вебхука', 'showWebhookStatus')
    .addItem('Перезапустить вебхук (сбросить очередь)', 'restartWebhook')
    .addItem('Резервный режим: опрос раз в минуту', 'enablePolling')
    .addItem('Отключить бота', 'disconnectBot')
    .addToUi();
}

function setupSheets() {
  var ss = SpreadsheetApp.getActive();

  var task1 = ss.getSheetByName(SHEET_TASK1);
  if (!task1) {
    var sheets = ss.getSheets();
    // A fresh spreadsheet has one empty default sheet: reuse it instead of leaving it behind.
    var reuse = sheets.length === 1 && sheets[0].getLastRow() === 0 && sheets[0].getName() !== SHEET_TASK2;
    task1 = reuse ? sheets[0].setName(SHEET_TASK1) : ss.insertSheet(SHEET_TASK1, 0);
  }
  task1.clear();
  task1.getRange(1, 1, TASK1_ROWS.length, 2).setValues(TASK1_ROWS);
  task1.getRange(1, 1, 1, 2).setFontWeight('bold').setBackground('#1d2f4f').setFontColor('#ffffff');
  task1.getRange(2, 1, TASK1_ROWS.length - 1, 1).setFontWeight('bold');
  task1.setColumnWidth(1, 220);
  task1.setColumnWidth(2, 720);
  task1.getRange(1, 1, TASK1_ROWS.length, 2).setWrap(true).setVerticalAlignment('top');
  task1.setFrozenRows(1);

  var task2 = getTask2Sheet_();
  task2.setColumnWidth(1, 160);
  task2.setColumnWidth(2, 280);
  task2.setColumnWidth(3, 120);
  task2.setColumnWidth(4, 160);
  task2.setColumnWidth(5, 200);

  ss.setActiveSheet(task1);
  toast_('Листы «' + SHEET_TASK1 + '» и «' + SHEET_TASK2 + '» готовы.');
}

function connectBot() {
  var ui = SpreadsheetApp.getUi();
  var props = PropertiesService.getScriptProperties();

  var tokenAnswer = ui.prompt('Подключение бота', 'Токен бота от @BotFather:', ui.ButtonSet.OK_CANCEL);
  if (tokenAnswer.getSelectedButton() !== ui.Button.OK) return;
  var token = tokenAnswer.getResponseText().trim();

  var me = telegram_('getMe', {}, token);
  if (!me.ok) {
    ui.alert('Токен не подошёл: ' + me.description);
    return;
  }

  var guessed = ScriptApp.getService().getUrl() || '';
  var urlAnswer = ui.prompt(
    'Подключение бота',
    'URL веб-приложения (Развернуть -> Управление развертываниями, оканчивается на /exec).' +
      (/\/exec$/.test(guessed) ? '\nОставьте пустым, чтобы использовать ' + guessed : ''),
    ui.ButtonSet.OK_CANCEL
  );
  if (urlAnswer.getSelectedButton() !== ui.Button.OK) return;
  var url = urlAnswer.getResponseText().trim() || guessed;
  if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) {
    ui.alert('Нужен URL вида https://script.google.com/macros/s/.../exec. Сначала разверните веб-приложение.');
    return;
  }

  var secret = Utilities.getUuid().replace(/-/g, '');
  var values = {};
  values[PROP_TOKEN] = token;
  values[PROP_SECRET] = secret;
  values[PROP_URL] = url;
  props.setProperties(values);

  var res = setWebhook_();
  if (!res.ok) {
    ui.alert('Telegram не принял вебхук: ' + res.description);
    return;
  }

  getTask2Sheet_();
  ui.alert('Бот @' + me.result.username + ' подключён. Отправьте ему email и проверьте лист «' + SHEET_TASK2 + '».');
}

function setWebhook_() {
  var props = PropertiesService.getScriptProperties();
  var url = props.getProperty(PROP_URL);
  var secret = props.getProperty(PROP_SECRET);
  if (!url || !secret) return { ok: false, description: 'бот ещё не подключён' };
  removePollingTriggers_();
  return telegram_('setWebhook', {
    url: url + '?secret=' + secret,
    allowed_updates: ALLOWED_UPDATES,
    drop_pending_updates: true,
    max_connections: 1,
  });
}

function restartWebhook() {
  var res = setWebhook_();
  SpreadsheetApp.getUi().alert(
    res.ok ? 'Вебхук перезапущен, зависшие сообщения сброшены. Отправьте боту email ещё раз.' : 'Ошибка: ' + res.description
  );
}

function showWebhookStatus() {
  var info = telegram_('getWebhookInfo', {});
  if (!info.ok) {
    SpreadsheetApp.getUi().alert('Не удалось получить статус: ' + info.description);
    return;
  }
  var r = info.result;
  var polling = ScriptApp.getProjectTriggers().some(function (t) {
    return t.getHandlerFunction() === 'pollUpdates';
  });
  var lines = [
    'Режим: ' + (r.url ? 'вебхук' : polling ? 'опрос раз в минуту' : 'не подключён'),
    'URL: ' + (r.url ? r.url.replace(/\?secret=.*/, '?secret=…') : '—'),
    'Ожидают доставки: ' + r.pending_update_count,
    'Последняя ошибка: ' + (r.last_error_message || 'нет'),
  ];
  if (r.last_error_message) {
    lines.push('', 'Если ошибка свежая и сообщения не доходят, включите «Резервный режим: опрос раз в минуту».');
  }
  SpreadsheetApp.getUi().alert(lines.join('\n'));
}

function disconnectBot() {
  removePollingTriggers_();
  var res = telegram_('deleteWebhook', { drop_pending_updates: true });
  SpreadsheetApp.getUi().alert(res.ok ? 'Бот отключён.' : 'Ошибка: ' + res.description);
}

// ---------- Web app endpoints ----------

// Replies go through HtmlService on purpose: ContentService answers with a 302 redirect, which
// Telegram treats as a failed delivery, so it keeps retrying one update and holds back the rest.
function respond_(text) {
  return HtmlService.createHtmlOutput(text);
}

function doGet() {
  return respond_('ok');
}

function doPost(e) {
  var secret = PropertiesService.getScriptProperties().getProperty(PROP_SECRET);
  if (!secret || !e || !e.parameter || e.parameter.secret !== secret) return respond_('forbidden');

  var update;
  try {
    update = JSON.parse(e.postData.contents);
  } catch (err) {
    return respond_('bad request');
  }
  // Always answer 200: an error here must not make Telegram retry and block the queue.
  try {
    return respond_(processUpdate_(update));
  } catch (err) {
    console.error('Update ' + update.update_id + ' failed: ' + (err && err.stack ? err.stack : err));
    return respond_('error');
  }
}

/** Handles one update exactly once, whether it came from the webhook or from polling. */
function processUpdate_(update) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var cache = CacheService.getScriptCache();
    var key = 'upd_' + update.update_id;
    if (cache.get(key)) return 'duplicate';
    cache.put(key, '1', 21600);
    handleUpdate_(update);
    return 'ok';
  } finally {
    lock.releaseLock();
  }
}

// ---------- Fallback: polling once a minute ----------

function enablePolling() {
  telegram_('deleteWebhook', { drop_pending_updates: false });
  removePollingTriggers_();
  ScriptApp.newTrigger('pollUpdates').timeBased().everyMinutes(1).create();
  pollUpdates();
  SpreadsheetApp.getUi().alert('Включён резервный режим: бот проверяет новые сообщения раз в минуту.');
}

function pollUpdates() {
  var props = PropertiesService.getScriptProperties();
  var offset = Number(props.getProperty(PROP_OFFSET) || 0);
  var res = telegram_('getUpdates', { offset: offset, timeout: 0, allowed_updates: ALLOWED_UPDATES });
  if (!res.ok) {
    console.error('getUpdates failed: ' + res.description);
    return;
  }
  res.result.forEach(function (update) {
    try {
      processUpdate_(update);
    } catch (err) {
      console.error('Update ' + update.update_id + ' failed: ' + err);
    }
    props.setProperty(PROP_OFFSET, String(update.update_id + 1));
  });
}

function removePollingTriggers_() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'pollUpdates') ScriptApp.deleteTrigger(t);
  });
}

// ---------- Bot logic ----------

function handleUpdate_(update) {
  // An edited message counts too: people fix a typo in the address they already sent.
  var msg = update.message || update.edited_message;
  if (!msg || !msg.chat) return;
  var text = msg.text || msg.caption || '';

  if (/^\/(start|help)\b/.test(text)) {
    reply_(msg.chat.id, TEXT_HELP);
    return;
  }

  var emails = extractEmails(text);
  if (emails.length === 0) {
    reply_(msg.chat.id, 'Не нашёл email в сообщении. Пришлите адрес вида name@example.com.');
    return;
  }

  var skipped = emails.length - MAX_EMAILS_PER_MESSAGE;
  var result = saveEmails_(emails.slice(0, MAX_EMAILS_PER_MESSAGE), msg.from || {});
  var parts = [];
  // Goes first: reply_ cuts a long text at the end.
  if (skipped > 0) {
    parts.push(
      'За одно сообщение сохраняю не больше ' + MAX_EMAILS_PER_MESSAGE + ' адресов, остальные ' + skipped +
        ' пропущены. Пришлите их отдельным сообщением.',
    );
  }
  if (result.added.length) parts.push('Сохранено в таблицу: ' + result.added.join(', '));
  if (result.existing.length) parts.push('Уже есть в таблице: ' + result.existing.join(', '));
  reply_(msg.chat.id, parts.join('\n'));
}

function extractEmails(text) {
  // Phone keyboards type a curly apostrophe; NFC makes "o" + combining umlaut equal to "ö".
  var clean = String(text || '').normalize('NFC').replace(INVISIBLE_RE, '').replace(/’/g, "'");
  var found = clean.match(EMAIL_RE) || [];
  var seen = {};
  var out = [];
  for (var i = 0; i < found.length; i++) {
    var email = found[i].toLowerCase();
    if (email.length > MAX_EMAIL_LENGTH || email.indexOf('@') > MAX_LOCAL_LENGTH) continue;
    if (!seen[email]) {
      seen[email] = true;
      out.push(email);
    }
  }
  return out;
}

function saveEmails_(emails, from) {
  var sheet = getTask2Sheet_();
  var lastRow = sheet.getLastRow();
  var known = {};
  if (lastRow > 1) {
    var values = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
    for (var i = 0; i < values.length; i++) known[String(values[i][0]).toLowerCase()] = true;
  }

  var added = [];
  var existing = [];
  var now = new Date();
  var name = [from.first_name, from.last_name].filter(Boolean).join(' ');
  var rows = [];
  emails.forEach(function (email) {
    if (known[email]) {
      existing.push(email);
      return;
    }
    known[email] = true;
    added.push(email);
    rows.push([now, email, String(from.id || ''), from.username ? '@' + from.username : '', asText_(name)]);
  });

  if (rows.length) {
    var start = sheet.getLastRow() + 1;
    var range = sheet.getRange(start, 1, rows.length, HEADERS_TASK2.length);
    // E-mail, ID and username are built from safe characters; plain text keeps the ID a string.
    sheet.getRange(start, 2, rows.length, 3).setNumberFormat('@');
    range.setValues(rows);
    sheet.getRange(start, 1, rows.length, 1).setNumberFormat('dd.MM.yyyy HH:mm:ss');
  }
  return { added: added, existing: existing };
}

// ---------- Helpers ----------

// The Telegram name is free text that anyone can set, e.g. "=IMAGE(...)". A leading apostrophe
// makes Sheets store it as text (the apostrophe itself is not shown), so it never runs as a formula.
function asText_(value) {
  return value ? "'" + value : '';
}

function getTask2Sheet_() {
  var ss = SpreadsheetApp.getActive();
  var sheet = ss.getSheetByName(SHEET_TASK2);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_TASK2);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS_TASK2.length).setValues([HEADERS_TASK2]);
    sheet.getRange(1, 1, 1, HEADERS_TASK2.length).setFontWeight('bold').setBackground('#1d2f4f').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function reply_(chatId, text) {
  if (text.length > MAX_REPLY_LENGTH) text = text.slice(0, MAX_REPLY_LENGTH - 1) + '…';
  var res = telegram_('sendMessage', { chat_id: chatId, text: text, disable_web_page_preview: true });
  if (!res.ok) console.error('sendMessage failed: ' + res.description);
}

function telegram_(method, payload, token) {
  token = token || PropertiesService.getScriptProperties().getProperty(PROP_TOKEN);
  if (!token) return { ok: false, description: 'бот не подключён (нет токена)' };
  var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
  try {
    return JSON.parse(res.getContentText());
  } catch (err) {
    return { ok: false, description: 'HTTP ' + res.getResponseCode() };
  }
}

function toast_(text) {
  SpreadsheetApp.getActive().toast(text, 'Telegram-бот', 5);
}
