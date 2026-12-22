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
- Formula injection: `setValues` treats a string starting with `=` as a formula. E-mails
  cannot start with it (the regex requires a letter or digit); the free-text Telegram name is
  written with a leading `'` so Sheets keeps it as text.
- The e-mail regex has look-behind/look-ahead guards; without them it returns a shorter
  substring of an invalid token (`ivan@mail.ru1` -> `ivan@mail.ru`). The same happens when a
  character of a real address is missing from the class: `o'brien@x.com` became `brien@x.com`,
  a zero-width space turned `em|ail@x.com` into `ail@x.com`. Rule: save an address whole or not
  at all, and add a test for every new character.
- Cap addresses per message (50) and the reply length (< 4096), or a 300-address message
  writes 300 rows and the reply silently fails.
- Handle `edited_message` as well as `message`, and list both in `allowed_updates`: Telegram
  silently drops types that are not listed, so a handler test alone does not prove delivery.
  The list is stored with the webhook, so re-register the webhook after changing it.

## Behaviour

- `/start`, `/help`: short instruction in Russian.
- A message containing one or more e-mails: each valid address is appended as a row
  `[received at, e-mail, Telegram user id, username, full name]` (up to 50 per message),
  then the bot confirms which addresses were saved.
- Anything else: the bot explains that it expects an e-mail.

## Verification

1. Menu "Telegram-бот -> Статус вебхука" shows the `/exec` URL, 0 pending updates and no
   recent delivery error.
2. Send `test@example.com` to the bot: a new row appears within seconds and the bot replies.
3. Send the same message twice quickly: two rows only if the user sent it twice, never
   duplicates from Telegram retries.
4. Set your Telegram first name to `=1+1`, send an address: the "Имя" cell shows `=1+1`,
   not `2`. Restore the name afterwards.
5. Send `test1@example.com`, then edit that message to `test2@example.com`: the second address
   appears as a new row.
6. Send `o'brien@example.com`: the row holds the full address, not `brien@example.com`.
