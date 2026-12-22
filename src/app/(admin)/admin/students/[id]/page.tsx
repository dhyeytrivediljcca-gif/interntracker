import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StudentActionsBar } from "@/components/admin/student-actions-bar";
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
import { formatDate, formatDateTime, formatShortDate } from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;

  const student = await prisma.studentProfile.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          lastLoginAt: true,
        },
      },
      academicYear: true,
      semester: true,
      ledInternships: {
        orderBy: { createdAt: "desc" },
        include: {
          company: true,
          members: { orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }] },
        },
      },
      memberships: {
        where: { invitationStatus: "CONFIRMED" },
        include: {
          internship: {
            include: {
              company: true,
              members: { orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }] },
            },
          },
        },
      },
      weeklyReports: {
        orderBy: { weekNumber: "desc" },
        include: {
          internship: { select: { title: true } },
          feedbacks: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      },
    },
  });

  if (!student) notFound();

  const internship =
    student.ledInternships[0] ?? student.memberships[0]?.internship ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-1 font-heading text-xs font-bold text-[#7C3AED] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Student Directory
          </Link>
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            {student.user.name}
          </h1>
          <p className="text-xs text-muted">
            {student.enrollmentNo ?? "No enrollment number"} ·{" "}
            {student.user.email}
          </p>
        </div>

        <StudentActionsBar
          studentId={student.id}
          initialLocked={student.isAcademicLocked}
          initialActive={student.user.isActive}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Academic &amp; Contact Profile</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs text-muted">Course / Department</p>
              <p className="font-medium text-ink">
                {student.course ?? "—"} · {student.department ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Semester / Year</p>
              <p className="font-medium text-ink">
                {student.semester?.name ?? "—"} (
                {student.academicYear?.name ?? "—"})
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Contact Number</p>
              <p className="font-medium text-ink tabular-nums">{student.contactNumber ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Last Login</p>
              <p className="font-medium text-ink tabular-nums">
                {formatDateTime(student.user.lastLoginAt)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Internship &amp; Team</CardTitle>
            {internship ? (
              <Link
                href={`/admin/internships/${internship.id}`}
                className="font-heading text-xs font-bold text-[#7C3AED] hover:underline"
              >
                Open Verification →
              </Link>
            ) : null}
          </CardHeader>
          <CardContent>
            {internship ? (
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-ink">
                    {internship.title}
                  </span>
                  <Badge tone={getStatusBadgeTone(internship.status)}>
                    {formatStatusLabel(internship.status)}
                  </Badge>
                </div>
                <p className="text-xs text-muted tabular-nums">
                  {internship.company.name} · {internship.role} ·{" "}
                  {formatDate(internship.startDate)} –{" "}
                  {formatDate(internship.endDate)}
                </p>
                <div className="border-t border-hairline pt-2.5">
                  <p className="text-xs font-semibold text-muted mb-1">
                    Team ({internship.members.length}/6)
                  </p>
                  <ul className="space-y-1 text-xs text-ink">
                    {internship.members.map((m) => (
                      <li key={m.id} className="flex justify-between">
                        <span>
                          {m.fullName} ({m.enrollmentNo}) — {m.assignedRole}
                        </span>
                        <span className="text-muted">
                          {formatStatusLabel(m.invitationStatus)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">
                No internship registered for this student.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Weekly Report History ({student.weeklyReports.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {student.weeklyReports.length === 0 ? (
            <p className="p-5 text-xs text-muted">
              No weekly reports submitted yet.
            </p>
          ) : (
            <EnterpriseTable>
              <EnterpriseTableHead>
                <tr>
                  <th className="px-3 py-2 whitespace-nowrap">Week</th>
                  <th className="px-3 py-2 whitespace-nowrap">Period</th>
                  <th className="px-3 py-2 whitespace-nowrap">Submitted At</th>
                  <th className="px-3 py-2 whitespace-nowrap">Status</th>
                  <th className="px-3 py-2 whitespace-nowrap">Latest Feedback</th>
                </tr>
              </EnterpriseTableHead>
              <tbody>
                {student.weeklyReports.map((r) => (
                  <EnterpriseTableRow key={r.id}>
                    <td className="px-3 py-2 font-medium text-ink whitespace-nowrap tabular-nums">
                      Week {r.weekNumber}
                    </td>
                    <td className="px-3 py-2 text-[11px] text-muted tabular-nums whitespace-nowrap">
                      {formatShortDate(r.weekStartDate)} –{" "}
                      {formatShortDate(r.weekEndDate)}
                    </td>
                    <td className="px-3 py-2 text-[11px] text-muted tabular-nums whitespace-nowrap">
                      {formatDateTime(r.submittedAt)}
                    </td>
                    <td className="px-3 py-2">
                      <Badge dot tone={getStatusBadgeTone(r.status)}>
                        {formatStatusLabel(r.status)}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 text-xs text-muted max-w-xs truncate">
                      {r.feedbacks[0]?.comment ?? "—"}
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
