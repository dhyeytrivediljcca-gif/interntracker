import { NextResponse } from "next/server";
import { InternshipStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { handleApiError, requireApiUser } from "@/lib/permissions";
import { formatDate } from "@/lib/utils/format";
import { parseEnum } from "@/lib/utils/query";
import {
  generateCsvBuffer,
  generateExcelBuffer,
  type ExportColumn,
} from "@/services/export.service";

export async function GET(req: Request) {
  try {
    await requireApiUser(["ADMIN", "SUPER_ADMIN"]);
    const { searchParams } = new URL(req.url);

    const reportType = searchParams.get("type") || "student-internship";
    const format = (searchParams.get("format") || "xlsx").toLowerCase();
    const academicYearId = searchParams.get("academicYearId") || undefined;
    const semesterId = searchParams.get("semesterId") || undefined;
    const companyId = searchParams.get("companyId") || undefined;
    const status = parseEnum(InternshipStatus, searchParams.get("status"));
    const search = (searchParams.get("search") ?? "").trim();

    const internshipWhere: Prisma.InternshipWhereInput = {};
    if (academicYearId) internshipWhere.academicYearId = academicYearId;
    if (semesterId) internshipWhere.semesterId = semesterId;
    if (companyId) internshipWhere.companyId = companyId;
    if (status) internshipWhere.status = status;
    if (search) {
      internshipWhere.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } },
        { leader: { enrollmentNo: { contains: search, mode: "insensitive" } } },
        { leader: { user: { name: { contains: search, mode: "insensitive" } } } },
      ];
    }

    let title = "InternTrack Report";
    let sheetName = "Report";
    let columns: ExportColumn[] = [];
    let rows: Array<Record<string, unknown>> = [];

    if (reportType === "company-wise") {
      title = "Company-Wise Internship Report";
      sheetName = "Companies";
      columns = [
        { header: "Company Name", key: "company", width: 28 },
        { header: "Email", key: "email", width: 26 },
        { header: "Phone", key: "phone", width: 18 },
        { header: "Contact Person", key: "contactPerson", width: 24 },
        { header: "Contact Person Phone", key: "contactPersonPhone", width: 22 },
        { header: "Contact Person Email", key: "contactPersonEmail", width: 28 },
        { header: "Total Internships", key: "internships", width: 18 },
        { header: "Total Students", key: "students", width: 16 },
        { header: "Active Internships", key: "active", width: 18 },
        { header: "Completed Internships", key: "completed", width: 20 },
      ];
      const companies = await prisma.company.findMany({
        where: companyId ? { id: companyId } : undefined,
        orderBy: { name: "asc" },
        include: {
          internships: {
            where: {
              ...(academicYearId ? { academicYearId } : {}),
              ...(semesterId ? { semesterId } : {}),
              ...(status ? { status } : {}),
            },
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
      rows = companies.map((c) => {
        let students = 0;
        let active = 0;
        let completed = 0;
        for (const i of c.internships) {
          students += Math.max(1, i.members.length);
          if (i.status === "COMPLETED" || (i.status === "APPROVED" && i.endDate < now)) {
            completed += 1;
          } else if (i.status === "APPROVED") {
            active += 1;
          }
        }
        return {
          company: c.name,
          email: c.email,
          phone: c.phone,
          contactPerson: c.contactPerson ?? "—",
          contactPersonPhone: c.contactPersonPhone ?? "—",
          contactPersonEmail: c.contactPersonEmail ?? "—",
          internships: c.internships.length,
          students,
          active,
          completed,
        };
      });
    } else if (reportType === "weekly-activity") {
      title = "Weekly Internship Activity Report";
      sheetName = "Weekly Reports";
      columns = [
        { header: "Student Name", key: "studentName", width: 24 },
        { header: "Enrollment No", key: "enrollmentNo", width: 18 },
        { header: "Company", key: "company", width: 24 },
        { header: "Week #", key: "weekNumber", width: 10 },
        { header: "Period", key: "period", width: 24 },
        { header: "Status", key: "status", width: 18 },
        { header: "Submitted At", key: "submittedAt", width: 18 },
        { header: "Tasks Assigned", key: "tasksAssigned", width: 34 },
        { header: "Key Learnings", key: "keyLearnings", width: 34 },
      ];
      const reports = await prisma.weeklyReport.findMany({
        where: { internship: internshipWhere },
        orderBy: [{ weekNumber: "asc" }, { createdAt: "desc" }],
        include: {
          student: { include: { user: { select: { name: true } } } },
          internship: { include: { company: { select: { name: true } } } },
        },
      });
      rows = reports.map((r) => ({
        studentName: r.student.user.name,
        enrollmentNo: r.student.enrollmentNo ?? "—",
        company: r.internship.company.name,
        weekNumber: r.weekNumber,
        period: `${formatDate(r.weekStartDate)} - ${formatDate(r.weekEndDate)}`,
        status: r.status,
        submittedAt: formatDate(r.submittedAt),
        tasksAssigned: r.tasksAssigned,
        keyLearnings: r.keyLearnings,
      }));
    } else {
      // Covers: student-internship, semester-wise, academic-year, paid-unpaid, chargeable, completion
      const typeOverrides: Record<string, Prisma.InternshipWhereInput> = {
        "paid-unpaid": {},
        chargeable: { isChargeable: true },
        completion: {
          OR: [
            { status: "COMPLETED" },
            { status: "APPROVED", endDate: { lt: new Date() } },
          ],
        },
      };
      const titleMap: Record<string, string> = {
        "student-internship": "Student Internship Report",
        "semester-wise": "Semester-Wise Internship Report",
        "academic-year": "Academic-Year Internship Report",
        "paid-unpaid": "Paid & Unpaid Internship Report",
        chargeable: "Chargeable Internship Report",
        completion: "Internship Completion Report",
      };

      title = titleMap[reportType] ?? "Student Internship Report";
      sheetName = "Internships";
      columns = [
        { header: "Student Name", key: "studentName", width: 22 },
        { header: "Enrollment No", key: "enrollmentNo", width: 18 },
        { header: "Email", key: "email", width: 26 },
        { header: "Academic Year", key: "academicYear", width: 16 },
        { header: "Semester", key: "semester", width: 14 },
        { header: "Company", key: "company", width: 24 },
        { header: "Internship Title", key: "title", width: 26 },
        { header: "Role", key: "role", width: 20 },
        { header: "Type", key: "type", width: 12 },
        { header: "Stipend", key: "stipend", width: 14 },
        { header: "Chargeable", key: "chargeable", width: 14 },
        { header: "Mode", key: "mode", width: 12 },
        { header: "Start Date", key: "startDate", width: 14 },
        { header: "End Date", key: "endDate", width: 14 },
        { header: "Days", key: "durationDays", width: 10 },
        { header: "Team Size", key: "teamSize", width: 12 },
        { header: "Status", key: "status", width: 18 },
      ];

      const internships = await prisma.internship.findMany({
        // AND keeps the search/status filters when an override also uses OR
        where: { AND: [internshipWhere, typeOverrides[reportType] ?? {}] },
        orderBy: [{ semester: { number: "asc" } }, { createdAt: "desc" }],
        include: {
          company: { select: { name: true } },
          academicYear: { select: { name: true } },
          semester: { select: { name: true } },
          leader: { include: { user: { select: { name: true, email: true } } } },
          members: { where: { invitationStatus: "CONFIRMED" }, select: { id: true } },
        },
      });

      rows = internships.map((i) => ({
        studentName: i.leader.user.name,
        enrollmentNo: i.leader.enrollmentNo ?? "—",
        email: i.leader.user.email,
        academicYear: i.academicYear.name,
        semester: i.semester.name,
        company: i.company.name,
        title: i.title,
        role: i.role,
        type: i.type,
        stipend:
          i.stipendApplicable && i.stipendAmount
            ? Number(i.stipendAmount)
            : 0,
        chargeable: i.isChargeable
          ? `Yes (${Number(i.chargesAmount ?? 0)})`
          : "No",
        mode: i.mode,
        startDate: formatDate(i.startDate),
        endDate: formatDate(i.endDate),
        durationDays: i.durationDays,
        teamSize: Math.max(1, i.members.length),
        status: i.status,
      }));
    }

    const dateSlug = new Date().toISOString().slice(0, 10);
    if (format === "csv") {
      const csvBuffer = generateCsvBuffer(columns, rows);
      return new NextResponse(new Uint8Array(csvBuffer), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="interntrack-${reportType}-${dateSlug}.csv"`,
        },
      });
    }

    const xlsxBuffer = await generateExcelBuffer({
      sheetName,
      title,
      columns,
      rows,
    });
    return new NextResponse(new Uint8Array(xlsxBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="interntrack-${reportType}-${dateSlug}.xlsx"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
