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
  const triggers = []
  const errors = []
  const queue = []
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
        setProperty: (k, v) => (props[k] = v),
      }),
    },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] ?? null, put: (k, v) => (cache[k] = v) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    HtmlService: { createHtmlOutput: (t) => ({ text: t }) },
    ScriptApp: {
      getProjectTriggers: () => triggers,
      deleteTrigger: (t) => triggers.splice(triggers.indexOf(t), 1),
      newTrigger: (fn) => ({
        timeBased: () => ({ everyMinutes: () => ({ create: () => triggers.push({ getHandlerFunction: () => fn }) }) }),
      }),
    },
    console: { error: (...a) => errors.push(a.join(' ')) },
    UrlFetchApp: {
      fetch: (url, opts) => {
        const method = url.split('/').pop()
        const body = JSON.parse(opts.payload)
        sent.push({ method, body })
        const result = method === 'getUpdates' ? queue.filter((u) => u.update_id >= (body.offset || 0)) : {}
        return { getContentText: () => JSON.stringify({ ok: true, result }), getResponseCode: () => 200 }
      },
    },
  }
  vm.createContext(ctx)
  vm.runInContext(source, ctx)
  props.BOT_TOKEN = 'test-token'
  props.WEBHOOK_SECRET = 's3cret'
  return { ctx, sheets, sent, props, triggers, errors, queue }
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

test('a failing update still gets a 200 answer so Telegram does not block the queue', () => {
  const env = makeEnv()
  env.ctx.SpreadsheetApp.getActive = () => {
    throw new Error('sheet unavailable')
  }
  assert.equal(post(env, message(1, 'boom@example.com')).text, 'error')
  assert.equal(env.errors.length, 1)
})

test('polling fallback processes queued updates once and advances the offset', () => {
  const env = makeEnv()
  env.queue.push(message(10, 'poll1@example.com'), message(11, 'poll2@example.com'))
  env.ctx.pollUpdates()
  env.ctx.pollUpdates()
  const rows = env.sheets.find((s) => s.name === 'Задача 2').cells
  assert.deepEqual(rows.slice(1).map((r) => r[1]), ['poll1@example.com', 'poll2@example.com'])
  assert.equal(env.props.POLL_OFFSET, '12')
})

test('an address that is only part of a longer token is not saved as a shorter one', () => {
  const { ctx } = makeEnv()
  const longLocal = 'a'.repeat(100) + '@mail.ru'
  for (const text of [longLocal, 'ivan@mail.ru1', 'ivan@mail.ru_x', 'a.b@c@mail.ru', 'ivan@mail.ru@x.com']) {
    assert.deepEqual([...ctx.extractEmails(text)], [], text)
  }
  assert.deepEqual([...ctx.extractEmails('(ivan@mail.ru), <petr@mail.ru>; mailto:olga@mail.ru.')], [
    'ivan@mail.ru',
    'petr@mail.ru',
    'olga@mail.ru',
  ])
  assert.deepEqual([...ctx.extractEmails('a'.repeat(64) + '@mail.ru')], ['a'.repeat(64) + '@mail.ru'])
})

test('a Telegram name that looks like a formula is stored as text', () => {
  const env = makeEnv()
  const update = message(1, 'formula@example.com')
  update.message.from.first_name = '=IMAGE("https://example.com/x.png")'
  post(env, update)
  const row = env.sheets.find((s) => s.name === 'Задача 2').cells[1]
  assert.equal(row[4], `'=IMAGE("https://example.com/x.png")`)
})

test('at most 50 addresses are saved per message and the reply says so', () => {
  const env = makeEnv()
  const text = Array.from({ length: 300 }, (_, i) => `user${i}@example.com`).join(' ')
  post(env, message(1, text))
  assert.equal(env.sheets.find((s) => s.name === 'Задача 2').cells.length, 51)
  const reply = env.sent.at(-1).body.text
  assert.match(reply, /остальные 250 пропущены/)
  assert.ok(reply.length <= 4096)
})

test('an edited message is processed like a new one', () => {
  const env = makeEnv()
  post(env, { update_id: 5, edited_message: message(5, 'fixed@example.com').message })
  assert.equal(env.sheets.find((s) => s.name === 'Задача 2').cells[1][1], 'fixed@example.com')
})

test('the skip notice survives when long addresses overflow the reply', () => {
  const env = makeEnv()
  const text = Array.from({ length: 60 }, (_, i) => `${'a'.repeat(60)}${i}@${'b'.repeat(60)}.com`).join(' ')
  post(env, message(1, text))
  const reply = env.sent.at(-1).body.text
  assert.match(reply, /остальные 10 пропущены/)
  assert.ok(reply.length <= 4096)
})

test('the bot subscribes to edited messages in both modes', () => {
  const env = makeEnv()
  env.props.WEBAPP_URL = 'https://script.google.com/macros/s/x/exec'
  env.ctx.setWebhook_()
  env.ctx.pollUpdates()
  for (const method of ['setWebhook', 'getUpdates']) {
    const call = env.sent.find((c) => c.method === method)
    assert.deepEqual([...call.body.allowed_updates], ['message', 'edited_message'], method)
  }
})

test('an apostrophe or ampersand inside the local part is kept', () => {
  const { ctx } = makeEnv()
  const cases = {
    "o'brien@example.com": ["o'brien@example.com"],
    'o’brien@example.com': ["o'brien@example.com"],
    'sales&support@example.com': ['sales&support@example.com'],
    // Quotes around an address are punctuation, not part of it.
    "'ivan@mail.ru', \"petr@mail.ru\", «olga@mail.ru», “anna@mail.ru”": [
      'ivan@mail.ru',
      'petr@mail.ru',
      'olga@mail.ru',
      'anna@mail.ru',
    ],
    'https://example.com/?a=1&email=ivan@mail.ru&b=2': ['ivan@mail.ru'],
  }
  for (const [text, expected] of Object.entries(cases)) assert.deepEqual([...ctx.extractEmails(text)], expected, text)
})

test('malformed addresses are rejected as a whole, never trimmed to a valid tail', () => {
  const { ctx } = makeEnv()
  const cases = [
    'just”not”right@example.com',
    'this\\ is\\"really\\"not\\\\allowed@example.com',
    'em\\u200bail@example.com',
    'sales&&support@example.com',
    "admin'--@example.com",
    'email..email@example.com',
    'Abc..123@example.com',
    '.email@example.com',
    'email.@example.com',
    'email@example..com',
    'a'.repeat(65) + '@example.com',
    'a'.repeat(64) + '@' + ('b'.repeat(63) + '.').repeat(3) + 'com',
  ]
  for (const text of cases) assert.deepEqual([...ctx.extractEmails(text)], [], text)
})

test('invisible characters and combining marks do not split an address', () => {
  const { ctx } = makeEnv()
  assert.deepEqual([...ctx.extractEmails('em\u200bail@exam\u00adple.com')], ['email@example.com'])
  assert.deepEqual([...ctx.extractEmails('✉\ufe0fivan@mail.ru')], ['ivan@mail.ru'])
  assert.deepEqual([...ctx.extractEmails('अजय@डाटा.भारत')], ['अजय@डाटा.भारत'])
  // "ö" typed as one character and as "o" + combining mark is the same address.
  assert.deepEqual([...ctx.extractEmails('d\u00f6rte@example.com do\u0308rte@example.com')], ['d\u00f6rte@example.com'])
})
