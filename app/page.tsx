import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background">
      <div className="container flex flex-col items-center justify-center gap-12 px-4 py-16">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-[5rem]">
          Full-Stack <span className="text-primary">Agentic</span> App
        </h1>
        <p className="text-center text-xl text-muted-foreground max-w-2xl">
          A production-ready full-stack application built with Next.js 15, Prisma, Redis,
          NextAuth.js v5, and TanStack Query.
        </p>
        <div className="flex gap-4">
          <Link
            href="/login"
            className="rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="rounded-md border border-input bg-background px-6 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            Get Started
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 max-w-4xl w-full">
          {[
            { title: "Multi-tenancy", desc: "Organization-based RBAC with Prisma" },
            { title: "JWT Auth", desc: "NextAuth.js v5 with rotating refresh tokens" },
            { title: "Rate Limiting", desc: "Sliding window algorithm via Redis" },
            { title: "Distributed Locking", desc: "Redlock for race condition prevention" },
            { title: "Type-Safe API", desc: "Zod validation on all server actions" },
            { title: "Optimistic UI", desc: "TanStack Query v5 + Zustand state" },
          ].map((feature) => (
            <div key={feature.title} className="rounded-lg border bg-card p-6 shadow-sm">
              <h3 className="font-semibold text-card-foreground">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
