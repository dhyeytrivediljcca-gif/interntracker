import { z } from "zod";

export const weeklyReportSchema = z.object({
  internshipId: z.string().min(1, "Internship is required"),
  weekNumber: z.coerce.number().int().min(1, "Week number must be at least 1"),
  tasksAssigned: z
    .string()
    .trim()
    .min(10, "Please describe the tasks assigned (at least 10 characters)")
    .max(4000),
  activitiesPerformed: z
    .string()
    .trim()
    .min(10, "Please describe the activities performed (at least 10 characters)")
    .max(5000),
  keyLearnings: z
    .string()
    .trim()
    .min(10, "Please summarize key learnings (at least 10 characters)")
    .max(4000),
  additionalRemarks: z.string().trim().max(2000).optional().or(z.literal("")),
  attachmentDocumentId: z.string().optional().nullable(),
  action: z.enum(["DRAFT", "SUBMITTED"]).default("SUBMITTED"),
});

export type WeeklyReportInput = z.infer<typeof weeklyReportSchema>;
