import { cache } from "react";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { Prisma, type UserRole } from "@prisma/client";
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

/** Clears the stale session cookie before showing the login page (see route). */
const SESSION_ENDED_PATH = "/api/auth/session-ended";

const getCachedAuth = cache(async () => auth());

/**
 * Server Component guard: requires an authenticated active user.
 * Memoized per request so layouts and pages share a single DB lookup.
 */
export const requirePageSession = cache(async () => {
  const session = await getCachedAuth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  if (!dbUser || !dbUser.isActive) {
    redirect(SESSION_ENDED_PATH);
  }
  return dbUser;
});

export const requireStudentPage = cache(async () => {
  const session = await getCachedAuth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      studentProfile: {
        include: {
          academicYear: true,
          semester: true,
        },
      },
      _count: {
        select: {
          notifications: { where: { isRead: false } },
        },
      },
    },
  });

  if (!dbUser || !dbUser.isActive) {
    redirect(SESSION_ENDED_PATH);
  }
  if (dbUser.role !== "STUDENT") {
    redirect("/admin/dashboard");
  }

  let profile = dbUser.studentProfile;
  if (!profile) {
    const defaultYear = await prisma.academicYear.findFirst({
      where: { isDefault: true },
    });
    profile = await prisma.studentProfile.create({
      data: {
        userId: dbUser.id,
        academicYearId: defaultYear?.id ?? null,
      },
      include: {
        academicYear: true,
        semester: true,
      },
    });
  }

  const user = {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    isActive: dbUser.isActive,
  };

  return {
    user,
    profile,
    unreadNotifications: dbUser._count.notifications,
  };
});

export const requireAdminPage = cache(async () => {
  const session = await getCachedAuth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      adminProfile: true,
      _count: {
        select: {
          notifications: { where: { isRead: false } },
        },
      },
    },
  });

  if (!dbUser || !dbUser.isActive) {
    redirect(SESSION_ENDED_PATH);
  }
  if (!isAdminRole(dbUser.role)) {
    redirect("/student/dashboard");
  }

  let profile = dbUser.adminProfile;
  if (!profile) {
    profile = await prisma.adminProfile.create({
      data: { userId: dbUser.id },
    });
  }

  const user = {
    id: dbUser.id,
    name: dbUser.name,
    email: dbUser.email,
    role: dbUser.role,
    isActive: dbUser.isActive,
  };

  return {
    user,
    profile,
    unreadNotifications: dbUser._count.notifications,
  };
});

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

const UNIQUE_FIELD_MESSAGES: Record<string, string> = {
  email: "This email address is already in use.",
  employeeCode: "This employee code is already assigned to another account.",
  enrollmentNo: "This enrollment number is already registered.",
  number: "This semester number already exists for the selected academic year.",
};

export function handleApiError(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.status }
    );
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = error.meta?.target;
      const fields = Array.isArray(target) ? target.map(String) : [];
      const known = fields.find((field) => field in UNIQUE_FIELD_MESSAGES);
      return NextResponse.json(
        {
          error: known
            ? UNIQUE_FIELD_MESSAGES[known]
            : "A record with these details already exists.",
        },
        { status: 409 }
      );
    }
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
  }
  console.error("[API Error]", error);
  return NextResponse.json(
    { error: "An unexpected server error occurred" },
    { status: 500 }
  );
}

/**
 * For routes whose services throw plain `Error`s with user-facing messages.
 * Database errors still go through handleApiError so internals are not exposed.
 */
export function handleServiceError(error: unknown) {
  if (
    error instanceof Error &&
    !(error instanceof HttpError) &&
    !error.name.startsWith("PrismaClient")
  ) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return handleApiError(error);
}
