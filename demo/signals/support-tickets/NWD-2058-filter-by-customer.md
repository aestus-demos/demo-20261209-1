# NWD-2058 · Show me all tickets from one customer

> **SAMPLE.** A made-up support ticket for the Aestus demo.

- **From:** Priya Raman, Head of Support, Bloom Florists (Pro, 6 seats)
- **Received:** 2026-12-03
- **Priority:** P3

Before a renewal call I want to see every ticket from that customer. Search by
text does not work because customers write from many addresses. A filter on the
customer would do it: `GET /tickets?customer=c_acme`.
