import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Building2, CheckCircle2, Clock, Users } from "lucide-react";
import { StatCard } from "@/components/shared/stat-card";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EnterpriseTable,
  EnterpriseTableHead,
  EnterpriseTableRow,
} from "@/components/ui/table";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import { formatShortDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminCompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;

  const company = await prisma.company.findUnique({
    where: { id },
    include: {
      internships: {
        orderBy: { createdAt: "desc" },
        include: {
          semester: true,
          leader: { include: { user: { select: { name: true, email: true } } } },
          members: {
            where: { invitationStatus: "CONFIRMED" },
            include: {
              student: { include: { user: { select: { name: true } } } },
            },
          },
        },
      },
    },
  });

  if (!company) notFound();

  const now = new Date();
  let totalStudents = 0;
  let activeInternships = 0;
  let completedInternships = 0;
  let pendingInternships = 0;

  const studentRows: Array<{
    internshipId: string;
    studentName: string;
    enrollmentNo: string;
    semesterName: string;
    role: string;
    type: string;
    startDate: Date;
    endDate: Date;
    status: string;
  }> = [];

  for (const item of company.internships) {
    const confirmed = item.members;
    totalStudents += Math.max(1, confirmed.length);

    if (
      item.status === "COMPLETED" ||
      (item.status === "APPROVED" && item.endDate < now)
    ) {
      completedInternships += 1;
    } else if (item.status === "APPROVED") {
      activeInternships += 1;
    } else if (item.status === "SUBMITTED" || item.status === "UNDER_REVIEW") {
      pendingInternships += 1;
    }

    if (confirmed.length > 0) {
      for (const m of confirmed) {
        studentRows.push({
          internshipId: item.id,
          studentName: m.student?.user.name ?? m.fullName,
          enrollmentNo: m.enrollmentNo,
          semesterName: item.semester.name,
          role: `${item.role} (${m.assignedRole})`,
          type: item.type,
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status,
        });
      }
    } else {
      studentRows.push({
        internshipId: item.id,
        studentName: item.leader.user.name,
        enrollmentNo: item.leader.enrollmentNo ?? "—",
        semesterName: item.semester.name,
        role: item.role,
        type: item.type,
        startDate: item.startDate,
        endDate: item.endDate,
        status: item.status,
      });
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <Link
          href="/admin/companies"
          className="inline-flex items-center gap-1 font-heading text-xs font-bold text-[#7C3AED] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Company Directory
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            {company.name}
          </h1>
          <Badge dot tone={company.isVerified ? "success" : "neutral"}>
            {company.isVerified ? "Verified" : "Unverified"}
          </Badge>
        </div>
        <p className="text-xs text-muted">
          {company.address} · {company.email} · {company.phone}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Students"
          value={totalStudents}
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="Active Internships"
          value={activeInternships}
          icon={Building2}
          tone="green"
        />
        <StatCard
          label="Completed Internships"
          value={completedInternships}
          icon={CheckCircle2}
        />
        <StatCard
          label="Pending Internships"
          value={pendingInternships}
          icon={Clock}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Company Contact Person</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3 text-sm">
          {[
            ["Name", company.contactPerson],
            ["Phone", company.contactPersonPhone],
            ["Email", company.contactPersonEmail],
          ].map(([label, value]) => (
            <div key={label} className="min-w-0">
              <p className="text-xs text-muted">{label}</p>
              <p className="font-medium text-ink break-words">{value || "—"}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Associated Students &amp; Internships</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {studentRows.length === 0 ? (
            <p className="p-5 text-xs text-muted">
              No internship records linked to this company yet.
            </p>
          ) : (
            <EnterpriseTable>
              <EnterpriseTableHead>
                <tr>
                  <th className="px-2.5 py-2 whitespace-nowrap">Student</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Enrollment</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Semester</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Role</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Type</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Dates</th>
                  <th className="px-2.5 py-2 whitespace-nowrap">Status</th>
                </tr>
              </EnterpriseTableHead>
              <tbody>
                {studentRows.map((row, idx) => (
                  <EnterpriseTableRow key={`${row.internshipId}-${idx}`}>
                    <td className="px-2.5 py-2 font-medium text-ink whitespace-nowrap">
                      {row.studentName}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] font-mono whitespace-nowrap text-ink">
                      {row.enrollmentNo}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-muted whitespace-nowrap">
                      {row.semesterName.replace("Semester ", "Sem ")}
                    </td>
                    <td className="px-2.5 py-2 text-xs text-ink max-w-[160px] truncate" title={row.role}>
                      {row.role}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-muted whitespace-nowrap">
                      {formatStatusLabel(row.type)}
                    </td>
                    <td className="px-2.5 py-2 text-[11px] text-muted tabular-nums whitespace-nowrap">
                      {formatShortDate(row.startDate)} – {formatShortDate(row.endDate)}
                    </td>
                    <td className="px-2.5 py-2">
                      <Badge dot tone={getStatusBadgeTone(row.status)}>
                        {formatStatusLabel(row.status)}
                      </Badge>
                    </td>
                  </EnterpriseTableRow>
                ))}
              </tbody>
            </EnterpriseTable>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
