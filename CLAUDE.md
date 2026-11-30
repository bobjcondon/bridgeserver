# Bridge Club — agent instructions

@AGENTS.md

Full-stack app for a duplicate bridge club. Stack and rationale: `Docs/Techstack.md`.
Next.js (App Router) + React + TypeScript (strict), Tailwind + shadcn/ui, Drizzle ORM on Neon Postgres, Zod, Vitest, Playwright. Package manager: **pnpm** only.

## Commands

| Command                            | What it does                                                               |
| ---------------------------------- | -------------------------------------------------------------------------- |
| `pnpm dev`                         | Dev server on http://localhost:3000                                        |
| `pnpm check`                       | Typecheck + lint + format check + unit tests. **Run before every commit.** |
| `pnpm test` / `pnpm test:e2e`      | Vitest unit tests / Playwright tests (e2e needs `pnpm build` first)        |
| `pnpm format`                      | Prettier write                                                             |
| `pnpm db:generate --name <change>` | Generate a SQL migration from `src/db/schema.ts`                           |
| `pnpm db:migrate`                  | Apply migrations to the database in `DATABASE_URL`                         |
| `pnpm db:check`                    | Verify schema and migrations agree                                         |
| `pnpm db:seed`                     | Load sample data (idempotent)                                              |

## Layout

- `src/app/` — routes. Route groups: `(public)`, `(auth)`, `(member)`, `(admin)` as they are added.
- `src/features/<area>/` — one folder per domain area (members, tournaments, games…): `queries.ts` (reads), `actions.ts` (server actions), `schemas.ts` (Zod), tests alongside.
- `src/components/ui/` — shadcn/ui components. Add with `pnpm dlx shadcn@latest add <name>`; edit freely after.
- `src/db/schema.ts` — the data model. `src/db/index.ts` — the `db` client (server only).
- `src/lib/` — cross-cutting helpers (`env.ts`, later `auth.ts`, `permissions.ts`).
- `drizzle/` — generated migrations. Committed and reviewed; never hand-edit applied migrations.
- `Docs/Decisions/` — short ADRs. Check here before reopening a settled choice.

## Rules

- **Schema changes go through Drizzle only:** edit `schema.ts` → `pnpm db:generate` → commit the SQL. Never run ad-hoc DDL against production. Use a Neon branch to try changes.
- **Authorization is server-side**, in every server action and route handler, via shared helpers (`requireUser` / `requireRole`, coming in Step 2). Hiding UI is not access control.
- **Validate all input with Zod on the server**, even if the client validated it too.
- Read env vars through `src/lib/env.ts`, not `process.env` directly; add new ones to `.env.example`.
- Import `src/db` only from server code (it imports `server-only`).
- Prefer Server Components and Server Actions. Avoid advanced Next.js features (custom caching, parallel/intercepting routes, edge runtime) unless a decision record justifies it.
- New dependencies must be called out in the PR description with a reason.
- Keep PRs small: one feature or fix. Add/adjust tests with every behavior change.
- Never commit `.env*` files other than `.env.example`.
