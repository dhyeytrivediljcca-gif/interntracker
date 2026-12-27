"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  studentProfileSchema,
  type StudentProfileInput,
} from "@/lib/validations/profile";

export interface AcademicYearOption {
  id: string;
  name: string;
  isDefault: boolean;
  semesters: Array<{ id: string; name: string; number: number }>;
}

export interface StudentProfileInitialData {
  profile: {
    enrollmentNo: string | null;
    contactNumber: string | null;
    course: string | null;
    department: string | null;
    academicYearId: string | null;
    semesterId: string | null;
    profilePhotoUrl: string | null;
    isAcademicLocked: boolean;
    user: {
      name: string;
      email: string;
    };
  } | null;
  academicYears: AcademicYearOption[];
}

export function StudentProfileClient({
  initialData,
}: {
  initialData: StudentProfileInitialData;
}) {
  const { academicYears, profile } = initialData;
  const defaultYear =
    academicYears.find((y) => y.isDefault) ?? academicYears[0] ?? undefined;
  const email = profile?.user?.email ?? "";
  const academicLocked = Boolean(profile?.isAcademicLocked);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StudentProfileInput>({
    resolver: zodResolver(studentProfileSchema),
    defaultValues: {
      name: profile?.user?.name ?? "",
      enrollmentNo: profile?.enrollmentNo ?? "",
      contactNumber: profile?.contactNumber ?? "",
      course: "BCA",
      department: "Computer Application",
      academicYearId: profile?.academicYearId ?? defaultYear?.id ?? "",
      semesterId: profile?.semesterId ?? defaultYear?.semesters?.[0]?.id ?? "",
      profilePhotoUrl: profile?.profilePhotoUrl ?? "",
    },
  });

  const selectedYearId = watch("academicYearId");
  const availableSemesters =
    academicYears.find((y) => y.id === selectedYearId)?.semesters ?? [];

  const onSubmit = async (values: StudentProfileInput) => {
    const res = await fetch("/api/student/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to update profile");
      return;
    }
    toast.success("Profile saved successfully.");
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
          My Profile
        </h1>
        <p className="text-xs text-muted mt-0.5">
          Maintain your personal contact information and academic enrollment
          details.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        <Card className="lg:col-span-8 h-full">
          <CardHeader>
            <CardTitle>Student Information</CardTitle>
            <CardDescription>
              Enrollment numbers must be unique across the college.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" {...register("name")} />
                  {errors.name ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.name.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" value={email} disabled />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="enrollmentNo">Enrollment Number (10 Digits)</Label>
                  <Input
                    id="enrollmentNo"
                    inputMode="numeric"
                    maxLength={10}
                    disabled={academicLocked}
                    placeholder="Enter 10-digit enrollment number"
                    {...register("enrollmentNo", {
                      onChange: (e) => {
                        e.target.value = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 10);
                      },
                    })}
                  />
                  {errors.enrollmentNo ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.enrollmentNo.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contactNumber">
                    Contact Number (10 Digits, optional +91)
                  </Label>
                  <Input
                    id="contactNumber"
                    inputMode="tel"
                    maxLength={14}
                    placeholder="+91 9876543210 or 9876543210"
                    {...register("contactNumber")}
                  />
                  {errors.contactNumber ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.contactNumber.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="course">Course / Program</Label>
                  <Select
                    id="course"
                    disabled={academicLocked}
                    {...register("course")}
                  >
                    <option value="BCA">BCA</option>
                  </Select>
                  {errors.course ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.course.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    readOnly
                    className="bg-subtle cursor-not-allowed"
                    {...register("department")}
                  />
                  {errors.department ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.department.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="academicYearId">Academic Year</Label>
                  <Select
                    id="academicYearId"
                    disabled={academicLocked}
                    {...register("academicYearId", {
                      onChange: (e) => {
                        const year = academicYears.find(
                          (y) => y.id === e.target.value
                        );
                        setValue("semesterId", year?.semesters?.[0]?.id ?? "");
                      },
                    })}
                  >
                    <option value="">Select Academic Year</option>
                    {academicYears.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.name} {y.isDefault ? "(Default)" : ""}
                      </option>
                    ))}
                  </Select>
                  {errors.academicYearId ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.academicYearId.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="semesterId">Semester</Label>
                  <Select
                    id="semesterId"
                    disabled={academicLocked}
                    {...register("semesterId")}
                  >
                    <option value="">Select Semester</option>
                    {availableSemesters.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                  {errors.semesterId ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.semesterId.message}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profilePhotoUrl">
                  Profile Photo URL (Optional)
                </Label>
                <Input
                  id="profilePhotoUrl"
                  placeholder="https://..."
                  {...register("profilePhotoUrl")}
                />
                {errors.profilePhotoUrl ? (
                  <p className="text-xs text-[#DC3545]">
                    {errors.profilePhotoUrl.message}
                  </p>
                ) : null}
              </div>

              <div className="flex justify-end border-t border-hairline pt-4">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Save Profile
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4 h-full flex flex-col">
          <CardHeader>
            <CardTitle>Academic Record Status</CardTitle>
            <CardDescription>
              Identifier lock &amp; registration eligibility
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-between gap-4 text-xs">
            <div className="space-y-4">
              <div
                className={`flex items-start gap-2.5 rounded-[12px] border-2 p-3.5 ${
                  academicLocked
                    ? "border-[#1E293B] bg-[#F3E8FF] text-[#1E293B]"
                    : "border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]"
                }`}
              >
                <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {academicLocked
                    ? "Your academic identifiers (Enrollment Number, Course, Department, Semester, Academic Year) are verified and locked. Contact an administrator if a correction is required."
                    : "Complete your enrollment number, course, department, academic year, and semester to unlock internship registration."}
                </span>
              </div>

              <div className="rounded-[12px] border-2 border-[#E2E8F0] bg-[#FFFDF5] p-3.5 space-y-2">
                <p className="font-semibold text-ink">
                  Registration Checklist
                </p>
                <ul className="space-y-1 text-muted">
                  <li>• Unique college enrollment number</li>
                  <li>• Active academic year &amp; semester</li>
                  <li>• Valid contact phone number</li>
                </ul>
              </div>
            </div>

            <div className="space-y-1 border-t border-hairline pt-3">
              <p className="font-semibold text-ink">Account Email</p>
              <p className="text-muted font-mono break-all">{email}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
