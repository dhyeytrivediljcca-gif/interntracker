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
        <h1 className="font-heading text-[24px] font-extrabold text-[#1E293B]">
          Student Registration
        </h1>
        <p className="mt-1 text-[13px] font-medium text-[#64748B]">
          Create your InternTracker student account to register internships and
          submit weekly reports.
        </p>
      </div>

      {serverError ? (
        <div className="flex items-start gap-2.5 rounded-[12px] border-2 border-[#1E293B] bg-[#FFE4E6] p-3 text-xs font-semibold text-[#E11D48]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={2.5} />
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
            <p className="text-xs font-semibold text-[#E11D48]">{errors.name.message}</p>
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
            <p className="text-xs font-semibold text-[#E11D48]">{errors.email.message}</p>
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
            <p className="text-xs font-semibold text-[#E11D48]">{errors.password.message}</p>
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
            <p className="text-xs font-semibold text-[#E11D48]">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating account...
            </span>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <p className="text-center text-xs font-medium text-[#64748B]">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-bold text-[#7C3AED] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
