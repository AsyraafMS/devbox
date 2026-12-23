# devbox

Regex explainer and JSON to TypeScript types, all in the browser. A cron expression
builder and text diff are planned for v0.2.

Status: 0.1.0.

## Run it

Requires Node 22 and npm.

```bash
npm ci
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve dist/ on http://localhost:4173
```

Verification (one command, same as CI):

```bash
npm run verify     # typecheck, lint, build, test
```

## Changelog

- 0.1.0: Regex tab explains a pattern token by token and highlights its matches in
  sample text. JSON to Types tab turns pasted JSON into a one-line TypeScript type.
- 0.0.1: repository scaffold (Vite, React 19, TypeScript, Vitest, ESLint, `verify`
  gate, offline and palette guardrail tests).
