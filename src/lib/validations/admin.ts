import { z } from "zod";

export const internshipReviewSchema = z
  .object({
    decision: z.enum([
      "UNDER_REVIEW",
      "APPROVED",
      "REJECTED",
      "REVISION_REQUIRED",
      "COMPLETED",
    ]),
    remarks: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (
      (data.decision === "REJECTED" || data.decision === "REVISION_REQUIRED") &&
      (!data.remarks || data.remarks.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please provide clear feedback/reason (at least 5 characters)",
        path: ["remarks"],
      });
    }
  });

export const weeklyReportReviewSchema = z
  .object({
    action: z.enum(["UNDER_REVIEW", "APPROVED", "REVISION_REQUIRED", "REOPEN"]),
    comment: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (
      (data.action === "REVISION_REQUIRED" || data.action === "REOPEN") &&
      (!data.comment || data.comment.trim().length < 5)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter feedback explaining the revision or reopening",
        path: ["comment"],
      });
    }
  });

export const academicYearSchema = z
  .object({
    name: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{4}$/, "Academic year format must be YYYY-YYYY (e.g. 2026-2027)"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    isActive: z.boolean().default(false),
    isDefault: z.boolean().default(false),
  })
  .refine((data) => new Date(data.endDate) > new Date(data.startDate), {
    message: "End date must be after start date",
    path: ["endDate"],
  });

export const semesterSchema = z.object({
  academicYearId: z.string().min(1, "Academic year is required"),
  name: z.string().trim().min(2, "Semester name is required").max(60),
  number: z.coerce.number().int().min(1).max(12),
  isActive: z.boolean().default(true),
});

export const createAdminSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z
    .string()
    .min(8)
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, "Include letters and numbers"),
  role: z.enum(["ADMIN", "SUPER_ADMIN"]),
  employeeCode: z.string().trim().max(40).optional().or(z.literal("")),
  department: z.string().trim().max(100).optional().or(z.literal("")),
  designation: z.string().trim().max(100).optional().or(z.literal("")),
});

export type InternshipReviewInput = z.infer<typeof internshipReviewSchema>;
export type WeeklyReportReviewInput = z.infer<typeof weeklyReportReviewSchema>;
export type AcademicYearInput = z.infer<typeof academicYearSchema>;
export type SemesterInput = z.infer<typeof semesterSchema>;
export type CreateAdminInput = z.infer<typeof createAdminSchema>;
