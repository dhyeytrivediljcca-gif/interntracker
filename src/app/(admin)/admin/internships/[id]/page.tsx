import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText } from "lucide-react";
import { InternshipVerificationActions } from "@/components/admin/internship-verification-actions";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/db/prisma";
import { requireAdminPage } from "@/lib/permissions";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from "@/lib/utils/format";

export const dynamic = "force-dynamic";

export default async function AdminInternshipDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;

  const [internship, auditHistory] = await Promise.all([
    prisma.internship.findUnique({
      where: { id },
      include: {
        company: true,
        academicYear: true,
        semester: true,
        leader: {
          include: { user: { select: { name: true, email: true } } },
        },
        members: {
          orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }],
        },
        documents: true,
        reviewedBy: {
          include: { user: { select: { name: true } } },
        },
      },
    }),
    prisma.auditLog.findMany({
      where: { entityType: "Internship", entityId: id },
      orderBy: { createdAt: "desc" },
      include: {
        actor: { select: { name: true, email: true } },
      },
    }),
  ]);

  if (!internship) notFound();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/admin/internships"
            className="inline-flex items-center gap-1 font-heading text-xs font-bold text-[#7C3AED] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Internships
          </Link>
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            {internship.title}
          </h1>
          <p className="text-xs text-muted">
            Submitted by {internship.leader.user.name} (
            {internship.leader.enrollmentNo ?? "—"}) ·{" "}
            {internship.academicYear.name} · {internship.semester.name}
          </p>
        </div>
        <Badge dot tone={getStatusBadgeTone(internship.status)}>
          {formatStatusLabel(internship.status)}
        </Badge>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Internship &amp; Compensation Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs text-muted">Role / Designation</p>
              <p className="font-medium text-ink">{internship.role}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Type &amp; Mode</p>
              <p className="font-medium text-ink">
                {internship.type} · {internship.mode}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Stipend</p>
              <p className="font-medium text-ink tabular-nums">
                {internship.stipendApplicable
                  ? formatCurrency(internship.stipendAmount?.toString())
                  : "Not Applicable"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Chargeable</p>
              <p className="font-medium text-ink tabular-nums">
                {internship.isChargeable
                  ? `Yes (${formatCurrency(internship.chargesAmount?.toString())})`
                  : "No"}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted">Duration</p>
              <p className="font-medium text-ink tabular-nums">
                {formatDate(internship.startDate)} –{" "}
                {formatDate(internship.endDate)} ({internship.durationDays} days /{" "}
                {internship.durationWeeks} weeks)
              </p>
            </div>
            {internship.documents.length > 0 ? (
              <div className="sm:col-span-2 pt-2 border-t border-hairline">
                <p className="text-xs text-muted mb-1.5">
                  Uploaded Offer Letter / Documents
                </p>
                <div className="flex flex-wrap gap-2">
                  {internship.documents.map((d) => (
                    <a
                      key={d.id}
                      href={`/api/documents/${d.id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-white px-3 py-1 font-heading text-xs font-bold text-[#7C3AED] hover:bg-[#FBBF24] hover:text-[#1E293B]"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {d.originalName}
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Company Information</CardTitle>
            <Link
              href={`/admin/companies/${internship.company.id}`}
              className="font-heading text-xs font-bold text-[#7C3AED] hover:underline"
            >
              Company Directory →
            </Link>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
            <div className="sm:col-span-2">
              <p className="text-xs text-muted">Company Name</p>
              <p className="font-medium text-ink">{internship.company.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Email</p>
              <p className="font-medium text-ink">{internship.company.email}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Phone</p>
              <p className="font-medium text-ink tabular-nums">{internship.company.phone}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Contact Person</p>
              <p className="font-medium text-ink">
                {internship.company.contactPerson ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Contact Person Phone</p>
              <p className="font-medium text-ink tabular-nums">
                {internship.company.contactPersonPhone ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Contact Person Email</p>
              <p className="font-medium text-ink">
                {internship.company.contactPersonEmail ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted">Website</p>
              <p className="font-medium text-ink truncate">
                {internship.company.website ?? "—"}
              </p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs text-muted">Address</p>
              <p className="font-medium text-ink">{internship.company.address}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Team Members ({internship.members.length} / 6)</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-hairline">
          {internship.members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 first:pt-0 last:pb-0 text-sm"
            >
              <div>
                <p className="font-medium text-ink">
                  {m.fullName}{" "}
                  {m.isLeader ? (
                    <span className="text-xs font-bold text-[#7C3AED]">(Leader)</span>
                  ) : null}
                </p>
                <p className="text-xs text-muted">
                  {m.enrollmentNo} · {m.email} · {m.semesterLabel} ·{" "}
                  {m.assignedRole}
                </p>
              </div>
              <Badge tone={getStatusBadgeTone(m.invitationStatus)}>
                {formatStatusLabel(m.invitationStatus)}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Verification Decision</CardTitle>
        </CardHeader>
        <CardContent>
          <InternshipVerificationActions
            internshipId={internship.id}
            currentRemarks={internship.adminRemarks}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Approval &amp; Audit History</CardTitle>
        </CardHeader>
        <CardContent>
          {auditHistory.length === 0 ? (
            <p className="text-sm text-muted">No audit entries yet.</p>
          ) : (
            <div className="divide-y divide-hairline">
              {auditHistory.map((log) => (
                <div
                  key={log.id}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <div>
                    <span className="font-semibold text-ink">
                      {log.action.replaceAll("_", " ")}
                    </span>{" "}
                    <span className="text-muted">
                      by {log.actor?.name ?? "System"} ({log.actor?.email ?? "—"})
                    </span>
                  </div>
                  <span className="text-dim tabular-nums">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
