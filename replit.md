# Express.js Starter

A basic Express.js server that serves a simple HTML starter page.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the JavaScript Express server
- `GET /api` — starter page
- `GET /api/healthz` — health check
- `pnpm --filter @workspace/api-server run build` — build the server
- `PORT` is provided by the server workflow and defaults to `3000` for local runs.

## Stack

- Node.js 24, pnpm workspace
- API: Express 5 with JavaScript ES modules
- Build: esbuild

## Where things live

- `artifacts/api-server/index.js` — Express server
- `artifacts/api-server/ui.html` — starter page

## Architecture decisions

- The Express server is written in plain JavaScript; it does not use TypeScript.

## Product

Basic Express.js server starter with a status endpoint and health check.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
