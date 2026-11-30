# Tech Stack Recommendation — Duplicate Bridge Club Application

## Summary

| Layer                | Choice                                         | Why (short)                                                                                               |
| -------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Language             | **TypeScript** (strict mode), end to end       | One language front and back; types are the main guardrail on AI-written code                              |
| Full-stack framework | **Next.js (App Router)** + React               | Largest body of training data and examples of any web framework, so agents produce the most reliable code |
| UI                   | **Tailwind CSS** + **shadcn/ui**               | Components are copied into the repo as plain code that agents and reviewers can read and change           |
| Database             | **PostgreSQL on Neon** (serverless)            | Free tier, zero ops, a database branch per pull request, and an MCP server that agents can use directly   |
| ORM / migrations     | **Drizzle ORM** + drizzle-kit                  | Schema written in TypeScript, SQL-like queries, migrations as readable SQL files                          |
| Validation           | **Zod**                                        | One schema validates forms, server actions and API input                                                  |
| Authentication       | **Better Auth** (Drizzle adapter)              | Open source, users stored in our own Postgres, email verification, roles, 2FA plugins                     |
| Email                | **Resend** (+ React Email)                     | Verification and password-reset email with very little setup                                              |
| Hosting              | **Vercel**                                     | Push to GitHub and it deploys; a preview URL for every pull request                                       |
| Testing              | **Vitest** (unit), **Playwright** (end to end) | Fast; agents write and run them well                                                                      |
| Lint / format        | **ESLint** + **Prettier** (or Biome)           | Mechanical checks that the agent runs before every commit                                                 |
| CI                   | **GitHub Actions**                             | Type check, lint, test and migration check on every pull request                                          |
| Package manager      | **pnpm**                                       | Fast, strict about dependencies                                                                           |

Expected running cost while usage stays light: about $0–20 a month (see [Costs](#costs)).

---

## 1. Why this stack suits AI agents

This is the top priority. What matters most for agent-written code:

1. **Popularity.** Agents write better code for frameworks they have seen most. Next.js, React, Tailwind and Postgres are the most common choices in their categories.
2. **Types everywhere.** With TypeScript strict mode, Drizzle's typed schema and Zod, most agent mistakes show up as compile errors, not runtime bugs. `tsc --noEmit` is a cheap, quick check the agent can run itself.
3. **One language, one repo.** No separate backend service and no API contract to keep in sync. The agent can follow a feature from database to UI in one place, and reviewers read one language.
4. **Code that stays in the repo.** shadcn/ui components, Drizzle schemas and SQL migrations are all ordinary files in the repo. Nothing important is hidden in a dashboard or a dependency.
5. **Fast feedback.** Typecheck, lint, Vitest and Playwright all run locally in seconds, so agents can check their own work before a human reviews it.

**Alternative considered:** SvelteKit is simpler and lighter, and also works well. Next.js wins here on the amount of training data and the number of libraries. A Python backend (FastAPI) with a separate frontend would add a second language and an API layer this project does not need.

**A caution about Next.js:** keep the use of its advanced features (complex caching, parallel/intercepting routes, edge runtime) to a minimum. Plain Server Components and Server Actions are enough for this application and are easiest to review.

## 2. Database

**PostgreSQL on Neon, accessed through Drizzle ORM.**

- **Why Postgres:** standard, well supported, and agents know it very well. With light traffic, a relational schema (members, tournaments, games, partnerships, results) is the natural fit.
- **Why Neon:**
  - Free tier is enough for a club's data, and the database sleeps when idle.
  - **Branching:** every pull request can get its own copy of the database, so schema changes can be tested on a preview deployment without touching production.
  - **MCP server:** agents can inspect the schema, run queries and prepare migrations on a branch directly (already connected in this environment).
  - Ready-made Vercel integration.
- **Why Drizzle:** the schema is a TypeScript file (`src/db/schema.ts`), queries read like SQL, and `drizzle-kit generate` produces plain `.sql` migration files that are reviewed in pull requests. Prisma would also work; Drizzle is lighter and has no separate schema language.

**Rules for agents:**

- Only change the schema through Drizzle migrations that are committed to the repo. Never run hand-written DDL against production.
- Each migration should be small and reviewed in its own pull request where possible.
- Keep a seed script (`pnpm db:seed`) with realistic sample data for local work and preview deployments.

**Alternative considered:** SQLite (Turso or Cloudflare D1) is even simpler, but Postgres fits Vercel better, Neon offers branching, and agents know Postgres better.

## 3. Deployment

**Vercel (app) + Neon (database).**

- Connect the GitHub repo once. Every push to `main` deploys to production, and every pull request gets its own preview URL, which suits frequent, incremental releases.
- The Neon–Vercel integration can create a database branch for each preview deployment automatically.
- Settings and secrets are environment variables in the Vercel dashboard. There are no servers to manage.

**Note:** Vercel's free Hobby plan is for non-commercial use. A members' club may need the Pro plan ($20/month); check before launch.

**Alternatives:** Railway or Render (also simple, can host Postgres too), or Fly.io (more control, more ops work).

## 4. Authentication and "user validation"

"User validation" may mean several things; the stack covers all of them:

| Need                                | How                                                                                                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Prove who the user is** (login)   | Better Auth: email + password, with optional Google sign-in or magic links                                                                                       |
| **Check the email address is real** | Better Auth email verification, sent through Resend                                                                                                              |
| **Check the user is a club member** | An admin approves new accounts and links them to a `members` record (e.g., by ACBL number) before they get member access                                         |
| **Control who can do what**         | Roles (`member`, `director`, `admin`) checked on the server for every protected action                                                                           |
| **Confirm important actions**       | Results, membership and other key changes go through a confirm step (and optionally a second person's approval); every change is written to an `audit_log` table |
| **Check input data**                | Zod schemas run on the server for every form and action, whatever the client already checked                                                                     |

**Why Better Auth:** it is open source and written in TypeScript, keeps user tables in our own Postgres database (via the Drizzle adapter), and has plugins for email verification, roles/admin, two-factor login and rate limiting. No vendor lock-in and no per-user charges.

**Alternatives:** Clerk (fastest to set up, hosted login screens, but users are stored outside our database and it costs more as usage grows), or Neon Auth (managed option integrated with Neon). Auth.js is older and has less built in.

**Rule:** every permission check happens on the server, in one shared helper (e.g., `requireRole('director')`). Never rely on hiding buttons in the UI.

## 5. Project organization

A single Next.js application in one GitHub repository. No monorepo until there is a real second app.

```
project1/
├── CLAUDE.md                  # Instructions for AI agents (commands, conventions, rules)
├── Docs/
│   ├── Techstack.md           # This document
│   ├── DataModel.md           # Entities and relationships
│   ├── Decisions/             # Short records of architecture decisions (ADRs)
│   └── Prompts/
├── src/
│   ├── app/                   # Next.js routes (pages, layouts, server actions)
│   │   ├── (public)/          # Landing page, about, schedule
│   │   ├── (auth)/            # Login, signup, verify email, reset password
│   │   ├── (member)/          # Profile and member-only pages
│   │   ├── (admin)/           # Director/admin pages
│   │   └── api/auth/[...all]/ # Better Auth route handler
│   ├── components/
│   │   ├── ui/                # shadcn/ui components
│   │   └── ...                # App components
│   ├── db/
│   │   ├── schema.ts          # Drizzle schema (source of truth for the data model)
│   │   ├── index.ts           # Database client
│   │   └── seed.ts
│   ├── features/              # One folder per area: members, tournaments, games…
│   │   └── members/
│   │       ├── queries.ts     # Reads
│   │       ├── actions.ts     # Server actions (writes) with Zod + role checks
│   │       ├── schemas.ts     # Zod schemas
│   │       └── members.test.ts
│   ├── lib/
│   │   ├── auth.ts            # Better Auth setup
│   │   ├── permissions.ts     # requireUser / requireRole helpers
│   │   └── email.ts
│   └── emails/                # React Email templates
├── drizzle/                   # Generated SQL migrations (committed, reviewed)
├── tests/e2e/                 # Playwright tests
└── .github/workflows/ci.yml
```

**Why "features" folders:** an agent working on tournaments only needs to read `src/features/tournaments/`, and a reviewer can see a whole feature in one place.

## 6. Working with AI agents

- **CLAUDE.md** at the repo root: the commands (`pnpm dev`, `pnpm typecheck`, `pnpm test`, `pnpm db:generate`), the folder conventions above, and hard rules (server-side permission checks, migrations only through Drizzle, no new dependencies without saying so in the pull request).
- **Small pull requests**, one feature or fix each, each with a Vercel preview and (where the schema changes) a Neon branch.
- **CI must pass before review:** typecheck, lint, unit tests, Playwright smoke tests, and a check that the schema and committed migrations match.
- **Branch protection on `main`:** at least one human approval for every pull request.
- **Useful MCP servers for agents:** Neon (database), Playwright (browser testing), GitHub.
- **Record decisions** in `Docs/Decisions/` so agents in later sessions don't reopen settled questions.

## 7. Incremental plan

| Step                    | Deliverable                                                                                                                                             |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 — Scaffold            | Next.js + TypeScript + Tailwind + shadcn/ui, ESLint/Prettier, Vitest, Playwright, CI, CLAUDE.md; deploy an empty app to Vercel; create the Neon project |
| 1 — Landing page        | Public landing page (club info, game schedule, contact)                                                                                                 |
| 2 — Login & profile     | Better Auth sign-up, login, email verification, password reset; profile page (name, email, phone, ACBL number); roles                                   |
| 3 — Members             | Admin member list; approve accounts and link them to member records                                                                                     |
| 4 — Tournaments & games | Events, sessions, partnerships, entries                                                                                                                 |
| 5 — Results             | Enter or import results (with confirm/approval step), standings, history                                                                                |

Steps 0–2 are the early deliverable.

### First version of the data model (to refine in `Docs/DataModel.md`)

- `users`, `sessions`, `accounts`, `verifications` — managed by Better Auth
- `members` — club member record (name, ACBL number, contact details, status), optionally linked to a `user`
- `tournaments` — a named event with dates
- `games` — a single session (date, time, movement type, director)
- `partnerships` — two members playing together
- `entries` — a partnership's entry in a game (section, direction, pair number)
- `results` — score / percentage / rank per entry
- `audit_log` — who changed what, and when

## Costs

| Service     | Light use                                                         |
| ----------- | ----------------------------------------------------------------- |
| Vercel      | Free (Hobby) or $20/month (Pro, if club use counts as commercial) |
| Neon        | Free tier                                                         |
| Resend      | Free tier (about 3,000 emails/month)                              |
| Better Auth | Free (open source)                                                |
| GitHub      | Free                                                              |

Check current pricing before committing; free-tier limits change.
