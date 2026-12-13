import { TeamClient } from "@/components/student/team-client";
import { prisma } from "@/lib/db/prisma";
import { requireStudentPage } from "@/lib/permissions";
import { getStudentCurrentInternship } from "@/services/internship.service";

export const dynamic = "force-dynamic";

export default async function StudentTeamPage() {
  const { user, profile } = await requireStudentPage();

  const [internship, pendingInvites] = await Promise.all([
    getStudentCurrentInternship(profile.id),
    prisma.internshipMember.findMany({
      where: {
        isLeader: false,
        invitationStatus: "PENDING",
        internship: { status: { not: "REJECTED" } },
        OR: [
          { studentId: profile.id },
          { email: user.email.toLowerCase() },
          ...(profile.enrollmentNo
            ? [{ enrollmentNo: profile.enrollmentNo }]
            : []),
        ],
      },
      include: {
        internship: {
          include: {
            company: { select: { name: true } },
            leader: { include: { user: { select: { name: true } } } },
          },
        },
      },
    }),
  ]);

  return (
    <TeamClient
      pendingInvites={pendingInvites.map((inv) => ({
        id: inv.id,
        assignedRole: inv.assignedRole,
        internship: {
          id: inv.internship.id,
          title: inv.internship.title,
          companyName: inv.internship.company.name,
          leaderName: inv.internship.leader.user.name,
        },
      }))}
      teamInfo={
        internship
          ? {
              internshipTitle: internship.title,
              companyName: internship.company.name,
              members: internship.members.map((m) => ({
                id: m.id,
                fullName: m.fullName,
                enrollmentNo: m.enrollmentNo,
                email: m.email,
                semesterLabel: m.semesterLabel,
                assignedRole: m.assignedRole,
                isLeader: m.isLeader,
                invitationStatus: m.invitationStatus,
              })),
            }
          : null
      }
    />
  );
}
