// Runs Code.gs in a sandbox with in-memory fakes of the Apps Script services.
// Usage: node --test telegram-bot/test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import vm from 'node:vm'

const source = readFileSync(new URL('../Code.gs', import.meta.url), 'utf8')

function fakeSheet(name) {
  const cells = []
  const sheet = {
    name,
    getName: () => sheet.name,
    setName: (n) => { sheet.name = n; return sheet },
    getLastRow: () => cells.length,
    getRange: (row, col, rows = 1, cols = 1) => ({
      setValues(values) {
        values.forEach((v, i) => {
          cells[row - 1 + i] = cells[row - 1 + i] || []
          v.forEach((x, j) => (cells[row - 1 + i][col - 1 + j] = x))
        })
        return this
      },
      getValues: () =>
        Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (cells[row - 1 + i] || [])[col - 1 + j])),
      setFontWeight() { return this },
      setBackground() { return this },
      setFontColor() { return this },
      setNumberFormat() { return this },
      setWrap() { return this },
      setVerticalAlignment() { return this },
    }),
    setFrozenRows() {},
    setColumnWidth() {},
    clear() { cells.length = 0 },
    cells,
  }
  return sheet
}

function makeEnv() {
  const sheets = [fakeSheet('Лист1')]
  const props = {}
  const cache = {}
  const sent = []
  const ss = {
    getSheetByName: (n) => sheets.find((s) => s.name === n) || null,
    insertSheet: (n) => { const s = fakeSheet(n); sheets.push(s); return s },
    getSheets: () => sheets,
    setActiveSheet() {},
    toast() {},
  }
  const ctx = {
    SpreadsheetApp: { getActive: () => ss },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => props[k] ?? null,
        setProperties: (o) => Object.assign(props, o),
      }),
    },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => (cache[k] = v) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { createTextOutput: (t) => ({ text: t }) },
    UrlFetchApp: {
      fetch: (url, opts) => {
        sent.push({ method: url.split('/').pop(), body: JSON.parse(opts.payload) })
        return { getContentText: () => '{"ok":true,"result":{}}', getResponseCode: () => 200 }
      },
    },
  }
  vm.createContext(ctx)
  vm.runInContext(source, ctx)
  props.BOT_TOKEN = 'test-token'
  props.WEBHOOK_SECRET = 's3cret'
  return { ctx, sheets, sent, props }
}

const post = (env, update, secret = 's3cret') =>
  env.ctx.doPost({ parameter: { secret }, postData: { contents: JSON.stringify(update) } })

const message = (id, text) => ({
  update_id: id,
  message: { message_id: id, chat: { id: 42 }, from: { id: 42, username: 'tester', first_name: 'Test' }, text },
})

test('extractEmails finds, lowercases and dedupes addresses', () => {
  const { ctx } = makeEnv()
  assert.deepEqual(
    [...ctx.extractEmails('Write to Foo.Bar@Example.com, foo.bar@example.com and second+tag@mail.ru.')],
    ['foo.bar@example.com', 'second+tag@mail.ru'],
  )
  assert.deepEqual([...ctx.extractEmails('почта@пример.рф')], ['почта@пример.рф'])
  assert.deepEqual([...ctx.extractEmails('no email here, just @handle and a@b')], [])
})

test('an e-mail message is appended to "Задача 2" and confirmed', () => {
  const env = makeEnv()
  assert.equal(post(env, message(1, 'test@example.com')).text, 'ok')
  const sheet = env.sheets.find((s) => s.name === 'Задача 2')
  assert.equal(sheet.cells.length, 2)
  assert.equal(sheet.cells[1][1], 'test@example.com')
  assert.equal(sheet.cells[1][3], '@tester')
  assert.match(env.sent.at(-1).body.text, /Сохранено/)
})

test('Telegram retries of the same update do not create duplicates', () => {
  const env = makeEnv()
  post(env, message(7, 'retry@example.com'))
  assert.equal(post(env, message(7, 'retry@example.com')).text, 'duplicate')
  assert.equal(env.sheets.find((s) => s.name === 'Задача 2').cells.length, 2)
  assert.equal(env.sent.length, 1)
})

test('an address that is already stored is reported, not duplicated', () => {
  const env = makeEnv()
  post(env, message(1, 'same@example.com'))
  post(env, message(2, 'SAME@example.com'))
  assert.equal(env.sheets.find((s) => s.name === 'Задача 2').cells.length, 2)
  assert.match(env.sent.at(-1).body.text, /Уже есть/)
})

test('/start and non-email messages get guidance', () => {
  const env = makeEnv()
  post(env, message(1, '/start'))
  assert.match(env.sent.at(-1).body.text, /Отправьте сюда email/)
  post(env, message(2, 'hello'))
  assert.match(env.sent.at(-1).body.text, /Не нашёл email/)
})

test('requests without the webhook secret are rejected', () => {
  const env = makeEnv()
  assert.equal(post(env, message(1, 'x@example.com'), 'wrong').text, 'forbidden')
  assert.equal(env.sent.length, 0)
})

test('setupSheets reuses the empty default sheet as "Задание №1"', () => {
  const env = makeEnv()
  env.ctx.setupSheets()
  assert.deepEqual(env.sheets.map((s) => s.name), ['Задание №1', 'Задача 2'])
  assert.equal(env.sheets[0].cells[1][0], '1. Опубликованная страница')
})
