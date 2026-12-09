# Changelog

All notable changes to Northwind Desk. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added
- Ticket list page at `GET /` with status and tag filters and an Export CSV button. The button downloads `GET /tickets/export.csv` for the active filters, shows a loading state, and shows an error message on failure.
- `GET /tickets/export.csv`: the ticket list as UTF-8 CSV, with the same `q`, `status` and `tag` filters as `GET /tickets`. Free text that starts with a spreadsheet formula character is prefixed with `'`.
- `createApi(store, { canView })`: tickets the caller cannot see are left out of the list and the export.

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
