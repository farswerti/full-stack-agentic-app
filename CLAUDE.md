# Full-Stack Agentic App — Development Guide

## Tech Stack
- **Framework:** Next.js 15+ (App Router), React 19
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + ShadcnUI
- **Database:** PostgreSQL + Prisma ORM v6
- **Cache:** Redis (ioredis)
- **Auth:** NextAuth.js v5 (JWT strategy)
- **State:** Zustand v5 (client) + TanStack Query v5 (server)
- **Validation:** Zod v3
- **Testing:** Vitest

## Project Structure

```
app/                   # Next.js App Router pages
  (auth)/              # Authentication routes (login, register)
  (dashboard)/         # Protected dashboard routes
  actions/             # Server Actions
  api/                 # API Route Handlers
components/
  auth/                # Authentication components
  providers/           # React context providers
  ui/                  # ShadcnUI components
lib/                   # Server utilities
  validations/         # Zod schemas
prisma/
  schema.prisma        # Database schema
store/                 # Zustand stores
tests/                 # Vitest tests
types/                 # TypeScript type definitions
```

## Conventions

### File Naming
- React components: PascalCase (e.g., `LoginForm.tsx`)
- Utilities/hooks: camelCase (e.g., `useAppStore.ts`)
- Pages: lowercase `page.tsx` (Next.js convention)
- Server-only files: add `import "server-only"` at the top

### Server Actions
- Always validate with Zod before processing
- Apply rate limiting for auth/mutation actions
- Log destructive actions via `logAuditEvent()`
- Return `{ error: string | null }` shape

### Database
- Use Prisma's type-safe query API (no raw SQL unless indexed)
- Soft deletes: set `deletedAt` instead of hard delete
- Optimistic concurrency: increment `version` field on updates
- Always filter `deletedAt: null` in queries

### Security Rules
- Never trust user input — validate with Zod
- Sanitize HTML content with `sanitizeHtml()` / `sanitizeText()`
- Rate limit all auth endpoints
- Use `withLock()` for balance/transaction operations

### Testing
- Unit tests in `tests/` directory
- Run: `npm test`
- Mock `server-only` and Redis in unit tests

## Commands

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run type-check   # TypeScript check
npm run lint         # ESLint
npm test             # Run tests
npm run db:generate  # Regenerate Prisma client
npm run db:push      # Push schema to DB (dev)
npm run db:migrate   # Deploy migrations (prod)
npm run db:studio    # Prisma Studio UI
```

## Environment Variables
Copy `.env.example` to `.env.local` and fill in values.
Required: `DATABASE_URL`, `REDIS_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`
