# AGENTS.md

## Run / build

- Runtime is Bun (`bun.lock`, `@types/bun`). Run the app with `bun src/index.ts`.
- Final deliverable is a standalone executable: build with `bun build --compile src/index.ts --outfile out/weather` (the `out/` dir is gitignored).

## Language / UI

- User-facing strings and the interactive menu are in Spanish (see `README.md` for the exact menu format). Keep new prompts/options in Spanish to match.

## TypeScript conventions (from `tsconfig.json`)

- `strict`, `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch` are ON: indexed access returns `T | undefined`, so guard it.
- `verbatimModuleSyntax: true`: use `import type` for type-only imports (values imported with a normal `import` cannot be elided).
- `allowImportingTsExtensions: true`: imports may include the `.ts` extension.
- No test runner, lint, or typecheck script is configured in `package.json`; verify TS with `bun tsc --noEmit` if needed.

## External API flow (OpenMeteo, no API key required)

Two-step, in order:
1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1&language=es&format=json` → get `latitude`/`longitude`.
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&current=temperature_2m`.