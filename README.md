# Bridge Club

Web application for running a duplicate bridge club: members, tournaments, games, partnerships and results.

See [Docs/Techstack.md](Docs/Techstack.md) for the stack and the incremental plan, and [CLAUDE.md](CLAUDE.md) for conventions.

## Getting started

Requirements: Node 24 (see `.nvmrc`), pnpm (`corepack enable pnpm`).

```bash
pnpm install
cp .env.example .env.local     # then set DATABASE_URL to your Neon branch
pnpm db:migrate                # apply migrations
pnpm db:seed                   # optional sample data
pnpm dev                       # http://localhost:3000
```

## Checks

```bash
pnpm check                     # typecheck, lint, format, unit tests
pnpm build && pnpm test:e2e    # Playwright smoke tests (first time: pnpm exec playwright install chromium)
```

CI (`.github/workflows/ci.yml`) runs all of these on every pull request.

## Deployment

Vercel (app) + Neon (Postgres). Pushes to `main` deploy to production; every pull request gets a preview deployment.
