"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import { FormField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState = { error: null as string | null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <FormField
        id="email"
        name="email"
        type="email"
        label="Email"
        required
        autoComplete="email"
        placeholder="you@example.com"
      />
      <FormField
        id="password"
        name="password"
        type="password"
        label="Password"
        required
        autoComplete="current-password"
        placeholder="••••••••"
      />
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      <SubmitButton isPending={isPending} pendingText="Signing in...">
        Sign In
      </SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <a href="/register" className="font-medium text-primary hover:underline">
          Register
        </a>
      </p>
    </form>
  );
}
