---
name: telegram-sheets-bot
description: Project skill for Task 2 of this repo, a Telegram bot that saves any e-mail a user sends into the "Задача 2" sheet of the submission Google Spreadsheet. Load before changing telegram-bot/ or its setup docs.
---

# Telegram bot -> Google Sheets

## Requirements

- Bot username must start with `iloyou` (e.g. `@iloyou777bot`; Telegram requires the
  `bot` suffix).
- Any e-mail sent to the bot is appended to the sheet `Задача 2` of the same spreadsheet
  that holds the `Задание №1` sheet. The sheet acts as the database.
- No paid hosting, no servers to keep alive.

## Architecture

- Google Apps Script bound to the spreadsheet (`telegram-bot/Code.gs`), deployed as a
  Web App (execute as owner, access: anyone).
- Telegram webhook points to the Web App `/exec` URL; `doPost(e)` handles updates.
- The bot token lives only in Script Properties (`BOT_TOKEN`), never in the repo.
- A custom spreadsheet menu sets everything up: creates the sheets, stores the token,
  registers the webhook and shows its status.

## Known pitfalls

- Never return `ContentService` output from `doPost`: it is served via a 302 redirect, Telegram
  counts that as a failed delivery, retries the same update and holds back all later ones
  (symptom: the bot answers `/start` once and then goes silent). Return `HtmlService` output,
  which is served with 200, and answer 200 even when handling throws.
- Still deduplicate by `update_id` (CacheService + LockService) so a retry never writes a
  second row or a second reply.
- Keep the polling fallback (`enablePolling`, 1-minute trigger on `pollUpdates`) working; it
  needs the `script.scriptapp` scope.
- `ScriptApp.getService().getUrl()` can return a `/dev` URL from the editor; the webhook
  must use the deployed `/exec` URL, so the setup asks for or validates it.
- Every new code version requires "Manage deployments -> Edit -> New version"; the
  URL stays the same.
- Write emails as plain text and prefix nothing; guard against formula injection by
  rejecting values that start with `=`, `+`, `-` or `@` (the e-mail regex already does).

## Behaviour

- `/start`, `/help`: short instruction in Russian.
- A message containing one or more e-mails: each valid address is appended as a row
  `[received at, e-mail, Telegram user id, username, full name, source message id]`,
  then the bot confirms which addresses were saved.
- Anything else: the bot explains that it expects an e-mail.

## Verification

1. Menu "Telegram-бот -> Статус вебхука" shows the `/exec` URL, 0 pending updates and no
   recent delivery error.
2. Send `test@example.com` to the bot: a new row appears within seconds and the bot replies.
3. Send the same message twice quickly: two rows only if the user sent it twice, never
   duplicates from Telegram retries.
