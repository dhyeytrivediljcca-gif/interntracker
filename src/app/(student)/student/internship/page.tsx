import {
  InternshipWizard,
  type ExistingInternshipView,
} from "@/components/student/internship-wizard";
import { requireStudentPage } from "@/lib/permissions";
import {
  getLatestRejectedInternship,
  getStudentCurrentInternship,
} from "@/services/internship.service";

export const dynamic = "force-dynamic";

export default async function StudentInternshipPage() {
  const { user, profile } = await requireStudentPage();
  const internship =
    (await getStudentCurrentInternship(profile.id)) ??
    (await getLatestRejectedInternship(profile.id));

  const serialized: ExistingInternshipView | null = internship
    ? {
        id: internship.id,
        title: internship.title,
        role: internship.role,
        type: internship.type,
        stipendApplicable: internship.stipendApplicable,
        stipendAmount: internship.stipendAmount
          ? internship.stipendAmount.toString()
          : null,
        isChargeable: internship.isChargeable,
        chargesAmount: internship.chargesAmount
          ? internship.chargesAmount.toString()
          : null,
        mode: internship.mode,
        startDate: internship.startDate.toISOString(),
        endDate: internship.endDate.toISOString(),
        durationDays: internship.durationDays,
        durationWeeks: internship.durationWeeks,
        status: internship.status,
        adminRemarks: internship.adminRemarks,
        submittedAt: internship.submittedAt
          ? internship.submittedAt.toISOString()
          : null,
        company: {
          id: internship.company.id,
          name: internship.company.name,
          registrationDate: internship.company.registrationDate
            ? internship.company.registrationDate.toISOString()
            : null,
          address: internship.company.address,
          phone: internship.company.phone,
          email: internship.company.email,
          website: internship.company.website,
          contactPerson: internship.company.contactPerson,
          contactPersonPhone: internship.company.contactPersonPhone,
          contactPersonEmail: internship.company.contactPersonEmail,
        },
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
        documents: internship.documents.map((d) => ({
          id: d.id,
          originalName: d.originalName,
          documentType: d.documentType,
          mimeType: d.mimeType,
          sizeBytes: d.sizeBytes,
        })),
      }
    : null;

  return (
    <InternshipWizard
      student={{
        name: user.name,
        email: user.email,
        enrollmentNo: profile.enrollmentNo,
        semesterName: profile.semester?.name ?? null,
        academicYearName: profile.academicYear?.name ?? null,
      }}
      initialInternship={serialized}
      isLeader={!internship || internship.studentId === profile.id}
    />
  );
}
