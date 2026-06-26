"use server";

import { signIn, signOut } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/lib/validations/auth";
import { db } from "@/lib/db";
import { rateLimit, RateLimits } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/sanitize";
import { withRateLimit, parseFormData, type ActionState } from "@/lib/actions/utils";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const rateLimitError = await withRateLimit("login", RateLimits.AUTH_LOGIN);
    if (rateLimitError) {
      return { error: rateLimitError };
    }

    const raw = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    const parsed = parseFormData(loginSchema, raw);
    if (!parsed.success) {
      return { error: parsed.error };
    }

    const { email, password } = parsed.data;

    // Also rate limit per email to prevent distributed brute force
    const emailRateLimitResult = await rateLimit({
      identifier: `login:email:${email}`,
      windowSeconds: 3600,
      maxRequests: 10,
    });
    if (!emailRateLimitResult.success) {
      return { error: "Too many login attempts for this account. Please try again later." };
    }

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    return { error: "An unexpected error occurred." };
  }

  redirect("/dashboard");
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const rateLimitError = await withRateLimit("register", RateLimits.AUTH_REGISTER);
    if (rateLimitError) {
      return { error: rateLimitError };
    }

    const raw = {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    };

    const parsed = parseFormData(registerSchema, raw);
    if (!parsed.success) {
      return { error: parsed.error };
    }

    const { name, email, password } = parsed.data;

    const sanitizedName = sanitizeText(name);
    const existingUser = await db.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return { error: "An account with this email already exists." };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.user.create({
      data: {
        name: sanitizedName,
        email,
        passwordHash,
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      'code' in error &&
      (error as { code: string }).code === 'P2002'
    ) {
      return { error: "An account with this email already exists." };
    }
    return { error: "Failed to create account. Please try again." };
  }

  redirect("/login?registered=true");
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirect: false });
  redirect("/login");
}
