import { z } from "zod";
import { SITE_CONFIG } from "@/config/site";
import {
  ENROLLMENT_NO_REGEX,
  PHONE_10_REGEX,
  isValidPhone10,
} from "./common";

export const teamMemberInputSchema = z.object({
  fullName: z.string().trim().min(2, "Member full name is required").max(100),
  enrollmentNo: z
    .string()
    .trim()
    .regex(
      ENROLLMENT_NO_REGEX,
      "Enrollment number must be exactly 10 digits"
    ),
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  semesterLabel: z.string().trim().min(1, "Semester is required").max(50),
  assignedRole: z.string().trim().min(2, "Assigned role is required").max(80),
});

export const companyInputSchema = z.object({
  companyId: z.string().optional().nullable(),
  companyName: z.string().trim().min(2, "Company name is required").max(150),
  companyRegistrationDate: z.string().optional().nullable(),
  companyAddress: z.string().trim().min(5, "Company address is required").max(300),
  companyPhone: z
    .string()
    .trim()
    .regex(
      PHONE_10_REGEX,
      "Enter a valid 10-digit company phone number (optional +91 prefix)"
    ),
  companyEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Valid company email is required"),
  companyWebsite: z
    .string()
    .trim()
    .url("Enter a valid website URL (including https://)")
    .optional()
    .or(z.literal("")),
  companyContactPerson: z.string().trim().max(100).optional().or(z.literal("")),
  companyContactPersonPhone: z
    .string()
    .trim()
    .refine(
      (val) => !val || isValidPhone10(val),
      "Enter a valid 10-digit phone number (optional +91 prefix)"
    )
    .optional()
    .or(z.literal("")),
  companyContactPersonEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email("Valid contact person email is required")
    .optional()
    .or(z.literal("")),
});

export const internshipRegistrationSchema = z
  .object({
    internshipId: z.string().optional(),
    participationType: z.enum(["SOLO", "TEAM"]).optional(),
    title: z.string().trim().min(3, "Internship title is required").max(150),
    role: z.string().trim().min(2, "Role/designation is required").max(120),
    type: z.enum(["PAID", "UNPAID"]),
    stipendApplicable: z.boolean(),
    stipendAmount: z.coerce.number().nonnegative().optional().nullable(),
    isChargeable: z.boolean(),
    chargesAmount: z.coerce.number().nonnegative().optional().nullable(),
    mode: z.enum(["REMOTE", "ONSITE", "HYBRID"]),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    offerLetterDocumentId: z.string().optional().nullable(),
    company: companyInputSchema,
    members: z
      .array(teamMemberInputSchema)
      .max(
        SITE_CONFIG.maxAdditionalMembers,
        `Maximum ${SITE_CONFIG.maxAdditionalMembers} additional team members allowed (6 total including team leader)`
      ),
    action: z.enum(["DRAFT", "SUBMITTED"]).default("SUBMITTED"),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Valid start date is required",
        path: ["startDate"],
      });
    }
    if (Number.isNaN(end.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Valid end date is required",
        path: ["endDate"],
      });
    }
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end < start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End date must be on or after start date",
        path: ["endDate"],
      });
    }
    if (data.type === "PAID" && data.stipendApplicable) {
      if (data.stipendAmount === null || data.stipendAmount === undefined || data.stipendAmount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Stipend amount must be greater than 0 when stipend is applicable",
          path: ["stipendAmount"],
        });
      }
    }
    if (data.participationType === "TEAM" && data.members.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Add at least 1 team member or select Solo Internship",
        path: ["members"],
      });
    }
    if (data.isChargeable) {
      if (data.chargesAmount === null || data.chargesAmount === undefined || data.chargesAmount <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Internship charges amount must be greater than 0 when chargeable",
          path: ["chargesAmount"],
        });
      }
    }

    const seenEmails = new Set<string>();
    const seenEnrollments = new Set<string>();
    data.members.forEach((member, idx) => {
      const emailKey = member.email.toLowerCase();
      const enrollKey = member.enrollmentNo.toUpperCase();
      if (seenEmails.has(emailKey)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Duplicate member email in team",
          path: ["members", idx, "email"],
        });
      }
      if (seenEnrollments.has(enrollKey)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Duplicate enrollment number in team",
          path: ["members", idx, "enrollmentNo"],
        });
      }
      seenEmails.add(emailKey);
      seenEnrollments.add(enrollKey);
    });
  });

export type InternshipRegistrationInput = z.infer<typeof internshipRegistrationSchema>;
export type TeamMemberInput = z.infer<typeof teamMemberInputSchema>;
export type CompanyInput = z.infer<typeof companyInputSchema>;
