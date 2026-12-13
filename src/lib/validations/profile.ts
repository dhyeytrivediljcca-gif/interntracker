import { z } from "zod";

export const studentProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100),
  enrollmentNo: z
    .string()
    .trim()
    .toUpperCase()
    .min(3, "Enrollment number is required")
    .max(30, "Enrollment number is too long")
    .regex(/^[A-Z0-9-]+$/, "Use letters, numbers, and hyphens only"),
  contactNumber: z
    .string()
    .trim()
    .min(7, "Contact number is required")
    .max(20, "Contact number is too long")
    .regex(/^[+\d\s()-]+$/, "Enter a valid phone number"),
  course: z.string().trim().min(2, "Course/program is required").max(100),
  department: z.string().trim().min(2, "Department is required").max(100),
  semesterId: z.string().min(1, "Semester is required"),
  academicYearId: z.string().min(1, "Academic year is required"),
  profilePhotoUrl: z
    .string()
    .trim()
    .url("Must be a valid URL")
    .optional()
    .or(z.literal("")),
});

export type StudentProfileInput = z.infer<typeof studentProfileSchema>;
