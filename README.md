# Nando — Product designer portfolio

A responsive light-mode portfolio for Nando's six self-initiated product concepts. It presents product/UI/UX capabilities, project summaries, Figma design files, and four interactive browser demos. Email is the primary contact method.

## Demo status

- **TaskFlow, Mingle, VELORA, Finora:** static interactive demos. Data is saved in each visitor's browser storage. These are not shared multi-user services or production authentication.
- **LumaBook, ORBIT:** full demos with Node APIs and local JSON/SQLite persistence. They are not in the static deployment yet. Public deployment requires a persistent backend/database migration.

## Run locally

```sh
npm install --prefix projects/finora
npm install --prefix projects/mingle
npm install --prefix projects/velora
npm run build
python3 -m http.server 4173 -d dist
```

Open <http://localhost:4173>. Demo routes are `/projects/taskflow/`, `/projects/mingle/`, `/projects/velora/`, and `/projects/finora/`.

## Vercel

`vercel.json` builds and publishes the portfolio plus four static demos. Set the Vercel project root to this repository root. No Vercel or Supabase credentials are committed here.

## Before publishing

Confirm public access to the linked Figma files and verify the deployment status in Vercel.
