# QuickRecon

QuickRecon is a client-side trade reconciliation tool. Upload broker and internal CSVs, map headers, normalize sides and dates, and instantly see matches, mismatches, and missing trades. Everything runs locally in your browser; no data is sent to a server.

## Key Features
- CSV validation: enforces .csv extension, 50 MB max, and requires headers plus data rows.
- Field mapping: map your broker/internal headers to canonical fields (identifier, trade date, side, quantity, price).
- Side translation: fully editable side map (e.g., B, S, SS, CR) feeding normalization.
- Normalization: standardizes dates, sides, and numeric fields before comparison.
- Reconciliation at scale: virtualized table via @tanstack/react-virtual handles tens of thousands of rows smoothly.
- Break filtering: toggle to show only breaks; status chips for mismatches and missing rows.
- Export: download exceptions-only or full comparison reports.
- Privacy: 100% in-browser; refresh the tab to clear everything.

## Tech Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 style classes
- @tanstack/react-virtual for virtualization
- PapaParse for CSV parsing
- date-fns for date handling

## Getting Started
1) Install dependencies

```
npm install
```

2) Run the dev server

```
npm run dev
```

3) Build for production

```
npm run build
```

## Usage
1) Upload broker and internal CSV files (must be .csv, under 50 MB).
2) Map each canonical field for both files and adjust the side translation map if needed.
3) Normalize to generate canonical rows.
4) Review reconciliation results, filter for breaks, and search by identifier.
5) Export exceptions-only or full comparison CSVs.

## Notes and Limits
- Files stay in browser RAM; nothing is persisted or transmitted.
- Matching key currently uses identifier + trade date + side.
- Quantities and prices are compared as normalized decimals without rounding.

## Project Structure
- src/pages: Upload, Normalize, Reconciliation, Export flows
- src/components: shared UI (Header, Footer, Modal, Buttons, ProgressSteps)
- src/utils: CSV parsing, normalization, reconciliation, export helpers

