import crypto from "crypto";
import bcrypt from "bcryptjs";
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

function normalizeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const demoPassword =
    process.env.SEED_DEFAULT_PASSWORD?.trim() ||
    `Demo#${crypto.randomBytes(6).toString("hex")}`;
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  console.info("Seeding InternTrack database...");

  // 1. Academic Years & Semesters
  const ay2026 = await prisma.academicYear.upsert({
    where: { name: "2026-2027" },
    update: { isActive: true, isDefault: true },
    create: {
      name: "2026-2027",
      startDate: new Date("2026-06-01T00:00:00Z"),
      endDate: new Date("2027-05-31T23:59:59Z"),
      isActive: true,
      isDefault: true,
    },
  });

  await prisma.academicYear.upsert({
    where: { name: "2025-2026" },
    update: {},
    create: {
      name: "2025-2026",
      startDate: new Date("2025-06-01T00:00:00Z"),
      endDate: new Date("2026-05-31T23:59:59Z"),
      isActive: false,
      isDefault: false,
    },
  });

  const sem6 = await prisma.semester.upsert({
    where: { academicYearId_number: { academicYearId: ay2026.id, number: 6 } },
    update: {},
    create: {
      academicYearId: ay2026.id,
      name: "Semester 6",
      number: 6,
      isActive: true,
    },
  });

  const sem7 = await prisma.semester.upsert({
    where: { academicYearId_number: { academicYearId: ay2026.id, number: 7 } },
    update: {},
    create: {
      academicYearId: ay2026.id,
      name: "Semester 7",
      number: 7,
      isActive: true,
    },
  });

  const sem8 = await prisma.semester.upsert({
    where: { academicYearId_number: { academicYearId: ay2026.id, number: 8 } },
    update: {},
    create: {
      academicYearId: ay2026.id,
      name: "Semester 8",
      number: 8,
      isActive: true,
    },
  });

  // 2. System Settings
  await prisma.$transaction([
    prisma.systemSetting.upsert({
      where: { key: "collegeName" },
      update: {},
      create: {
        key: "collegeName",
        value: "Institute of Engineering & Technology — Internship Cell",
      },
    }),
    prisma.systemSetting.upsert({
      where: { key: "weeklyReportDeadlineDay" },
      update: {},
      create: { key: "weeklyReportDeadlineDay", value: "Sunday" },
    }),
    prisma.systemSetting.upsert({
      where: { key: "allowStudentSelfRegistration" },
      update: {},
      create: { key: "allowStudentSelfRegistration", value: "true" },
    }),
  ]);

  // 3. Admins
  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@interntracker.edu" },
    update: {},
    create: {
      name: "Dr. Arvind Mehta",
      email: "superadmin@interntracker.edu",
      passwordHash,
      role: "SUPER_ADMIN",
      emailVerified: new Date(),
      adminProfile: {
        create: {
          employeeCode: "FAC-001",
          department: "Training & Placement Cell",
          designation: "Dean of Internships",
          contactNumber: "+91 98200 11001",
        },
      },
    },
    include: { adminProfile: true },
  });

  const staffAdmin = await prisma.user.upsert({
    where: { email: "coordinator@interntracker.edu" },
    update: {},
    create: {
      name: "Prof. Neha Kulkarni",
      email: "coordinator@interntracker.edu",
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
      adminProfile: {
        create: {
          employeeCode: "FAC-014",
          department: "Computer Engineering",
          designation: "Internship Coordinator",
          contactNumber: "+91 98200 11014",
        },
      },
    },
    include: { adminProfile: true },
  });

  await prisma.user.upsert({
    where: { email: "demo@interntracker.edu" },
    update: process.env.SEED_DEFAULT_PASSWORD ? { passwordHash } : {},
    create: {
      name: "Demo Admin",
      email: "demo@interntracker.edu",
      passwordHash,
      role: "ADMIN",
      emailVerified: new Date(),
      adminProfile: {
        create: {
          employeeCode: "FAC-DEMO",
          department: "Training & Placement Cell",
          designation: "Demo Coordinator",
          contactNumber: "+91 98200 11099",
        },
      },
    },
  });

  // 4. Students
  const studentSeeds = [
    {
      name: "Aarav Sharma",
      email: "aarav.sharma@student.edu",
      enrollmentNo: "2024CE001",
      contactNumber: "+91 98111 00001",
      course: "B.Tech",
      department: "Computer Engineering",
      semesterId: sem8.id,
    },
    {
      name: "Priya Patel",
      email: "priya.patel@student.edu",
      enrollmentNo: "2024CE002",
      contactNumber: "+91 98111 00002",
      course: "B.Tech",
      department: "Computer Engineering",
      semesterId: sem8.id,
    },
    {
      name: "Rohan Verma",
      email: "rohan.verma@student.edu",
      enrollmentNo: "2024CE003",
      contactNumber: "+91 98111 00003",
      course: "B.Tech",
      department: "Computer Engineering",
      semesterId: sem8.id,
    },
    {
      name: "Ananya Iyer",
      email: "ananya.iyer@student.edu",
      enrollmentNo: "2024IT001",
      contactNumber: "+91 98111 00004",
      course: "B.Tech",
      department: "Information Technology",
      semesterId: sem6.id,
    },
    {
      name: "Kabir Deshmukh",
      email: "kabir.deshmukh@student.edu",
      enrollmentNo: "2024IT002",
      contactNumber: "+91 98111 00005",
      course: "B.Tech",
      department: "Information Technology",
      semesterId: sem7.id,
    },
    {
      name: "Sneha Nair",
      email: "sneha.nair@student.edu",
      enrollmentNo: "2024CE004",
      contactNumber: "+91 98111 00006",
      course: "B.Tech",
      department: "Computer Engineering",
      semesterId: sem6.id,
    },
    {
      name: "Demo Student",
      email: "student@interntracker.edu",
      enrollmentNo: "2024DEMO01",
      contactNumber: "+91 98111 00099",
      course: "B.Tech",
      department: "Computer Engineering",
      semesterId: sem6.id,
    },
  ];

  const students = [];
  for (const s of studentSeeds) {
    const u = await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        name: s.name,
        email: s.email,
        passwordHash,
        role: "STUDENT",
        emailVerified: new Date(),
        studentProfile: {
          create: {
            enrollmentNo: s.enrollmentNo,
            contactNumber: s.contactNumber,
            course: s.course,
            department: s.department,
            semesterId: s.semesterId,
            academicYearId: ay2026.id,
          },
        },
      },
      include: { studentProfile: true },
    });
    students.push(u);
  }

  // 5. Companies
  const companySeeds = [
    {
      name: "ABC Technologies Pvt. Ltd.",
      address: "Plot 42, Tech Park Phase II, Bengaluru 560100",
      phone: "+91 80 4411 2200",
      email: "hr@abctech.example.com",
      website: "https://abctech.example.com",
      contactPerson: "Vikram Rao",
      isVerified: true,
    },
    {
      name: "CloudScale Systems",
      address: "Tower B, Cyber Hub, Gurugram 122002",
      phone: "+91 124 410 8890",
      email: "university@cloudscale.example.com",
      website: "https://cloudscale.example.com",
      contactPerson: "Meera Nair",
      isVerified: true,
    },
    {
      name: "FinPulse Solutions",
      address: "Level 9, BKC Corporate Center, Mumbai 400051",
      phone: "+91 22 6120 4500",
      email: "internships@finpulse.example.com",
      website: "https://finpulse.example.com",
      contactPerson: "Siddharth Jain",
      isVerified: true,
    },
    {
      name: "NexaData Labs",
      address: "Hinjewadi Phase 1, Pune 411057",
      phone: "+91 20 6712 9000",
      email: "talent@nexadata.example.com",
      website: "https://nexadata.example.com",
      contactPerson: "Aditi Joshi",
      isVerified: false,
    },
  ];

  const companies = [];
  for (const c of companySeeds) {
    const normalizedName = normalizeName(c.name);
    const comp = await prisma.company.upsert({
      where: { normalizedName },
      update: {},
      create: { ...c, normalizedName },
    });
    companies.push(comp);
  }

  // 6. Sample Internships (only if none exist yet)
  const existingInternshipCount = await prisma.internship.count();
  if (existingInternshipCount === 0 && staffAdmin.adminProfile) {
    const start1 = new Date(Date.now() - 21 * 24 * 60 * 60 * 1000);
    const end1 = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);

    const internship1 = await prisma.internship.create({
      data: {
        title: "Full-Stack SaaS Platform Engineering",
        role: "Software Engineer Intern",
        type: "PAID",
        stipendApplicable: true,
        stipendAmount: new Prisma.Decimal(25000),
        isChargeable: false,
        mode: "HYBRID",
        startDate: start1,
        endDate: end1,
        durationDays: 112,
        durationWeeks: 16,
        status: "APPROVED",
        studentId: students[0].studentProfile!.id,
        companyId: companies[0].id,
        academicYearId: ay2026.id,
        semesterId: sem8.id,
        submittedAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
        reviewedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        reviewedById: staffAdmin.adminProfile.id,
        adminRemarks: "Offer letter verified. Approved for 16-week credit track.",
        members: {
          create: [
            {
              studentId: students[0].studentProfile!.id,
              fullName: students[0].name,
              enrollmentNo: "2024CE001",
              email: students[0].email,
              semesterLabel: "Semester 8",
              assignedRole: "Team Leader",
              isLeader: true,
              invitationStatus: "CONFIRMED",
              respondedAt: new Date(),
            },
            {
              studentId: students[1].studentProfile!.id,
              fullName: students[1].name,
              enrollmentNo: "2024CE002",
              email: students[1].email,
              semesterLabel: "Semester 8",
              assignedRole: "Backend Developer",
              isLeader: false,
              invitationStatus: "CONFIRMED",
              respondedAt: new Date(),
            },
            {
              studentId: students[2].studentProfile!.id,
              fullName: students[2].name,
              enrollmentNo: "2024CE003",
              email: students[2].email,
              semesterLabel: "Semester 8",
              assignedRole: "QA & DevOps",
              isLeader: false,
              invitationStatus: "PENDING",
            },
          ],
        },
      },
    });

    // Weekly Reports for Aarav
    await prisma.weeklyReport.create({
      data: {
        internshipId: internship1.id,
        studentId: students[0].studentProfile!.id,
        weekNumber: 1,
        weekStartDate: start1,
        weekEndDate: new Date(start1.getTime() + 6 * 24 * 60 * 60 * 1000),
        tasksAssigned: "Environment onboarding, codebase walkthrough, and API architecture review.",
        activitiesPerformed: "Set up local PostgreSQL cluster, ran migrations, and implemented two REST endpoints.",
        keyLearnings: "Learned production TypeScript validation patterns and transactional database design.",
        additionalRemarks: "Mentor review completed on Friday.",
        status: "APPROVED",
        isLocked: true,
        submittedAt: new Date(start1.getTime() + 7 * 24 * 60 * 60 * 1000),
        reviewedAt: new Date(start1.getTime() + 8 * 24 * 60 * 60 * 1000),
        feedbacks: {
          create: {
            adminId: staffAdmin.adminProfile.id,
            decision: "APPROVED",
            comment: "Clear technical breakdown for Week 1. Approved.",
          },
        },
      },
    });

    await prisma.weeklyReport.create({
      data: {
        internshipId: internship1.id,
        studentId: students[0].studentProfile!.id,
        weekNumber: 2,
        weekStartDate: new Date(start1.getTime() + 7 * 24 * 60 * 60 * 1000),
        weekEndDate: new Date(start1.getTime() + 13 * 24 * 60 * 60 * 1000),
        tasksAssigned: "Build analytics dashboard cards and optimize query indexes.",
        activitiesPerformed: "Implemented aggregation queries and responsive chart layouts.",
        keyLearnings: "Improved PostgreSQL composite indexing and React state management.",
        status: "SUBMITTED",
        submittedAt: new Date(start1.getTime() + 14 * 24 * 60 * 60 * 1000),
      },
    });

    // Pending submission from Ananya (Unpaid + Chargeable training-cum-internship)
    await prisma.internship.create({
      data: {
        title: "Cloud Infrastructure & Kubernetes Track",
        role: "Cloud Trainee",
        type: "UNPAID",
        stipendApplicable: false,
        isChargeable: true,
        chargesAmount: new Prisma.Decimal(12000),
        mode: "REMOTE",
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 70 * 24 * 60 * 60 * 1000),
        durationDays: 64,
        durationWeeks: 10,
        status: "SUBMITTED",
        studentId: students[3].studentProfile!.id,
        companyId: companies[1].id,
        academicYearId: ay2026.id,
        semesterId: sem6.id,
        submittedAt: new Date(),
        members: {
          create: [
            {
              studentId: students[3].studentProfile!.id,
              fullName: students[3].name,
              enrollmentNo: "2024IT001",
              email: students[3].email,
              semesterLabel: "Semester 6",
              assignedRole: "Team Leader",
              isLeader: true,
              invitationStatus: "CONFIRMED",
              respondedAt: new Date(),
            },
          ],
        },
      },
    });

    // Completed Internship from Kabir
    await prisma.internship.create({
      data: {
        title: "Quantitative Data Pipeline Modernization",
        role: "Data Engineering Intern",
        type: "PAID",
        stipendApplicable: true,
        stipendAmount: new Prisma.Decimal(32000),
        isChargeable: false,
        mode: "ONSITE",
        startDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        durationDays: 106,
        durationWeeks: 16,
        status: "COMPLETED",
        studentId: students[4].studentProfile!.id,
        companyId: companies[2].id,
        academicYearId: ay2026.id,
        semesterId: sem7.id,
        submittedAt: new Date(Date.now() - 130 * 24 * 60 * 60 * 1000),
        reviewedAt: new Date(Date.now() - 125 * 24 * 60 * 60 * 1000),
        reviewedById: staffAdmin.adminProfile.id,
        adminRemarks: "Completed successfully.",
        members: {
          create: [
            {
              studentId: students[4].studentProfile!.id,
              fullName: students[4].name,
              enrollmentNo: "2024IT002",
              email: students[4].email,
              semesterLabel: "Semester 7",
              assignedRole: "Team Leader",
              isLeader: true,
              invitationStatus: "CONFIRMED",
              respondedAt: new Date(),
            },
          ],
        },
      },
    });

    // Revision Required Internship from Sneha
    await prisma.internship.create({
      data: {
        title: "Applied ML Document Extraction",
        role: "ML Intern",
        type: "PAID",
        stipendApplicable: true,
        stipendAmount: new Prisma.Decimal(18000),
        isChargeable: false,
        mode: "HYBRID",
        startDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 95 * 24 * 60 * 60 * 1000),
        durationDays: 86,
        durationWeeks: 13,
        status: "REVISION_REQUIRED",
        studentId: students[5].studentProfile!.id,
        companyId: companies[3].id,
        academicYearId: ay2026.id,
        semesterId: sem6.id,
        submittedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        reviewedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        reviewedById: staffAdmin.adminProfile.id,
        adminRemarks: "Please upload the signed offer letter PDF and verify company contact person.",
        members: {
          create: [
            {
              studentId: students[5].studentProfile!.id,
              fullName: students[5].name,
              enrollmentNo: "2024CE004",
              email: students[5].email,
              semesterLabel: "Semester 6",
              assignedRole: "Team Leader",
              isLeader: true,
              invitationStatus: "CONFIRMED",
              respondedAt: new Date(),
            },
          ],
        },
      },
    });

    await prisma.notification.createMany({
      data: [
        {
          userId: students[0].id,
          type: "INTERNSHIP_STATUS",
          title: "Internship Approved",
          message: "Your internship at ABC Technologies Pvt. Ltd. has been approved.",
          linkUrl: "/student/internship",
        },
        {
          userId: students[2].id,
          type: "TEAM_INVITATION",
          title: "Team Invitation Pending",
          message: "Aarav Sharma invited you to join the ABC Technologies internship team.",
          linkUrl: "/student/team",
        },
        {
          userId: students[5].id,
          type: "INTERNSHIP_STATUS",
          title: "Action Required: Revision Requested",
          message: "Please upload the signed offer letter PDF and verify company contact person.",
          linkUrl: "/student/internship",
        },
      ],
    });

    await prisma.auditLog.create({
      data: {
        actorId: superAdmin.id,
        action: "DATABASE_SEEDED",
        entityType: "System",
        entityId: "seed",
        metadata: { academicYear: "2026-2027", students: students.length },
      },
    });
  }

  console.info("\nSeed complete! Demo accounts created:");
  console.info("  Super Admin : superadmin@interntracker.edu");
  console.info("  Coordinator : coordinator@interntracker.edu");
  console.info("  Demo Admin  : demo@interntracker.edu");
  console.info("  Demo Student: student@interntracker.edu");
  console.info("  Student 1   : aarav.sharma@student.edu (Approved + Reports)");
  console.info("  Student 2   : ananya.iyer@student.edu (Submitted)");
  console.info("  Student 3   : sneha.nair@student.edu (Revision Required)");
  console.info(`  Password    : ${demoPassword}`);
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
