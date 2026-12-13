import {
  ReportHistoryClient,
  type ReportHistoryItem,
} from "@/components/student/report-history-client";
import { prisma } from "@/lib/db/prisma";
import { requireStudentPage } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function StudentReportHistoryPage() {
  const { profile } = await requireStudentPage();

  const reports = await prisma.weeklyReport.findMany({
    where: { studentId: profile.id },
    orderBy: [{ weekNumber: "desc" }, { createdAt: "desc" }],
    include: {
      internship: {
        include: { company: { select: { name: true } } },
      },
      feedbacks: {
        orderBy: { createdAt: "desc" },
        include: { admin: { include: { user: { select: { name: true } } } } },
      },
      documents: { select: { id: true, originalName: true } },
    },
  });

  const serialized: ReportHistoryItem[] = reports.map((r) => ({
    id: r.id,
    weekNumber: r.weekNumber,
    weekStartDate: r.weekStartDate.toISOString(),
    weekEndDate: r.weekEndDate.toISOString(),
    tasksAssigned: r.tasksAssigned,
    activitiesPerformed: r.activitiesPerformed,
    keyLearnings: r.keyLearnings,
    additionalRemarks: r.additionalRemarks,
    status: r.status,
    submittedAt: r.submittedAt ? r.submittedAt.toISOString() : null,
    internshipTitle: r.internship.title,
    companyName: r.internship.company.name,
    feedbacks: r.feedbacks.map((f) => ({
      id: f.id,
      comment: f.comment,
      decision: f.decision,
      createdAt: f.createdAt.toISOString(),
      adminName: f.admin.user.name,
    })),
    documents: r.documents,
  }));

  return <ReportHistoryClient reports={serialized} />;
}
