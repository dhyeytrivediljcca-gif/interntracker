import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";

export async function GET(req: Request) {
  try {
    await requireApiUser();
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim();

    const companies = await prisma.company.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
            ],
          }
        : undefined,
      orderBy: { name: "asc" },
      take: 15,
      select: {
        id: true,
        name: true,
        registrationDate: true,
        address: true,
        phone: true,
        email: true,
        website: true,
        contactPerson: true,
        contactPersonPhone: true,
        contactPersonEmail: true,
        isVerified: true,
      },
    });

    return NextResponse.json({ companies });
  } catch (error) {
    return handleApiError(error);
  }
}
