"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import { FormField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";

const initialState = { error: null as string | null };

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <FormField
        id="name"
        name="name"
        type="text"
        label="Name"
        required
        autoComplete="name"
        placeholder="John Doe"
      />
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
        autoComplete="new-password"
        placeholder="••••••••"
      />
      <FormField
        id="confirmPassword"
        name="confirmPassword"
        type="password"
        label="Confirm Password"
        required
        autoComplete="new-password"
        placeholder="••••••••"
      />
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      <SubmitButton isPending={isPending} pendingText="Creating account...">
        Create Account
      </SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <a href="/login" className="font-medium text-primary hover:underline">
          Sign In
        </a>
      </p>
    </form>
  );
}
