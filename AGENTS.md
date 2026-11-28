# ShopLedger

## Stack

- Node.js with CommonJS, Express 4, and body-parser for JSON request bodies.
- Static HTML, CSS, and browser JavaScript under `public/`.
- Synchronous JSON file storage in `data/db.json`.

## Module map

- `routes/customers.js` — Lists Khata customers and recent settlements, and records settlements.
- `routes/orders.js` — Lists, retrieves, places, and cancels orders.
- `routes/products.js` — Lists products and active coupons.
- `routes/reports.js` — Serves dashboard and GST reconciliation reports, pricing previews, and admin export.
- `lib/coupons.js` — Normalizes coupon codes, validates eligibility, and calculates discounts.
- `lib/dates.js` — Formats dates, normalizes date strings, and derives fiscal years.
- `lib/inventory.js` — Looks up products, checks sellable stock, adjusts inventory, and summarizes stock.
- `lib/invoice.js` — Recalculates invoice figures and renders printable HTML.
- `lib/ledger.js` — Calculates Khata balances, applies and reverses order charges, and records settlements.
- `lib/orders.js` — Adds, retrieves, filters, and cancels order records.
- `lib/pricing.js` — Allocates coupon discounts across lines and computes checkout GST and totals.
- `lib/reports.js` — Summarizes dashboard figures and compares stored order figures with invoice calculations.
- `lib/store.js` — Reads and writes the JSON database and maintains a bounded audit log.
- `lib/tax.js` — Resolves GST rates and splits GST into CGST and SGST.

## Commands

- Start the app with `node server.js` or `npm start`.
- Run tests with `node --test`. The repository currently has no test files, and the package test script is a placeholder.

## Rules

1. Write characterization tests before changing behavior.
2. Change only the modules the ticket is about.
3. Use in-memory test data. Tests must never read or write `data/db.json`.
4. Add no dependencies.
5. Make the smallest fix that works.

## Current ticket

Invoice totals and GST breakdown can differ from what the customer was billed. Checkout applies HSN-based GST after allocating the coupon discount across lines. Invoice rendering recalculates GST on gross line amounts using a stored rate or the configured default, then deducts its separately calculated coupon discount.

Allowed files are `lib/invoice.js` and, only if truly needed, `lib/tax.js`.
