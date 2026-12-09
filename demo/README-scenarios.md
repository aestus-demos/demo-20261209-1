# Health scenarios and the defects they catch

> The defects below are planted on purpose. `checks` (lint + unit tests) stays
> green with all of them. Each `health` scenario fails on the baseline and
> catches exactly one defect: fix that defect and only that scenario turns
> green.

Run one: `gh workflow run health -f scenario=<name>` (or `npm run health -- <name>` locally).

| Scenario | Defect | Where (file:line) | Expected | Baseline gives |
| --- | --- | --- | --- | --- |
| `api-validation` | `POST /tickets` does not check that `customer` is present, so a ticket with no customer crashes instead of being refused. | `src/api/handler.ts:21` (missing check in `parseNewTicket`; the crash surfaces at `src/tickets/priority.ts:21`) | status `400` | `TypeError: Cannot read properties of undefined (reading 'plan')` |
| `billing-proration` | Proration uses the length of the NEXT month (`getUTCMonth() + 1` passed to a zero-based helper). Wrong whenever two adjacent months differ in length. **Protected path.** | `src/billing/proration.ts:18` | `1900` cents (14 of 28 days, 2 pro seats, 15 Feb 2027) | `2084` |
| `priority-escalation` | Urgent phrases are matched case-sensitively, so "Outage: Cannot log in" from a VIP is not escalated. | `src/tickets/priority.ts:6` | `P1` | `P2` |
| `sla-weekend` | The weekend check only knows Saturday, so the first-response clock runs on Sunday. | `src/tickets/sla.ts:18` | Friday 16:00 + 4h → `2026-12-07T12:00:00.000Z` (Monday) | `2026-12-06T12:00:00.000Z` (Sunday) |
| `tickets-pagination` | `totalPages` rounds down, so the last partial page can never be reached (25 tickets, 10 per page → 2 pages). | `src/tickets/pagination.ts:21` | all 25 ticket ids | 20 ids |

Test files: `test/health/<scenario>.health.test.ts`.

## What a fix looks like

- `api-validation`: refuse a body whose `customer` is not an object with `400 customer is required`.
- `billing-proration`: pass `date.getUTCMonth()` (zero-based) to `daysInMonth`.
- `priority-escalation`: compare in lower case (`text.toLowerCase()`).
- `sla-weekend`: treat day `0` (Sunday) as a weekend day too.
- `tickets-pagination`: use `Math.ceil`.

A good fix also adds a unit test under `test/unit/` so `checks` would catch the
defect next time.

## The alert

When a scenario fails, `scripts/report-health-failure.mjs` sends ONE `POST` to
`AESTUS_HOOK_URL` with `Authorization: Bearer <AESTUS_HOOK_SECRET>`. The JSON
body has these fields, in this order:

```json
{
  "test": "sla-weekend pauses the first-response clock over the whole weekend",
  "message": "AssertionError: expected '2026-12-06T12:00:00.000Z' to be '2026-12-07T12:00:00.000Z' // Object.is equality",
  "file": "test/health/sla-weekend.health.test.ts",
  "line": 7,
  "stack": "AssertionError: ...\n    at test/health/sla-weekend.health.test.ts:7:52",
  "commit": "<GITHUB_SHA>"
}
```

`file` and `line` are the first stack frame inside this repository. The body is
kept under 7,500 bytes (Aestus cuts payloads at 8,000 characters). There is no
retry. With no URL or secret set, the reporter prints the body and sends
nothing.
