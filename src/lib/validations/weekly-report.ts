import { z } from "zod";

const MIN_SECTION_LENGTH = 10;

export const weeklyReportSchema = z
  .object({
    internshipId: z.string().min(1, "Internship is required"),
    weekNumber: z.coerce
      .number()
      .int()
      .min(1, "Week number must be at least 1"),
    tasksAssigned: z.string().trim().max(4000),
    activitiesPerformed: z.string().trim().max(5000),
    keyLearnings: z.string().trim().max(4000),
    additionalRemarks: z.string().trim().max(2000).optional().or(z.literal("")),
    attachmentDocumentId: z.string().optional().nullable(),
    action: z.enum(["DRAFT", "SUBMITTED"]).default("SUBMITTED"),
  })
  .superRefine((data, ctx) => {
    // Drafts may be incomplete; only a submitted report needs every section
    if (data.action === "DRAFT") return;

    const required = [
      ["tasksAssigned", "Please describe the tasks assigned"],
      ["activitiesPerformed", "Please describe the activities performed"],
      ["keyLearnings", "Please summarize key learnings"],
    ] as const;
    for (const [field, message] of required) {
      if (data[field].length < MIN_SECTION_LENGTH) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${message} (at least ${MIN_SECTION_LENGTH} characters)`,
          path: [field],
        });
      }
    }
  });

export type WeeklyReportInput = z.infer<typeof weeklyReportSchema>;
