"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/validations/auth";

export default function StudentSettingsPage() {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (values: ChangePasswordInput) => {
    setServerError(null);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      setServerError(data.error ?? "Could not update password.");
      return;
    }
    reset();
    toast.success("Password updated successfully.");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          Account Settings
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Update your account password and security preferences.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        <Card className="lg:col-span-7 h-full flex flex-col">
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] dark:bg-[#2563EB]/15 dark:text-[#60A5FA]">
                <KeyRound className="h-4 w-4" />
              </span>
              <div>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>
                  Verify your current password before setting a new one.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex-1 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-4">
                {serverError ? (
                  <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#DC3545] dark:border-[#EF4444]/30 dark:bg-[#DC3545]/15 dark:text-[#F87171]">
                    {serverError}
                  </p>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="currentPassword">Current Password</Label>
                  <PasswordInput
                    id="currentPassword"
                    {...register("currentPassword")}
                  />
                  {errors.currentPassword ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.currentPassword.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="newPassword">New Password</Label>
                    <PasswordInput
                      id="newPassword"
                      {...register("newPassword")}
                    />
                    {errors.newPassword ? (
                      <p className="text-xs text-[#DC3545]">
                        {errors.newPassword.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <PasswordInput
                      id="confirmPassword"
                      {...register("confirmPassword")}
                    />
                    {errors.confirmPassword ? (
                      <p className="text-xs text-[#DC3545]">
                        {errors.confirmPassword.message}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="flex justify-end border-t border-hairline pt-4">
                <Button type="submit" size="sm" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Password"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5 h-full flex flex-col">
          <CardHeader>
            <CardTitle>Password Requirements</CardTitle>
            <CardDescription>
              Keep your student internship account secure
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-muted">
            <div className="surface-inset rounded-xl p-3.5 space-y-2">
              <p className="font-semibold text-ink">
                Recommended Security Practices
              </p>
              <ul className="space-y-1.5">
                <li>• Minimum 8 characters in length</li>
                <li>• Include both alphabetic letters and numbers</li>
                <li>• Avoid reusing passwords from external services</li>
                <li>• Sign out when accessing from shared lab computers</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
