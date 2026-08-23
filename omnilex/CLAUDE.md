# OMNILEX — Development Guide

## Stack

- Next.js 15 App Router and React 19
- Strict TypeScript
- Tailwind CSS v4
- Prisma 6 with PostgreSQL
- Zod validation
- Vitest unit tests
- Capacitor Android packaging from the static `out/` export

## Architecture

OMNILEX is registry-first: universes and feature modules are runtime descriptors rather
than a fixed list in routing or navigation code. Modules communicate through declared
capabilities and domain events, never by importing another module.

To extend the platform:

1. Add a validated `OmnilexModule` descriptor and register it with `moduleRegistry`.
2. Add an `AgentDescriptor` to `agentRegistry` for a new persona.
3. Implement an `AIProvider` and register it with `providerRegistry`; application code
   resolves capabilities, never concrete providers.
4. Register a `JurisdictionDescriptor` with the jurisdiction registry and reference its id
   from module descriptors.
5. Register a `LocaleDescriptor` (with its text direction) with the locale registry and add
   its messages to `lib/i18n/messages.ts`.
6. Register a `UniverseDescriptor` with the universe registry to add a new universe.

The shell derives navigation and universe pages from the registries. A module declaring
an unavailable jurisdiction or locale is omitted from the current navigation context.
Phase 1 intentionally does not hydrate registries from the database or provide a lazy
module route-component contract; those are deferred to later phases.

The web shell is statically exported for PWA and Capacitor packaging. The client-side
context provider persists locale and jurisdiction in local storage and cookies, so the
static app does not depend on server request headers or cookies.

## Conventions

- React components use PascalCase; utilities use camelCase.
- Pages use lowercase `page.tsx`.
- Server-only files begin with `import "server-only"`.
- Validate all external input with Zod.
- Unit tests live in `tests/`.

## Commands

```bash
npm run dev
npm run build
npm run lint
npm run type-check
npm run test
npm run db:generate
npm run db:push
```
