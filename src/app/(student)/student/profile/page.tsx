"use client";

import { useEffect, useState } from "react";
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
import { Skeleton } from "@/components/ui/skeleton";
import {
  studentProfileSchema,
  type StudentProfileInput,
} from "@/lib/validations/profile";

interface AcademicYearOption {
  id: string;
  name: string;
  isDefault: boolean;
  semesters: Array<{ id: string; name: string; number: number }>;
}

export default function StudentProfilePage() {
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [academicLocked, setAcademicLocked] = useState(false);
  const [academicYears, setAcademicYears] = useState<AcademicYearOption[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StudentProfileInput>({
    resolver: zodResolver(studentProfileSchema),
  });

  const selectedYearId = watch("academicYearId");
  const availableSemesters =
    academicYears.find((y) => y.id === selectedYearId)?.semesters ?? [];

  useEffect(() => {
    fetch("/api/student/profile")
      .then((res) => res.json())
      .then((data) => {
        const years: AcademicYearOption[] = data.academicYears ?? [];
        setAcademicYears(years);
        const profile = data.profile;
        const defaultYear =
          years.find((y) => y.isDefault) ?? years[0] ?? undefined;
        setEmail(profile?.user?.email ?? "");
        setAcademicLocked(Boolean(profile?.isAcademicLocked));

        reset({
          name: profile?.user?.name ?? "",
          enrollmentNo: profile?.enrollmentNo ?? "",
          contactNumber: profile?.contactNumber ?? "",
          course: profile?.course ?? "B.Tech",
          department: profile?.department ?? "",
          academicYearId: profile?.academicYearId ?? defaultYear?.id ?? "",
          semesterId:
            profile?.semesterId ?? defaultYear?.semesters?.[0]?.id ?? "",
          profilePhotoUrl: profile?.profilePhotoUrl ?? "",
        });
      })
      .catch(() => toast.error("Failed to load profile."))
      .finally(() => setLoading(false));
  }, [reset]);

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

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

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
                  <Label htmlFor="enrollmentNo">Enrollment Number</Label>
                  <Input
                    id="enrollmentNo"
                    disabled={academicLocked}
                    placeholder="e.g. 2024CE001"
                    {...register("enrollmentNo")}
                  />
                  {errors.enrollmentNo ? (
                    <p className="text-xs text-[#DC3545]">
                      {errors.enrollmentNo.message}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="contactNumber">Contact Number</Label>
                  <Input
                    id="contactNumber"
                    placeholder="+91 98XXXXXXXX"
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
                  <Input
                    id="course"
                    disabled={academicLocked}
                    placeholder="e.g. B.Tech"
                    {...register("course")}
                  />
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
                    disabled={academicLocked}
                    placeholder="e.g. Computer Engineering"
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
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 ${
                  academicLocked
                    ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                    : "border-hairline bg-subtle text-muted"
                }`}
              >
                <Lock className="h-4 w-4 shrink-0 mt-0.5" />
                <span>
                  {academicLocked
                    ? "Your academic identifiers (Enrollment Number, Course, Department, Semester, Academic Year) are verified and locked. Contact an administrator if a correction is required."
                    : "Complete your enrollment number, course, department, academic year, and semester to unlock internship registration."}
                </span>
              </div>

              <div className="surface-inset rounded-xl p-3.5 space-y-2">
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
