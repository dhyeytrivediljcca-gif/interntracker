"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { loginAction } from "./actions";

function LoginForm() {
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");
  const verified = searchParams.get("verified");
  const reset = searchParams.get("reset");
  const inactive = searchParams.get("inactive");
  const callbackUrl = searchParams.get("callbackUrl");

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    try {
      const result = await loginAction({
        email: values.email,
        password: values.password,
        callbackUrl,
      });
      if (result?.error) {
        setServerError(result.error);
      }
    } catch (error) {
      // Next.js redirect() inside Server Action throws a framework redirect error during navigation
      if (
        error &&
        typeof error === "object" &&
        "digest" in error &&
        typeof (error as { digest?: unknown }).digest === "string" &&
        (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
      ) {
        throw error;
      }
      setServerError("Unable to sign in right now. Please try again.");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-[24px] font-extrabold text-[#1E293B]">
          Sign in
        </h1>
        <p className="mt-1 text-[13px] font-medium text-[#64748B]">
          Enter your college credentials to access your portal.
        </p>
      </div>

      {registered ? (
        <div className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#1E293B] bg-[#34D399]/25 p-3 text-xs font-medium text-[#1E293B]">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#059669]" strokeWidth={2.5} />
          <span>Account created successfully. Please sign in below.</span>
        </div>
      ) : null}

      {verified === "success" ? (
        <div className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#1E293B] bg-[#34D399]/25 p-3 text-xs font-medium text-[#1E293B]">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#059669]" strokeWidth={2.5} />
          <span>Email verified successfully.</span>
        </div>
      ) : null}

      {reset ? (
        <div className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#1E293B] bg-[#34D399]/25 p-3 text-xs font-medium text-[#1E293B]">
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#059669]" strokeWidth={2.5} />
          <span>Password updated. Please sign in with your new password.</span>
        </div>
      ) : null}

      {!serverError && (inactive || verified === "expired" || verified === "invalid") ? (
        <div className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#1E293B] bg-[#FFE4E6] p-3 text-xs font-semibold text-[#E11D48]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={2.5} />
          <span>
            {inactive
              ? "Your account is no longer active. Please contact your internship cell."
              : "This verification link is invalid or has expired."}
          </span>
        </div>
      ) : null}

      {serverError ? (
        <div className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#1E293B] bg-[#FFE4E6] p-3 text-xs font-semibold text-[#E11D48]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={2.5} />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@college.edu"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs font-semibold text-[#E11D48]">{errors.email.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-bold text-[#7C3AED] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            placeholder="••••••••"
            {...register("password")}
          />
          {errors.password ? (
            <p className="text-xs font-semibold text-[#E11D48]">{errors.password.message}</p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </span>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <p className="text-center text-xs font-medium text-[#64748B]">
        New student?{" "}
        <Link
          href="/register"
          className="font-bold text-[#7C3AED] hover:underline"
        >
          Create a student account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-64 animate-pulse bg-subtle rounded-lg" />}>
      <LoginForm />
    </Suspense>
  );
}
