import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") ?? "").trim();
    const verified = searchParams.get("verified");

    const companies = await prisma.company.findMany({
      where: {
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { email: { contains: search, mode: "insensitive" } },
                { address: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(verified === "true"
          ? { isVerified: true }
          : verified === "false"
            ? { isVerified: false }
            : {}),
      },
      orderBy: { name: "asc" },
      include: {
        internships: {
          include: {
            members: {
              where: { invitationStatus: "CONFIRMED" },
              select: { id: true },
            },
          },
        },
      },
    });

    const now = new Date();
    const items = companies.map((company) => {
      let activeInternships = 0;
      let completedInternships = 0;
      let pendingInternships = 0;
      let totalStudents = 0;

      for (const internship of company.internships) {
        const teamCount = Math.max(1, internship.members.length);
        totalStudents += teamCount;

        if (
          internship.status === "COMPLETED" ||
          (internship.status === "APPROVED" && internship.endDate < now)
        ) {
          completedInternships += 1;
        } else if (internship.status === "APPROVED") {
          activeInternships += 1;
        } else if (
          internship.status === "SUBMITTED" ||
          internship.status === "UNDER_REVIEW"
        ) {
          pendingInternships += 1;
        }
      }

      return {
        id: company.id,
        name: company.name,
        address: company.address,
        phone: company.phone,
        email: company.email,
        website: company.website,
        contactPerson: company.contactPerson,
        registrationDate: company.registrationDate,
        isVerified: company.isVerified,
        internshipCount: company.internships.length,
        totalStudents,
        activeInternships,
        completedInternships,
        pendingInternships,
      };
    });

    return NextResponse.json({ companies: items });
  } catch (error) {
    return handleApiError(error);
  }
}
