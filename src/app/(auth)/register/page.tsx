"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setServerError(data.error ?? "Registration failed. Please try again.");
      return;
    }

    router.push("/login?registered=1");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-ink">
          Student Registration
        </h1>
        <p className="mt-0.5 text-xs text-muted">
          Create your InternTracker student account to register internships and
          submit weekly reports.
        </p>
      </div>

      {serverError ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#DC3545] dark:border-[#EF4444]/30 dark:bg-[#DC3545]/15 dark:text-[#F87171]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input
            id="name"
            placeholder="e.g. Aarav Sharma"
            {...register("name")}
          />
          {errors.name ? (
            <p className="text-xs text-[#DC3545]">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="student@college.edu"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs text-[#DC3545]">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            placeholder="At least 8 characters with letters & numbers"
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs text-[#DC3545]">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            placeholder="Re-enter password"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p className="text-xs text-[#DC3545]">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="text-center text-xs text-muted">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
