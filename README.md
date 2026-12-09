# Northwind Desk

A small help-desk and ticketing API with its domain library: tickets,
automatic priority, first-response SLA in business hours, search, pagination,
and seat billing.

> **Demo template.** This repository is the template for the Aestus investor
> demo. **Defects here are planted on purpose.** `checks` stays green with
> them; each one is caught by exactly one `health` scenario. See
> [`demo/README-scenarios.md`](demo/README-scenarios.md).
>
> **`demo/signals/` is a sample pack:** made-up support tickets and feedback
> notes, plus a list of real public competitor pages.

## Run it

Node 22 and npm.

```sh
npm ci
npm run lint     # eslint + typecheck
npm test         # unit tests
npm run build && npm start   # API on http://localhost:3000
```

```sh
curl -X POST localhost:3000/tickets -H 'content-type: application/json' \
  -d '{"subject":"Export is empty","body":"CSV has no rows","customer":{"id":"c_bloom","name":"Bloom Florists","plan":"pro","vip":false}}'
curl 'localhost:3000/tickets?status=open&page=1&pageSize=20'
```

## Layout

| Path | What |
| --- | --- |
| `src/tickets/` | Ticket types, priority, SLA, search, pagination, store. |
| `src/billing/` | Seat pricing, proration, invoices. **Protected path.** |
| `src/api/` | The HTTP API as a plain function (`createApi`). |
| `src/server.ts` | The Node HTTP server. |
| `test/unit/` | Unit tests. Run by `checks`. |
| `test/health/` | Health scenarios. Run only by `health`. |
| `scripts/` | Health runner and the failure reporter. |
| `demo/` | Demo material: scenarios, signals, branch protection. |

## Workflows

**`checks`** runs lint, typecheck and unit tests on every pull request and on
every push to `main`. It takes well under 2 minutes. It is the only workflow
that runs on a pull request, and the only required check
([`demo/branch-protection.json`](demo/branch-protection.json)).

**`health`** runs one production health scenario. It never runs on a pull
request or a push; start it by hand or by the API:

```sh
gh workflow run health -f scenario=sla-weekend
# or: Actions → health → Run workflow → pick a scenario
```

Scenarios: `api-validation`, `billing-proration`, `priority-escalation`,
`sla-weekend`, `tickets-pagination`. Locally: `npm run health -- <scenario>`.

When a scenario fails, `scripts/report-health-failure.mjs` sends one alert to
Aestus: a single `POST` to the `AESTUS_HOOK_URL` secret with
`Authorization: Bearer <AESTUS_HOOK_SECRET>`, and a JSON body with `test`,
`message`, `file`, `line`, `stack`, `commit` (under 8,000 characters). No retry.
If the two secrets are not set, it prints the body and sends nothing.

The secrets are set on each repository made from this template, never in the
code.

## Changes

See [`CHANGELOG.md`](CHANGELOG.md).
