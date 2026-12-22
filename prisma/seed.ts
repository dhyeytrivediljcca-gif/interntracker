import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = "admin@intern.com";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD?.trim() || "admin@2026@";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  console.info("Clearing all existing seed & application records...");

  await prisma.$transaction([
    prisma.auditLog.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.internshipDocument.deleteMany(),
    prisma.reportFeedback.deleteMany(),
    prisma.weeklyReport.deleteMany(),
    prisma.internshipMember.deleteMany(),
    prisma.internship.deleteMany(),
    prisma.company.deleteMany(),
    prisma.studentProfile.deleteMany(),
    prisma.adminProfile.deleteMany(),
    prisma.passwordResetToken.deleteMany(),
    prisma.emailVerificationToken.deleteMany(),
    prisma.user.deleteMany(),
    prisma.semester.deleteMany(),
    prisma.academicYear.deleteMany(),
    prisma.systemSetting.deleteMany(),
  ]);

  // Essential Academic Year & Semesters (required for portal & new student registration)
  const ay2026 = await prisma.academicYear.create({
    data: {
      name: "2026-2027",
      startDate: new Date("2026-06-01T00:00:00Z"),
      endDate: new Date("2027-05-31T23:59:59Z"),
      isActive: true,
      isDefault: true,
    },
  });

  await prisma.semester.createMany({
    data: [
      { academicYearId: ay2026.id, name: "Semester 6", number: 6, isActive: true },
      { academicYearId: ay2026.id, name: "Semester 7", number: 7, isActive: true },
      { academicYearId: ay2026.id, name: "Semester 8", number: 8, isActive: true },
    ],
  });

  await prisma.systemSetting.createMany({
    data: [
      {
        key: "collegeName",
        value: "Institute of Engineering & Technology — Internship Cell",
      },
      { key: "weeklyReportDeadlineDay", value: "Sunday" },
      { key: "allowStudentSelfRegistration", value: "true" },
    ],
  });

  // Single Administrator Credential
  await prisma.user.create({
    data: {
      name: "Administrator",
      email: adminEmail,
      passwordHash,
      role: "SUPER_ADMIN",
      emailVerified: new Date(),
      isActive: true,
      adminProfile: {
        create: {
          employeeCode: "ADMIN-001",
          department: "Training & Placement Cell",
          designation: "Internship Administrator",
        },
      },
    },
  });

  console.info("\nSeed complete! All old data cleared.");
  console.info(`  Admin Email : ${adminEmail}`);
  console.info(`  Password    : ${adminPassword}`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
