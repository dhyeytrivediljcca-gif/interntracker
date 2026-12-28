import { cache } from "react";
import { Prisma } from "@prisma/client";
import { SITE_CONFIG } from "@/config/site";
import { prisma } from "@/lib/db/prisma";
import { normalizeCompanyName } from "@/lib/utils/company";
import { calculateInternshipDuration } from "@/lib/utils/week";
import type { InternshipRegistrationInput } from "@/lib/validations/internship";
import { logAudit } from "@/services/audit.service";
import { createNotification, notifyAllAdmins } from "@/services/notification.service";

const ACTIVE_INTERNSHIP_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REVISION_REQUIRED",
] as const;

const STUDENT_INTERNSHIP_INCLUDE = {
  company: true,
  academicYear: true,
  semester: true,
  leader: {
    include: { user: { select: { id: true, name: true, email: true } } },
  },
  members: {
    orderBy: [{ isLeader: "desc" }, { createdAt: "asc" }],
    include: {
      student: {
        include: { user: { select: { id: true, name: true, email: true } } },
      },
    },
  },
  documents: { orderBy: { createdAt: "desc" } },
  reviewedBy: {
    include: { user: { select: { name: true, email: true } } },
  },
} satisfies Prisma.InternshipInclude;

export const getStudentCurrentInternship = cache(
  async (studentProfileId: string) =>
    prisma.internship.findFirst({
      where: {
        status: { not: "REJECTED" },
        OR: [
          { studentId: studentProfileId },
          {
            members: {
              some: {
                studentId: studentProfileId,
                invitationStatus: "CONFIRMED",
              },
            },
          },
        ],
      },
      orderBy: { createdAt: "desc" },
      include: STUDENT_INTERNSHIP_INCLUDE,
    })
);

/** Latest rejected application led by this student, so they can read why and resubmit. */
export function getLatestRejectedInternship(studentProfileId: string) {
  return prisma.internship.findFirst({
    where: { studentId: studentProfileId, status: "REJECTED" },
    orderBy: { createdAt: "desc" },
    include: STUDENT_INTERNSHIP_INCLUDE,
  });
}

export async function registerOrUpdateInternship(params: {
  actorUserId: string;
  studentProfileId: string;
  input: InternshipRegistrationInput;
}) {
  const { actorUserId, studentProfileId, input } = params;

  const leaderProfile = await prisma.studentProfile.findUnique({
    where: { id: studentProfileId },
    include: {
      user: { select: { id: true, name: true, email: true } },
      semester: true,
      academicYear: true,
    },
  });

  if (!leaderProfile) {
    throw new Error("Student profile not found.");
  }
  if (
    !leaderProfile.enrollmentNo ||
    !leaderProfile.semesterId ||
    !leaderProfile.academicYearId
  ) {
    throw new Error(
      "Please complete your academic profile (Enrollment Number, Academic Year, and Semester) before registering an internship."
    );
  }

  const effectiveMembersInput =
    input.participationType === "SOLO" ? [] : input.members;
  const effectiveStipendApplicable =
    input.type === "PAID" ? input.stipendApplicable : false;

  // Ensure leader isn't duplicating self in additional members
  const leaderEmail = leaderProfile.user.email.toLowerCase();
  const leaderEnroll = leaderProfile.enrollmentNo.toUpperCase();
  for (const m of effectiveMembersInput) {
    if (
      m.email.toLowerCase() === leaderEmail ||
      m.enrollmentNo.toUpperCase() === leaderEnroll
    ) {
      throw new Error(
        "You are automatically included as the Team Leader. Do not add yourself to additional team members."
      );
    }
  }

  if (1 + effectiveMembersInput.length > SITE_CONFIG.maxTeamSize) {
    throw new Error(
      `Maximum team size is ${SITE_CONFIG.maxTeamSize} students including the team leader.`
    );
  }

  const startDate = new Date(input.startDate);
  const endDate = new Date(input.endDate);
  const { durationDays, durationWeeks } = calculateInternshipDuration(
    startDate,
    endDate
  );

  const result = await prisma.$transaction(async (tx) => {
    // 1. Check if updating an existing editable internship
    let existingInternship: { id: string; status: string; studentId: string } | null =
      null;
    if (input.internshipId) {
      existingInternship = await tx.internship.findUnique({
        where: { id: input.internshipId },
        select: { id: true, status: true, studentId: true },
      });
      if (!existingInternship || existingInternship.studentId !== studentProfileId) {
        throw new Error("Internship record not found or you are not the team leader.");
      }
      if (
        !["DRAFT", "REVISION_REQUIRED", "REJECTED"].includes(
          existingInternship.status
        )
      ) {
        throw new Error(
          `Cannot modify internship while status is ${existingInternship.status}.`
        );
      }
    }

    // 2. Ensure student is not already part of another active internship team
    const conflictingMembership = await tx.internshipMember.findFirst({
      where: {
        studentId: studentProfileId,
        invitationStatus: "CONFIRMED",
        internshipId: existingInternship ? { not: existingInternship.id } : undefined,
        internship: {
          status: { in: [...ACTIVE_INTERNSHIP_STATUSES] },
        },
      },
    });
    if (conflictingMembership) {
      throw new Error(
        "You are already a confirmed member of another active internship team."
      );
    }

    // 3. Resolve or create deduplicated Company
    const contactName = input.company.companyContactPerson?.trim() || null;
    const contactPhone = input.company.companyContactPersonPhone?.trim() || null;
    const contactEmail =
      input.company.companyContactPersonEmail?.trim().toLowerCase() || null;

    let companyId = input.company.companyId ?? null;
    if (companyId) {
      const found = await tx.company.findUnique({ where: { id: companyId } });
      if (!found) {
        companyId = null;
      } else if (contactName || contactPhone || contactEmail) {
        await tx.company.update({
          where: { id: found.id },
          data: {
            contactPerson: contactName ?? found.contactPerson,
            contactPersonPhone: contactPhone ?? found.contactPersonPhone,
            contactPersonEmail: contactEmail ?? found.contactPersonEmail,
          },
        });
      }
    }

    if (!companyId) {
      const normalized = normalizeCompanyName(input.company.companyName);
      const existingCompany = await tx.company.findUnique({
        where: { normalizedName: normalized },
      });
      if (existingCompany) {
        companyId = existingCompany.id;
        if (contactName || contactPhone || contactEmail) {
          await tx.company.update({
            where: { id: existingCompany.id },
            data: {
              contactPerson: contactName ?? existingCompany.contactPerson,
              contactPersonPhone:
                contactPhone ?? existingCompany.contactPersonPhone,
              contactPersonEmail:
                contactEmail ?? existingCompany.contactPersonEmail,
            },
          });
        }
      } else {
        const createdCompany = await tx.company.create({
          data: {
            name: input.company.companyName.trim(),
            normalizedName: normalized,
            registrationDate: input.company.companyRegistrationDate
              ? new Date(input.company.companyRegistrationDate)
              : null,
            address: input.company.companyAddress.trim(),
            phone: input.company.companyPhone.trim(),
            email: input.company.companyEmail.trim().toLowerCase(),
            website: input.company.companyWebsite?.trim() || null,
            contactPerson: contactName,
            contactPersonPhone: contactPhone,
            contactPersonEmail: contactEmail,
          },
        });
        companyId = createdCompany.id;
      }
    }

    // 4. Validate each invited member against active team conflicts & link existing StudentProfile
    const resolvedMembers: Array<{
      studentId: string | null;
      userId: string | null;
      fullName: string;
      enrollmentNo: string;
      email: string;
      semesterLabel: string;
      assignedRole: string;
    }> = [];

    for (const member of effectiveMembersInput) {
      const normalizedEmail = member.email.trim().toLowerCase();
      const normalizedEnrollment = member.enrollmentNo.trim().toUpperCase();

      const matchedStudent = await tx.studentProfile.findFirst({
        where: {
          OR: [
            { enrollmentNo: normalizedEnrollment },
            { user: { email: normalizedEmail } },
          ],
        },
        include: { user: { select: { id: true } } },
      });

      if (matchedStudent) {
        const otherActiveTeam = await tx.internshipMember.findFirst({
          where: {
            studentId: matchedStudent.id,
            invitationStatus: "CONFIRMED",
            internshipId: existingInternship
              ? { not: existingInternship.id }
              : undefined,
            internship: {
              status: { in: [...ACTIVE_INTERNSHIP_STATUSES] },
            },
          },
        });
        if (otherActiveTeam) {
          throw new Error(
            `${member.fullName} (${normalizedEnrollment}) is already part of another active internship team.`
          );
        }
      }

      resolvedMembers.push({
        studentId: matchedStudent?.id ?? null,
        userId: matchedStudent?.user.id ?? null,
        fullName: member.fullName.trim(),
        enrollmentNo: normalizedEnrollment,
        email: normalizedEmail,
        semesterLabel: member.semesterLabel.trim(),
        assignedRole: member.assignedRole.trim(),
      });
    }

    const nextStatus = input.action === "DRAFT" ? "DRAFT" : "SUBMITTED";
    const internshipData = {
      title: input.title.trim(),
      role: input.role.trim(),
      type: input.type,
      stipendApplicable: effectiveStipendApplicable,
      stipendAmount:
        effectiveStipendApplicable &&
        input.stipendAmount !== null &&
        input.stipendAmount !== undefined
          ? new Prisma.Decimal(input.stipendAmount)
          : null,
      isChargeable: input.isChargeable,
      chargesAmount:
        input.isChargeable && input.chargesAmount !== null && input.chargesAmount !== undefined
          ? new Prisma.Decimal(input.chargesAmount)
          : null,
      mode: input.mode,
      startDate,
      endDate,
      durationDays,
      durationWeeks,
      status: nextStatus as "DRAFT" | "SUBMITTED",
      studentId: studentProfileId,
      companyId,
      academicYearId: leaderProfile.academicYearId!,
      semesterId: leaderProfile.semesterId!,
      submittedAt: nextStatus === "SUBMITTED" ? new Date() : null,
    };

    const internship = existingInternship
      ? await tx.internship.update({
          where: { id: existingInternship.id },
          data: internshipData,
        })
      : await tx.internship.create({
          data: internshipData,
        });

    // Replace members atomically, remembering who had already accepted
    const confirmedBefore = new Map<string, Date | null>();
    if (existingInternship) {
      const previousMembers = await tx.internshipMember.findMany({
        where: {
          internshipId: internship.id,
          isLeader: false,
          invitationStatus: "CONFIRMED",
        },
        select: { email: true, enrollmentNo: true, respondedAt: true },
      });
      for (const m of previousMembers) {
        confirmedBefore.set(`${m.email}|${m.enrollmentNo}`, m.respondedAt);
      }
      await tx.internshipMember.deleteMany({
        where: { internshipId: internship.id },
      });
    }

    await tx.internshipMember.create({
      data: {
        internshipId: internship.id,
        studentId: leaderProfile.id,
        fullName: leaderProfile.user.name,
        enrollmentNo: leaderEnroll,
        email: leaderEmail,
        semesterLabel: leaderProfile.semester?.name ?? "Current Semester",
        assignedRole: "Team Leader",
        isLeader: true,
        invitationStatus: "CONFIRMED",
        respondedAt: new Date(),
      },
    });

    const newlyInvited: typeof resolvedMembers = [];
    for (const m of resolvedMembers) {
      const memberKey = `${m.email}|${m.enrollmentNo}`;
      const alreadyConfirmed = confirmedBefore.has(memberKey);
      if (!alreadyConfirmed) newlyInvited.push(m);
      await tx.internshipMember.create({
        data: {
          internshipId: internship.id,
          studentId: m.studentId,
          fullName: m.fullName,
          enrollmentNo: m.enrollmentNo,
          email: m.email,
          semesterLabel: m.semesterLabel,
          assignedRole: m.assignedRole,
          isLeader: false,
          invitationStatus: alreadyConfirmed ? "CONFIRMED" : "PENDING",
          respondedAt: confirmedBefore.get(memberKey) ?? null,
        },
      });
    }

    if (input.offerLetterDocumentId) {
      const attached = await tx.internshipDocument.updateMany({
        where: {
          id: input.offerLetterDocumentId,
          uploadedById: actorUserId,
        },
        data: { internshipId: internship.id },
      });
      if (attached.count > 0) {
        // Unlink the letter this one replaces
        await tx.internshipDocument.updateMany({
          where: {
            internshipId: internship.id,
            documentType: "OFFER_LETTER",
            id: { not: input.offerLetterDocumentId },
          },
          data: { internshipId: null },
        });
      }
    }

    return { internship, resolvedMembers, newlyInvited, nextStatus };
  });

  // Post-transaction notifications & audit
  await logAudit({
    actorId: actorUserId,
    action:
      result.nextStatus === "SUBMITTED"
        ? "INTERNSHIP_SUBMITTED"
        : "INTERNSHIP_DRAFT_SAVED",
    entityType: "Internship",
    entityId: result.internship.id,
    metadata: {
      title: result.internship.title,
      teamSize: 1 + result.resolvedMembers.length,
    },
  });

  for (const m of result.newlyInvited) {
    if (m.userId) {
      await createNotification({
        userId: m.userId,
        type: "TEAM_INVITATION",
        title: "Internship Team Invitation",
        message: `${leaderProfile.user.name} invited you to join the internship team for "${result.internship.title}" as ${m.assignedRole}.`,
        linkUrl: "/student/team",
      });
    }
  }

  if (result.nextStatus === "SUBMITTED") {
    await notifyAllAdmins({
      type: "INTERNSHIP_STATUS",
      title: "New Internship Registration Submitted",
      message: `${leaderProfile.user.name} (${leaderEnroll}) submitted an internship application for "${result.internship.title}".`,
      linkUrl: `/admin/internships/${result.internship.id}`,
    });
  }

  return result.internship;
}

export async function respondToTeamInvitation(params: {
  actorUserId: string;
  studentProfileId: string;
  memberId: string;
  decision: "CONFIRMED" | "DECLINED";
}) {
  const { actorUserId, studentProfileId, memberId, decision } = params;

  const updated = await prisma.$transaction(async (tx) => {
    const member = await tx.internshipMember.findUnique({
      where: { id: memberId },
      include: {
        internship: {
          include: {
            leader: { include: { user: { select: { id: true, name: true } } } },
          },
        },
      },
    });

    if (!member || member.isLeader) {
      throw new Error("Invitation not found.");
    }

    const student = await tx.studentProfile.findUnique({
      where: { id: studentProfileId },
      include: { user: { select: { email: true, name: true } } },
    });

    const matchesStudent =
      member.studentId === studentProfileId ||
      (student?.user.email &&
        member.email.toLowerCase() === student.user.email.toLowerCase()) ||
      (student?.enrollmentNo &&
        member.enrollmentNo.toUpperCase() === student.enrollmentNo.toUpperCase());

    if (!matchesStudent) {
      throw new Error("You are not authorized to respond to this invitation.");
    }

    if (decision === "CONFIRMED") {
      const existingActive = await tx.internshipMember.findFirst({
        where: {
          studentId: studentProfileId,
          invitationStatus: "CONFIRMED",
          internshipId: { not: member.internshipId },
          internship: {
            status: { in: [...ACTIVE_INTERNSHIP_STATUSES] },
          },
        },
      });
      if (existingActive) {
        throw new Error(
          "You are already confirmed in another active internship team."
        );
      }
    }

    const saved = await tx.internshipMember.update({
      where: { id: member.id },
      data: {
        studentId: studentProfileId,
        invitationStatus: decision,
        respondedAt: new Date(),
      },
    });

    return { saved, member, studentName: student?.user.name ?? member.fullName };
  });

  await createNotification({
    userId: updated.member.internship.leader.user.id,
    type: "TEAM_INVITATION",
    title:
      decision === "CONFIRMED"
        ? "Team Invitation Accepted"
        : "Team Invitation Declined",
    message: `${updated.studentName} has ${decision === "CONFIRMED" ? "accepted" : "declined"} your invitation for "${updated.member.internship.title}".`,
    linkUrl: "/student/team",
  });

  await logAudit({
    actorId: actorUserId,
    action: `TEAM_INVITATION_${decision}`,
    entityType: "InternshipMember",
    entityId: memberId,
  });

  return updated.saved;
}
