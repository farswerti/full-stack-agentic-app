"use server";

import { signIn, signOut } from "@/lib/auth";
import { registerSchema, loginSchema } from "@/lib/validations/auth";
import { db } from "@/lib/db";
import { rateLimit, getClientIp, RateLimits } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/sanitize";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";

export async function loginAction(
  _prevState: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  try {
    const ip = await getClientIp();
    const rateLimitResult = await rateLimit({
      identifier: `login:${ip}`,
      ...RateLimits.AUTH_LOGIN,
    });

    if (!rateLimitResult.success) {
      return { error: "Too many login attempts. Please try again later." };
    }

    const raw = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return { error: parsed.error.errors[0]?.message ?? "Invalid input" };
    }

    // Also rate limit per email to prevent distributed brute force
    const emailRateLimitResult = await rateLimit({
      identifier: `login:email:${parsed.data.email}`,
      windowSeconds: 3600,
      maxRequests: 10,
    });
    if (!emailRateLimitResult.success) {
      return { error: "Too many login attempts for this account. Please try again later." };
    }

    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    console.error("[LoginAction] Unexpected error:", error);
    return { error: "An unexpected error occurred." };
  }

  redirect("/dashboard");
}

export async function registerAction(
  _prevState: { error: string | null },
  formData: FormData
): Promise<{ error: string | null }> {
  try {
    const ip = await getClientIp();
    const rateLimitResult = await rateLimit({
      identifier: `register:${ip}`,
      ...RateLimits.AUTH_REGISTER,
    });

    if (!rateLimitResult.success) {
      return { error: "Too many registration attempts. Please try again later." };
    }

    const raw = {
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    };

    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return { error: parsed.error.errors[0]?.message ?? "Invalid input" };
    }

    const sanitizedName = sanitizeText(parsed.data.name);
    const existingUser = await db.user.findUnique({
      where: { email: parsed.data.email },
      select: { id: true },
    });

    if (existingUser) {
      return { error: "An account with this email already exists." };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    await db.user.create({
      data: {
        name: sanitizedName,
        email: parsed.data.email,
        passwordHash,
      },
    });
  } catch (error) {
    // Handle unique constraint violation (email already taken)
    if (
      error instanceof Error &&
      'code' in error &&
      (error as { code: string }).code === 'P2002'
    ) {
      return { error: "An account with this email already exists." };
    }
    console.error("[RegisterAction] Unexpected error:", error);
    return { error: "Failed to create account. Please try again." };
  }

  redirect("/login?registered=true");
}

export async function logoutAction(): Promise<void> {
  try {
    await signOut({ redirect: false });
  } catch (error) {
    console.error("[LogoutAction] Failed to sign out:", error);
    // Continue to redirect even if sign-out fails server-side;
    // the client session will be cleared by the redirect to login.
  }
  redirect("/login");
}
