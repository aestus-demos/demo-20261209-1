# Signals: a sample pack

> **SAMPLE.** Everything in this folder is a made-up sample pack for the
> Aestus demo. The customers, people and messages are invented. The
> competitor links are real public pages.

What customers and the market are asking Northwind Desk for:

| File | What it holds |
| --- | --- |
| `support-tickets/` | Support tickets from customers (sample). |
| `feedback-notes.md` | Notes from sales calls, churn interviews and the feedback board (sample). |
| `competitor-pages.md` | Public pricing and changelog pages of other help desks. |

## The top asks

Ranked by how often they come up across the files. The top three are small:
each fits in 1 to 3 tickets on this codebase.

| # | Ask | Seen in | Size |
| --- | --- | --- | --- |
| 1 | **Export tickets as CSV** (`GET /tickets.csv`, same filters as the list). | 3 tickets, 3 notes, 3 competitors | 1 to 2 tickets |
| 2 | **Snooze a ticket until a date** (hidden from the open list, back on its own). | 1 ticket, 2 notes, 2 competitors | 2 to 3 tickets |
| 3 | **Filter tickets by customer** (`GET /tickets?customer=<id>`). | 1 ticket, 2 notes | 1 ticket |
| 4 | Per-customer business hours and time zones for the SLA. | 1 note | larger, later |
| 5 | Slack notifications for P1 tickets. | 1 note, 2 competitors | larger, later |
