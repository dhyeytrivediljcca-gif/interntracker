import { z } from "zod";
import { ENROLLMENT_NO_REGEX, PHONE_10_REGEX } from "./common";

export const studentProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100),
  enrollmentNo: z
    .string()
    .trim()
    .regex(ENROLLMENT_NO_REGEX, "Enrollment number must be exactly 10 digits"),
  contactNumber: z
    .string()
    .trim()
    .regex(
      PHONE_10_REGEX,
      "Enter a valid 10-digit phone number (optional +91 prefix)"
    ),
  course: z.enum(["BCA"], {
    message: "Only BCA is available for Course / Program",
  }),
  department: z.enum(["Computer Application"], {
    message: "Department is fixed to Computer Application",
  }),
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
