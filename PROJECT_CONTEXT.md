# supplier_panel Project Context

This project is a React + TypeScript + Vite frontend prototype for Snapptrip's supplier/agencies marketplace panel.

## Product Goal

Build a supplier-facing panel where vetted agencies and suppliers can create flight and hotel inventory, manage prices and capacity, bundle inventory into tour packages, submit packages for Snapptrip approval, handle request-to-book order fulfillment, and process cancellation decisions with refund proposals.

## Current Scope

Included:

- Dashboard
- Supplier profile
- Users and role permissions
- Compliance-style user logs
- Flight inventory creation and listing
- Flight calendar by one-way or round-trip price and capacity
- Inventory template creation
- Hotel inventory creation and listing
- Hotel calendar
- Tour package bundling from created flights, hotels, and services
- Included and optional paid services
- Request-to-book order handling
- Cancellation decision and refund proposal handling

Deferred:

- Wallet
- Financial balance sheet
- Debit notes and invoicing
- Amendments
- Amendment-related ancillary services for flights and hotels

## Technical Setup

- Current project path on original PC: `D:\supplier_panel`
- Package name: `supplier_panel`
- Stack: React 19, TypeScript, Vite
- Mock data: `src/data/mockData.ts`
- Domain types: `src/types.ts`
- API-shaped mock service layer: `src/services/mockMarketplaceApi.ts`
- Main UI: `src/App.tsx`
- Styling: `src/styles.css`

## Run Commands

```powershell
npm install
npm run dev
```

Open the Vite URL, usually:

```text
http://127.0.0.1:5173/
```

If PowerShell blocks `npm.ps1`, either run:

```powershell
npm.cmd run dev
```

or set the execution policy for the current user:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Important Notes

The app currently uses local mock data and client-side state. The service layer is intentionally shaped like future backend APIs so real Snapptrip endpoints can replace the mock layer later without rewriting the screen components.

When continuing this work in another Codex session, ask Codex to read this file first:

```text
Read PROJECT_CONTEXT.md first, then continue working on this project.
```

## Files To Copy To Another PC

Copy the full project folder if possible. At minimum, keep:

- `PROJECT_CONTEXT.md`
- `README.md`
- `package.json`
- `package-lock.json`
- `index.html`
- `vite.config.ts`
- `tsconfig.json`
- `tsconfig.node.json`
- `src/`

You do not need to copy `node_modules`; run `npm install` on the new PC.
