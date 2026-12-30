# PaperTrail

Order tracking for document services: operations dashboard, order actions with history, customer status page and a daily top 10.

Stack: Next.js, React, TypeScript, Prisma, SQLite, Tailwind CSS, Zod, Vitest.

## Run it

```bash
npm install
npm run setup   # creates the database, imports orders, runs the tests
npm run dev     # http://localhost:3000
```

Customer page: `/track`. Re-run tests with `npm test`. "Today" is set in `src/lib/config.ts`.
To reset the data, delete `prisma/dev.db` and run setup again.

## Choices where rules or data were unclear

- A hold does not pause the due date, so held orders can be late.
- An order due today is at risk, not late. Delivered orders are neither.
- "Issued" but not delivered can still be late.
- An order received at a weekend starts Day 1 on Monday.
- `neededBy` affects priority, not the due date.
- History timestamps use the configured date with the real clock time (UTC).
- Imported orders have no history, since no change was made in this app.
- `DOCS_CHECKED` is imported as `DOCUMENTS_CHECKED`; emails are trimmed and lowercased.
- PT-1009 is on hold with no reason. It is left empty, not invented.
- PT-1007 and PT-1008 look like duplicates. Both are kept for someone to check.
- The customer page gives the same error for a wrong email or reference.

## Part 2: which 10 orders?

Each open order gets points: late (100, plus 5 per working day, up to 50 extra), due today (80) or within two working days (60), needed-by date passed or within two working days (50) or five (20), waiting in its stage (2 per day, up to 20), issued (+20, only delivery left), on hold (-30). The top ten are shown with reasons.

Missed promises and urgent customers come first. The weights are judgement, not measured.

**Bad pick:** a late order already submitted to an outside authority ranks high although staff can only wait, taking a slot from work they could move forward.

**I would ask:** which stages can your team actually speed up, and is a missed due date worse than a missed needed-by date?

## The new tool

[FILL: which was new to you, Prisma and/or TypeScript]
[FILL: how you learned it]
[FILL: one thing that confused you]

## How I used AI

I used Claude to plan the work and to write the code, tests and this README draft.

What I checked: [FILL: only what you did yourself]

What it got wrong: its merge instructions duplicated three commits in my Git history, which I then removed. It also wrote a test expecting the wrong order to rank first.

## Unfinished and next

- No login: anyone with the address can open the operations pages.
- No rate limit on the customer lookup.
- Hold and resume resets the time in stage, which lowers an order's priority.
- Tests cover the business rules, not the API routes or pages.
- Not hosted.

Time spent: [FILL]
