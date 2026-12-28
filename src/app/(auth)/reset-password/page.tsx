"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/lib/validations/auth";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token },
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    setServerError(null);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setServerError(data.error ?? "Unable to reset password.");
      return;
    }

    router.push("/login?reset=1");
  };

  if (!token) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-sm font-semibold text-[#E11D48]">
          Missing or invalid password reset token.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex text-sm font-bold text-[#7C3AED] hover:underline"
        >
          Request a new reset link
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-[24px] font-extrabold text-[#1E293B]">
          Reset Password
        </h1>
        <p className="mt-1 text-[13px] font-medium text-[#64748B]">
          Choose a strong new password for your account.
        </p>
      </div>

      {serverError ? (
        <div className="flex items-start gap-2 rounded-[12px] border-2 border-[#1E293B] bg-[#FFE4E6] p-3 text-xs font-semibold text-[#E11D48]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={2.5} />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <input type="hidden" {...register("token")} />

        <div className="space-y-1.5">
          <Label htmlFor="password">New Password</Label>
          <PasswordInput
            id="password"
            placeholder="At least 8 characters with letters & numbers"
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs font-semibold text-[#E11D48]">{errors.password.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <PasswordInput
            id="confirmPassword"
            placeholder="Re-enter new password"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p className="text-xs font-semibold text-[#E11D48]">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Updating...
            </span>
          ) : (
            "Reset Password"
          )}
        </Button>
      </form>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="h-56 animate-pulse bg-subtle rounded-lg" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
