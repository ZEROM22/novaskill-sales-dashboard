# Task 2: Telegram bot that writes e-mails to Google Sheets

Send any e-mail to the bot and it appears as a new row on the `Задача 2` sheet of the same
spreadsheet that holds `Задание №1`. The spreadsheet is the database.

## How it works

```
Telegram ──webhook POST──▶ Apps Script Web App (doPost) ──▶ sheet "Задача 2"
                                  │
                                  └──sendMessage──▶ Telegram (confirmation)
```

- `Code.gs` is a container-bound Google Apps Script, deployed as a Web App.
- The webhook URL carries a random secret (`?secret=…`); requests without it are ignored.
  Apps Script cannot read request headers, so Telegram's `secret_token` header is not usable.
- Responses are built with `HtmlService`, not `ContentService`. `ContentService` output is served
  through a `302` redirect, which Telegram treats as a failed delivery: it keeps retrying one
  update and holds back every message after it. Errors are logged and still answered with 200.
- Every `update_id` is remembered for 6 hours (CacheService + LockService), so a retried update
  never adds a second row or a second reply.
- Fallback: menu item `Резервный режим: опрос раз в минуту` deletes the webhook and polls
  `getUpdates` from a 1-minute time trigger. Replies then take up to a minute.
- E-mails are extracted from any text or caption, lower-cased and stored once.
  - Accepted: letters of any script (`почта@пример.рф`, `अजय@डाटा.भारत`), digits, `. _ % + -`, and
    `'` or `&` between letters (`o'brien@example.com`). Invisible characters from copied text
    are removed first.
  - Rejected: two dots in a row, a dot at the edge of the local part, an IP address instead of a
    domain, more than 64 characters before `@` or 254 in total.
  - Not supported on purpose: quoted local parts (`"a b"@example.com`) and the other symbols the
    RFC allows (`! # $ * / = ? ^ { | } ~` and the backtick). Mail services rarely accept them,
    and in ordinary text they are usually separators.
  - A malformed address such as `ivan@mail.ru1` or `just"right@mail.ru` is rejected instead of
    being cut down to a different, shorter one. Brackets, `=`, `/`, `:`, `;` and commas are
    separators, so in random text the part after them can still be a valid address.
- At most 50 addresses are saved per message; the reply says how many were skipped and is
  kept under Telegram's 4096-character limit.
- Edited messages are processed too: a corrected address is added as a new row, the row with the
  typo stays.
- The Telegram name is free text, so it is written with a leading apostrophe: Sheets stores
  it as text (the apostrophe is hidden) and `=IMAGE(...)` as a name never runs as a formula.
- The bot token is kept in Script Properties only; nothing secret is in this repo.

## Setup (about 10 minutes)

1. **Create the bot.** In Telegram open [@BotFather](https://t.me/BotFather), send `/newbot`,
   pick any display name and a username that starts with `iloyou` and ends with `bot`
   (for example `iloyou777bot`). Copy the token.
2. **Create the spreadsheet** at [sheets.new](https://sheets.new).
3. **Add the script.** Extensions → Apps Script. Replace the contents of `Code.gs` with
   [`Code.gs`](Code.gs) from this folder. Optionally, in Project Settings enable
   "Show appsscript.json" and paste [`appsscript.json`](appsscript.json). Save.
4. **Deploy.** Deploy → New deployment → type "Web app". Execute as: *Me*. Who has access:
   *Anyone*. Click Deploy, grant the permissions, copy the Web app URL (ends with `/exec`).
5. **Connect.** Reload the spreadsheet. A **Telegram-бот** menu appears.
   - `1. Подготовить листы` creates `Задание №1` (filled with the Task 1 answers) and `Задача 2`.
   - `2. Подключить бота` asks for the token and the `/exec` URL and registers the webhook.
6. **Share.** Share → General access → *Anyone with the link* → Viewer.
7. **Check.** Send `test@example.com` to the bot. A row appears on `Задача 2` and the bot replies.
   `Статус вебхука` in the menu shows the mode, pending updates and the last delivery error.
   `Перезапустить вебхук` re-registers it and drops stuck updates without asking for the token.

After editing `Code.gs`, publish it with Deploy → Manage deployments → Edit → Version: New
version. The URL stays the same, so the webhook normally does not need to be set again. The
exception is a change of `ALLOWED_UPDATES`: Telegram stores that list with the webhook, so click
`Перезапустить вебхук` in the menu after deploying.

## Tests

The bot logic runs locally against in-memory fakes of the Apps Script services:

```
node --test telegram-bot/test/code.test.mjs
```

Covered: e-mail extraction (malformed, international and copied addresses), appending rows, the
per-message cap, retry de-duplication, already-stored addresses, edited messages and their
subscription, formula-like names, `/start` and non-e-mail messages, secret check, sheet setup,
200 answer on errors, polling.
