# Changelog

All notable changes to Northwind Desk. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [0.4.0] - 2026-11-30

### Added
- Seat proration for mid-month seat changes (`src/billing/proration.ts`).
- Invoices with tax (`src/billing/invoice.ts`).
- `health` workflow: on-demand production health scenarios that alert Aestus on failure.

## [0.3.0] - 2026-11-12

### Added
- Pagination on `GET /tickets` (`page`, `pageSize`).
- Filter tickets by `status` and `tag`.

## [0.2.0] - 2026-10-28

### Added
- First-response SLA: every ticket gets a `dueAt` in business hours (09:00 to 17:00 UTC, Monday to Friday).
- Automatic priority from plan, VIP flag and urgent wording.

## [0.1.0] - 2026-10-14

### Added
- Ticket API: create, list and read tickets.
- In-memory ticket store.
