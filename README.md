# Nando — Product designer portfolio

A responsive light-mode portfolio for Nando's six self-initiated product concepts. It presents product/UI/UX capabilities, project summaries, Figma design files, and six interactive demos. Email is the primary contact method.

## Demo status

- **All six projects:** static interactive demos. ORBIT and LumaBook save fictional sample records in each visitor’s browser storage. The other four also use visitor-local storage. None is a shared service or real authentication.

## Run locally

```sh
npm install --prefix projects/finora
npm install --prefix projects/mingle
npm install --prefix projects/velora
npm ci --prefix projects/orbit
npm ci --prefix projects/lumabook
npm run build
python3 -m http.server 4173 -d dist
```

Open <http://localhost:4173>. Demo routes are `/projects/taskflow/`, `/projects/orbit/`, `/projects/mingle/`, `/projects/velora/`, `/projects/finora/`, and `/projects/lumabook/`. LumaBook’s public booking flow is at `/projects/lumabook/#book`.

## Vercel

`vercel.json` builds and publishes the portfolio and all six browser-only demos from this repository. Set the Vercel project root to this repository root. No Supabase or backend service is used.

## Before publishing

Confirm public access to the linked Figma files and verify the deployment status in Vercel.
