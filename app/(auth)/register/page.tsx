import { RegisterForm } from "@/components/auth/register-form";
import { AuthLayout } from "@/components/auth/auth-layout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create an account"
      description="Get started with your free account"
    >
      <RegisterForm />
    </AuthLayout>
  );
}
