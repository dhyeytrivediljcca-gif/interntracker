"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from "@/lib/validations/auth";

export default function ForgotPasswordPage() {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [devPreviewUrl, setDevPreviewUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setDevPreviewUrl(null);

    const res = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = (await res.json().catch(() => ({}))) as {
      message?: string;
      error?: string;
      devPreviewUrl?: string;
    };

    if (!res.ok) {
      setErrorMessage(data.error ?? "Unable to process request.");
      return;
    }

    setStatusMessage(
      data.message ??
        "If an account exists for that email, a password reset link has been sent."
    );
    if (data.devPreviewUrl) {
      setDevPreviewUrl(data.devPreviewUrl);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-[24px] font-extrabold text-[#1E293B]">
          Forgot Password
        </h1>
        <p className="mt-1 text-[13px] font-medium text-[#64748B]">
          Enter your registered email address and we will send a password reset
          link.
        </p>
      </div>

      {statusMessage ? (
        <div className="space-y-2 rounded-[12px] border-2 border-[#1E293B] bg-[#34D399]/25 p-3 text-xs font-medium text-[#1E293B]">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-[#059669]" strokeWidth={2.5} />
            <span>{statusMessage}</span>
          </div>
          {devPreviewUrl ? (
            <p className="break-all text-[#1E293B]">
              Development Reset Link:{" "}
              <Link href={devPreviewUrl} className="font-bold text-[#7C3AED] underline">
                {devPreviewUrl}
              </Link>
            </p>
          ) : null}
        </div>
      ) : null}

      {errorMessage ? (
        <div className="flex items-start gap-2 rounded-[12px] border-2 border-[#1E293B] bg-[#FFE4E6] p-3 text-xs font-semibold text-[#E11D48]">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" strokeWidth={2.5} />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@college.edu"
            {...register("email")}
          />
          {errors.email ? (
            <p className="text-xs font-semibold text-[#E11D48]">{errors.email.message}</p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending...
            </span>
          ) : (
            "Send Reset Link"
          )}
        </Button>
      </form>

      <p className="text-center text-xs font-medium text-[#64748B]">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-bold text-[#7C3AED] hover:underline"
        >
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
