import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function isAdminRole(role?: UserRole | string | null): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

/**
 * Server Component guard: requires an authenticated active user.
 */
export async function requirePageSession() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  if (!dbUser || !dbUser.isActive) {
    redirect("/login");
  }
  return dbUser;
}

export async function requireStudentPage() {
  const user = await requirePageSession();
  if (user.role !== "STUDENT") {
    redirect("/admin/dashboard");
  }
  let profile = await prisma.studentProfile.findUnique({
    where: { userId: user.id },
    include: {
      academicYear: true,
      semester: true,
    },
  });
  if (!profile) {
    const defaultYear = await prisma.academicYear.findFirst({
      where: { isDefault: true },
    });
    profile = await prisma.studentProfile.create({
      data: {
        userId: user.id,
        academicYearId: defaultYear?.id ?? null,
      },
      include: {
        academicYear: true,
        semester: true,
      },
    });
  }
  return { user, profile };
}

export async function requireAdminPage() {
  const user = await requirePageSession();
  if (!isAdminRole(user.role)) {
    redirect("/student/dashboard");
  }
  let profile = await prisma.adminProfile.findUnique({
    where: { userId: user.id },
  });
  if (!profile) {
    profile = await prisma.adminProfile.create({
      data: { userId: user.id },
    });
  }
  return { user, profile };
}

/**
 * Route Handler / API guard: returns authenticated user or throws HttpError.
 */
export async function requireApiUser(allowedRoles?: UserRole[]) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new HttpError(401, "Authentication required");
  }
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      studentProfile: {
        select: {
          id: true,
          enrollmentNo: true,
          semesterId: true,
          academicYearId: true,
          isAcademicLocked: true,
        },
      },
      adminProfile: {
        select: { id: true },
      },
    },
  });

  if (!user || !user.isActive) {
    throw new HttpError(401, "Account is inactive or not found");
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    throw new HttpError(403, "You do not have permission to perform this action");
  }

  return user;
}

export function handleApiError(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status }
    );
  }
  console.error("[API Error]", error);
  return NextResponse.json(
    { error: "An unexpected server error occurred" },
    { status: 500 }
  );
}
