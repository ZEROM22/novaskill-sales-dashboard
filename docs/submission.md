# Submission checklist

The reviewers read Russian, so the answers below are in Russian. The `Задание №1` sheet is
filled automatically by the bot script (menu "Telegram-бот" → "1. Подготовить листы") from
`TASK1_ROWS` in [`telegram-bot/Code.gs`](../telegram-bot/Code.gs); keep both in sync.

## Sheet "Задание №1"

| Item | Answer |
|---|---|
| 1. Published page | https://zerom22.github.io/novaskill-sales-dashboard/ |
| 2. Source code | https://github.com/ZEROM22/novaskill-sales-dashboard |
| 3. Conclusion | see below |
| 4. Time spent | 40 минут |
| 4. AI tools | see below |
| Task 2 bot | https://t.me/iloyou777_bot (`@iloyou777_bot`) |

**Conclusion (3 sentences):**

> Да, переходить на собственный отдел стоит, но поэтапно. Проблема подрядчика в скорости, а не в
> штате: при 9,2 менеджера в смене (нужно 6,9) медиана первого касания 8 ч 40 мин и только 6 %
> ответов за 15 минут, хотя 64 % контактов приходят с 18:30 до 22:30, а горячие заявки оплачивают
> в 6 раз чаще тёплых. Нужны 10 менеджеров (6 смен в неделю; 12 при 5/2) со сменами 14:30–23:00
> и целью ответа на горячие заявки за 15 минут, месяц пилота параллельно с подрядчиком, а пики
> запусков (16–27 человек в смене) оставить подрядчику или временным операторам.

**AI tools:**

> Claude Code (модель Claude Opus 5.5): разбор задания, расчёт штата, дизайн, код React/TypeScript,
> тесты, Apps Script для бота, документация. Скиллы для агента: frontend-design
> (anthropics/skills) и сокращённая версия Anti-AI-UI (Vanszs) плюс собственные проектные скиллы.
> Конструкторы сайтов не использовались.

## Sheet "Задача 2"

Created by the script; columns: received at, e-mail, Telegram ID, username, name.

## Questionnaire

Share the spreadsheet as "Anyone with the link: Viewer", then put the spreadsheet link and the
bot link into the questionnaire form from the assignment.

## Not done / next steps

- Real hourly distribution of contacts (only the 64 % evening share is given), so the 24-hour
  facade lights the evening block fully, spreads the other 36 windows evenly and says so.
- Linking response time to conversion would need data the brief does not contain.
