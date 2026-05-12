# supplier_panel

Frontend MVP prototype for a vetted supplier/agencies panel where suppliers create flight and hotel inventory, bundle them into tour packages, submit packages for Snapptrip approval, and handle request-to-book orders and cancellation decisions.

## Run Locally

```bash
npm install
npm run dev
```

Then open the URL printed by Vite.

## Current Scope

- Supplier profile
- Users and role permissions
- Compliance-style user logs
- Flight inventory creation and listing
- Flight price and capacity calendar by one-way or round-trip inventory
- Inventory template creation
- Hotel inventory creation and listing
- Hotel price and capacity calendar
- Tour package bundling from supplier-created flights, hotels, and services
- Included and optional paid package services
- Request-to-book order handling
- Supplier cancellation decision and refund proposal handling

## Deferred

- Wallet
- Financial balance sheet
- Debit notes and invoicing
- Amendments
- Amendment-related ancillary services for flights and hotels

## Architecture Notes

The app uses local mock data and a mock service layer with API-shaped functions. The UI is intentionally built around domain types so real Snapptrip APIs can replace the mock layer later without rewriting the screen components.
