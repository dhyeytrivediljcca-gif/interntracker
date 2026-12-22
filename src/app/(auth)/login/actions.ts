"use server";

import { AuthError } from "next-auth";
import { redirect, RedirectType } from "next/navigation";
import { signIn } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { loginSchema } from "@/lib/validations/auth";

export async function loginAction(input: {
  email: string;
  password: string;
  callbackUrl?: string | null;
}): Promise<{ error: string } | never> {
  const parsed = loginSchema.safeParse({
    email: input.email,
    password: input.password,
  });

  if (!parsed.success) {
    return { error: "Invalid email address or password." };
  }

  const email = parsed.data.email.toLowerCase();

  try {
    await signIn("credentials", {
      email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email address or password." };
    }
    throw error;
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { role: true },
  });

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const callbackUrl = input.callbackUrl;
  const isSafeCallback =
    Boolean(callbackUrl) &&
    callbackUrl!.startsWith("/") &&
    !callbackUrl!.startsWith("//") &&
    ((isAdmin && callbackUrl!.startsWith("/admin")) ||
      (!isAdmin && callbackUrl!.startsWith("/student")));

  const destination = isSafeCallback
    ? callbackUrl!
    : isAdmin
      ? "/admin/dashboard"
      : "/student/dashboard";

  redirect(destination, RedirectType.replace);
}
