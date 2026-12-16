"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { SITE_CONFIG } from "@/config/site";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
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
import { formatCurrency, formatDate } from "@/lib/utils/format";
import { calculateInternshipDuration } from "@/lib/utils/week";

interface CompanyOption {
  id: string;
  name: string;
  registrationDate: string | null;
  address: string;
  phone: string;
  email: string;
  website: string | null;
  contactPerson: string | null;
}

interface TeamMemberDraft {
  fullName: string;
  enrollmentNo: string;
  email: string;
  semesterLabel: string;
  assignedRole: string;
}

export interface ExistingInternshipView {
  id: string;
  title: string;
  role: string;
  type: "PAID" | "UNPAID";
  stipendApplicable: boolean;
  stipendAmount: string | number | null;
  isChargeable: boolean;
  chargesAmount: string | number | null;
  mode: "REMOTE" | "ONSITE" | "HYBRID";
  startDate: string;
  endDate: string;
  durationDays: number;
  durationWeeks: number;
  status: string;
  adminRemarks: string | null;
  submittedAt: string | null;
  company: CompanyOption;
  members: Array<{
    id: string;
    fullName: string;
    enrollmentNo: string;
    email: string;
    semesterLabel: string;
    assignedRole: string;
    isLeader: boolean;
    invitationStatus: string;
  }>;
  documents: Array<{
    id: string;
    originalName: string;
    documentType: string;
    mimeType: string;
    sizeBytes: number;
  }>;
}

export function InternshipWizard({
  student,
  initialInternship,
}: {
  student: {
    name: string;
    email: string;
    enrollmentNo: string | null;
    semesterName: string | null;
    academicYearName: string | null;
  };
  initialInternship: ExistingInternshipView | null;
}) {
  const canEditExisting =
    !initialInternship ||
    ["DRAFT", "REVISION_REQUIRED", "REJECTED"].includes(
      initialInternship.status
    );

  const [editing, setEditing] = useState(!initialInternship);
  const [submittedConfirmation, setSubmittedConfirmation] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [title, setTitle] = useState(initialInternship?.title ?? "");
  const [role, setRole] = useState(initialInternship?.role ?? "");
  const [type, setType] = useState<"PAID" | "UNPAID">(
    initialInternship?.type ?? "PAID"
  );
  const [stipendApplicable, setStipendApplicable] = useState<boolean>(
    initialInternship?.stipendApplicable ?? true
  );
  const [stipendAmount, setStipendAmount] = useState<string>(
    initialInternship?.stipendAmount ? String(initialInternship.stipendAmount) : ""
  );
  const [isChargeable, setIsChargeable] = useState<boolean>(
    initialInternship?.isChargeable ?? false
  );
  const [chargesAmount, setChargesAmount] = useState<string>(
    initialInternship?.chargesAmount ? String(initialInternship.chargesAmount) : ""
  );
  const [mode, setMode] = useState<"REMOTE" | "ONSITE" | "HYBRID">(
    initialInternship?.mode ?? "ONSITE"
  );
  const [startDate, setStartDate] = useState(
    initialInternship?.startDate
      ? initialInternship.startDate.slice(0, 10)
      : ""
  );
  const [endDate, setEndDate] = useState(
    initialInternship?.endDate ? initialInternship.endDate.slice(0, 10) : ""
  );
  const [offerLetterDoc, setOfferLetterDoc] = useState<{
    id: string;
    originalName: string;
  } | null>(() => {
    const found = initialInternship?.documents.find(
      (d) => d.documentType === "OFFER_LETTER"
    );
    return found ? { id: found.id, originalName: found.originalName } : null;
  });

  const [companySearch, setCompanySearch] = useState("");
  const [companyResults, setCompanyResults] = useState<CompanyOption[]>([]);
  const [companyId, setCompanyId] = useState<string | null>(
    initialInternship?.company.id ?? null
  );
  const [companyName, setCompanyName] = useState(
    initialInternship?.company.name ?? ""
  );
  const [companyRegistrationDate, setCompanyRegistrationDate] = useState(
    initialInternship?.company.registrationDate
      ? initialInternship.company.registrationDate.slice(0, 10)
      : ""
  );
  const [companyAddress, setCompanyAddress] = useState(
    initialInternship?.company.address ?? ""
  );
  const [companyPhone, setCompanyPhone] = useState(
    initialInternship?.company.phone ?? ""
  );
  const [companyEmail, setCompanyEmail] = useState(
    initialInternship?.company.email ?? ""
  );
  const [companyWebsite, setCompanyWebsite] = useState(
    initialInternship?.company.website ?? ""
  );
  const [companyContactPerson, setCompanyContactPerson] = useState(
    initialInternship?.company.contactPerson ?? ""
  );

  const [members, setMembers] = useState<TeamMemberDraft[]>(
    initialInternship?.members
      .filter((m) => !m.isLeader)
      .map((m) => ({
        fullName: m.fullName,
        enrollmentNo: m.enrollmentNo,
        email: m.email,
        semesterLabel: m.semesterLabel,
        assignedRole: m.assignedRole,
      })) ?? []
  );

  useEffect(() => {
    const query = companySearch.trim();
    if (!query) {
      const clearTimer = setTimeout(() => setCompanyResults([]), 0);
      return () => clearTimeout(clearTimer);
    }
    const timer = setTimeout(() => {
      fetch(`/api/companies/search?q=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((d) => setCompanyResults(d.companies ?? []))
        .catch(() => setCompanyResults([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [companySearch]);

  const computedDuration =
    startDate && endDate && new Date(endDate) >= new Date(startDate)
      ? calculateInternshipDuration(new Date(startDate), new Date(endDate))
      : null;

  const profileIncomplete =
    !student.enrollmentNo || !student.semesterName || !student.academicYearName;

  const handleOfferUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("documentType", "OFFER_LETTER");
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = (await res.json().catch(() => ({}))) as {
        document?: { id: string; originalName: string };
        error?: string;
      };
      if (!res.ok || !data.document) {
        toast.error(data.error ?? "Upload failed");
        return;
      }
      setOfferLetterDoc(data.document);
      toast.success("Offer letter uploaded securely.");
    } finally {
      setUploading(false);
    }
  };

  const selectExistingCompany = (company: CompanyOption) => {
    setCompanyId(company.id);
    setCompanyName(company.name);
    setCompanyRegistrationDate(
      company.registrationDate ? company.registrationDate.slice(0, 10) : ""
    );
    setCompanyAddress(company.address);
    setCompanyPhone(company.phone);
    setCompanyEmail(company.email);
    setCompanyWebsite(company.website ?? "");
    setCompanyContactPerson(company.contactPerson ?? "");
    setCompanySearch("");
    setCompanyResults([]);
    toast.success(`Linked existing company record: ${company.name}`);
  };

  const addTeamMember = () => {
    if (members.length >= SITE_CONFIG.maxAdditionalMembers) {
      toast.error(
        `Maximum team size is ${SITE_CONFIG.maxTeamSize} students including the team leader.`
      );
      return;
    }
    setMembers((prev) => [
      ...prev,
      {
        fullName: "",
        enrollmentNo: "",
        email: "",
        semesterLabel: student.semesterName ?? "Semester 8",
        assignedRole: "Developer",
      },
    ]);
  };

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 1) {
      if (title.trim().length < 3 || role.trim().length < 2) {
        toast.error("Please enter internship title and role.");
        return false;
      }
      if (!startDate || !endDate || new Date(endDate) < new Date(startDate)) {
        toast.error("Please enter valid start and end dates.");
        return false;
      }
      if (stipendApplicable && (!stipendAmount || Number(stipendAmount) <= 0)) {
        toast.error("Enter a stipend amount greater than 0.");
        return false;
      }
      if (isChargeable && (!chargesAmount || Number(chargesAmount) <= 0)) {
        toast.error("Enter internship charges greater than 0.");
        return false;
      }
    }
    if (targetStep === 2) {
      if (
        companyName.trim().length < 2 ||
        companyAddress.trim().length < 5 ||
        companyPhone.trim().length < 7 ||
        !companyEmail.includes("@")
      ) {
        toast.error(
          "Please provide complete company name, address, phone, and email."
        );
        return false;
      }
    }
    if (targetStep === 3) {
      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        if (
          !m.fullName.trim() ||
          !m.enrollmentNo.trim() ||
          !m.email.includes("@") ||
          !m.semesterLabel.trim() ||
          !m.assignedRole.trim()
        ) {
          toast.error(`Please complete all fields for Team Member #${i + 2}.`);
          return false;
        }
      }
    }
    return true;
  };

  const submitRegistration = async (action: "DRAFT" | "SUBMITTED") => {
    setSubmitting(true);
    try {
      const payload = {
        internshipId: initialInternship?.id,
        title,
        role,
        type,
        stipendApplicable,
        stipendAmount: stipendApplicable ? Number(stipendAmount) : null,
        isChargeable,
        chargesAmount: isChargeable ? Number(chargesAmount) : null,
        mode,
        startDate,
        endDate,
        offerLetterDocumentId: offerLetterDoc?.id ?? null,
        company: {
          companyId,
          companyName,
          companyRegistrationDate: companyRegistrationDate || null,
          companyAddress,
          companyPhone,
          companyEmail,
          companyWebsite,
          companyContactPerson,
        },
        members,
        action,
      };

      const res = await fetch("/api/student/internships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to save internship registration.");
        return;
      }

      if (action === "DRAFT") {
        toast.success("Internship draft saved.");
        window.location.reload();
      } else {
        setSubmittedConfirmation(true);
        setEditing(false);
        toast.success("Internship application submitted for review.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (profileIncomplete) {
    return (
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Complete Your Academic Profile First</CardTitle>
          <CardDescription>
            Before registering an internship, your enrollment number, academic
            year, and semester must be saved.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/student/profile"
            className="inline-flex h-10 items-center rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white hover:bg-[#1D4ED8]"
          >
            Go to My Profile
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (submittedConfirmation) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="py-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#16A36A] dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-semibold text-ink">
            Internship Application Submitted
          </h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Your registration for <strong>{title}</strong> at{" "}
            <strong>{companyName}</strong> has been submitted for college review.
            Any invited teammates have received notifications to confirm.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Button type="button" onClick={() => window.location.reload()}>
              View Registration Status
            </Button>
            <Link
              href="/student/dashboard"
              className="inline-flex h-11 sm:h-10 items-center rounded-lg border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:bg-subtle transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (initialInternship && !editing) {
    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
              My Internship Registration
            </h1>
            <p className="text-xs text-muted mt-0.5">
              Submitted details, verification status, and team overview.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Badge dot tone={getStatusBadgeTone(initialInternship.status)}>
              {formatStatusLabel(initialInternship.status)}
            </Badge>
            {canEditExisting ? (
              <Button type="button" size="sm" onClick={() => setEditing(true)}>
                Edit &amp; Resubmit
              </Button>
            ) : null}
          </div>
        </div>

        {initialInternship.adminRemarks ? (
          <div
            className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
              initialInternship.status === "REJECTED" ||
              initialInternship.status === "REVISION_REQUIRED"
                ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B] dark:border-[#EF4444]/30 dark:bg-[#DC3545]/15 dark:text-[#F87171]"
                : "border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
            }`}
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Administrator Feedback</p>
              <p className="mt-0.5">{initialInternship.adminRemarks}</p>
            </div>
          </div>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Internship Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs text-muted">Title</p>
                <p className="font-medium text-ink">{initialInternship.title}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Role</p>
                <p className="font-medium text-ink">{initialInternship.role}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Type &amp; Mode</p>
                <p className="font-medium text-ink">
                  {initialInternship.type} · {initialInternship.mode}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Stipend</p>
                <p className="font-medium text-ink tabular-nums">
                  {initialInternship.stipendApplicable
                    ? formatCurrency(initialInternship.stipendAmount)
                    : "Not Applicable"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Chargeable</p>
                <p className="font-medium text-ink tabular-nums">
                  {initialInternship.isChargeable
                    ? `Yes (${formatCurrency(initialInternship.chargesAmount)})`
                    : "No"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Duration</p>
                <p className="font-medium text-ink tabular-nums">
                  {formatDate(initialInternship.startDate)} –{" "}
                  {formatDate(initialInternship.endDate)} (
                  {initialInternship.durationWeeks} weeks)
                </p>
              </div>
              {initialInternship.documents.length > 0 ? (
                <div className="sm:col-span-2 pt-2 border-t border-hairline">
                  <p className="text-xs text-muted mb-1.5">Documents</p>
                  <div className="flex flex-wrap gap-2">
                    {initialInternship.documents.map((d) => (
                      <a
                        key={d.id}
                        href={`/api/documents/${d.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-[#2563EB] hover:bg-subtle dark:text-[#60A5FA]"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        {d.originalName}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="sm:col-span-2">
                <p className="text-xs text-muted">Company Name</p>
                <p className="font-medium text-ink">{initialInternship.company.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Email</p>
                <p className="font-medium text-ink">{initialInternship.company.email}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Phone</p>
                <p className="font-medium text-ink tabular-nums">{initialInternship.company.phone}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted">Address</p>
                <p className="font-medium text-ink">
                  {initialInternship.company.address}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>
              Team Members ({initialInternship.members.length} /{" "}
              {SITE_CONFIG.maxTeamSize})
            </CardTitle>
            <Link
              href="/student/team"
              className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
            >
              View Team Portal
            </Link>
          </CardHeader>
          <CardContent className="divide-y divide-hairline">
            {initialInternship.members.map((m) => (
              <div
                key={m.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 first:pt-0 last:pb-0 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">
                    {m.fullName}{" "}
                    {m.isLeader ? (
                      <span className="text-xs text-[#2563EB] dark:text-[#60A5FA]">(Leader)</span>
                    ) : null}
                  </p>
                  <p className="text-xs text-muted">
                    {m.enrollmentNo} · {m.email} · {m.assignedRole}
                  </p>
                </div>
                <Badge tone={getStatusBadgeTone(m.invitationStatus)}>
                  {formatStatusLabel(m.invitationStatus)}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.025em] text-ink">
            Internship Registration
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Complete all four steps to register your internship, company, and
            team.
          </p>
        </div>
        {initialInternship ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setEditing(false)}
          >
            Cancel Edit
          </Button>
        ) : null}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { num: 1, label: "Internship Info" },
          { num: 2, label: "Company Details" },
          { num: 3, label: "Team Members" },
          { num: 4, label: "Review & Submit" },
        ].map((item) => {
          const active = step === item.num;
          const completed = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                if (item.num < step || validateStep(step)) {
                  setStep(item.num as 1 | 2 | 3 | 4);
                }
              }}
              className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] dark:border-[#3B82F6]/60 dark:bg-[#2563EB]/15 dark:text-[#60A5FA] shadow-[var(--shadow-card)]"
                  : completed
                    ? "border-[#BBF7D0] bg-[#ECFDF5] text-[#16A36A] dark:border-[#22C55E]/30 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]"
                    : "border-hairline bg-surface text-muted hover:border-hairline-strong hover:text-ink"
              }`}
            >
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                  active
                    ? "bg-[#2563EB] text-white"
                    : completed
                      ? "bg-[#16A36A] text-white"
                      : "bg-subtle text-muted"
                }`}
              >
                {item.num}
              </span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <Card>
        <CardContent className="p-6 space-y-6">
          {step === 1 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Step 1 — Internship Information
                </h2>
                <p className="text-xs text-muted">
                  Enter role, compensation, mode, duration, and optional offer
                  letter.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Internship Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g. Cloud Platform Engineering"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="role">Role / Designation</Label>
                  <Input
                    id="role"
                    placeholder="e.g. Software Engineer Intern"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="type">Internship Type</Label>
                  <Select
                    id="type"
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value as "PAID" | "UNPAID")
                    }
                  >
                    <option value="PAID">Paid</option>
                    <option value="UNPAID">Unpaid</option>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="mode">Internship Mode</Label>
                  <Select
                    id="mode"
                    value={mode}
                    onChange={(e) =>
                      setMode(
                        e.target.value as "REMOTE" | "ONSITE" | "HYBRID"
                      )
                    }
                  >
                    <option value="ONSITE">On-site</option>
                    <option value="REMOTE">Remote</option>
                    <option value="HYBRID">Hybrid</option>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="stipendApplicable">Stipend Applicable?</Label>
                  <Select
                    id="stipendApplicable"
                    value={stipendApplicable ? "YES" : "NO"}
                    onChange={(e) =>
                      setStipendApplicable(e.target.value === "YES")
                    }
                  >
                    <option value="YES">Yes</option>
                    <option value="NO">No</option>
                  </Select>
                </div>

                {stipendApplicable ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="stipendAmount">
                      Monthly Stipend Amount (INR)
                    </Label>
                    <Input
                      id="stipendAmount"
                      type="number"
                      min="1"
                      placeholder="e.g. 25000"
                      value={stipendAmount}
                      onChange={(e) => setStipendAmount(e.target.value)}
                    />
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="isChargeable">Chargeable Internship?</Label>
                  <Select
                    id="isChargeable"
                    value={isChargeable ? "YES" : "NO"}
                    onChange={(e) => setIsChargeable(e.target.value === "YES")}
                  >
                    <option value="NO">No</option>
                    <option value="YES">Yes</option>
                  </Select>
                </div>

                {isChargeable ? (
                  <div className="space-y-1.5">
                    <Label htmlFor="chargesAmount">
                      Internship Charges Amount (INR)
                    </Label>
                    <Input
                      id="chargesAmount"
                      type="number"
                      min="1"
                      placeholder="e.g. 12000"
                      value={chargesAmount}
                      onChange={(e) => setChargesAmount(e.target.value)}
                    />
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="startDate">Start Date</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              {computedDuration ? (
                <div className="rounded-lg border border-hairline bg-subtle px-4 py-2.5 text-xs text-ink tabular-nums">
                  Calculated Duration:{" "}
                  <strong>
                    {computedDuration.durationDays} days (
                    {computedDuration.durationWeeks} weekly reporting periods)
                  </strong>
                </div>
              ) : null}

              <div className="space-y-2">
                <Label>Offer Letter Upload (Optional — PDF or Image, max 5MB)</Label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex h-11 sm:h-10 cursor-pointer items-center gap-2 rounded-lg border border-hairline bg-surface px-4 text-xs font-medium text-ink hover:bg-subtle transition-colors">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {offerLetterDoc ? "Replace Offer Letter" : "Upload Offer Letter"}
                    <input
                      type="file"
                      accept=".pdf,image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={handleOfferUpload}
                    />
                  </label>
                  {offerLetterDoc ? (
                    <span className="text-xs text-[#16A36A] dark:text-[#4ADE80] font-medium">
                      Attached: {offerLetterDoc.originalName}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Step 2 — Company Information
                </h2>
                <p className="text-xs text-muted">
                  Search existing college-verified companies first to avoid
                  duplicate entries, or add a new company.
                </p>
              </div>

              <div className="space-y-1.5 relative">
                <Label htmlFor="companySearch">
                  Search Existing Companies (Autocomplete)
                </Label>
                <div className="relative">
                  <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <Input
                    id="companySearch"
                    className="pl-9"
                    placeholder="Type company name or email..."
                    value={companySearch}
                    onChange={(e) => setCompanySearch(e.target.value)}
                  />
                </div>
                {companyResults.length > 0 ? (
                  <div
                    data-lenis-prevent
                    className="rounded-lg border border-hairline bg-surface shadow-[var(--shadow-float)] divide-y divide-hairline max-h-52 overflow-y-auto"
                  >
                    {companyResults.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectExistingCompany(c)}
                        className="w-full px-3 py-2.5 text-left hover:bg-subtle flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {c.name}
                          </p>
                          <p className="text-xs text-muted">
                            {c.email} · {c.address}
                          </p>
                        </div>
                        <Building2 className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                      </button>
                    ))}
                  </div>
                ) : null}
                {companyId ? (
                  <div className="flex items-center justify-between rounded-lg bg-[#EFF6FF] dark:bg-[#2563EB]/15 px-3 py-2 text-xs text-[#1D4ED8] dark:text-[#60A5FA]">
                    <span>Linked to existing company record.</span>
                    <button
                      type="button"
                      className="underline font-medium cursor-pointer"
                      onClick={() => setCompanyId(null)}
                    >
                      Enter a new company instead
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    value={companyName}
                    onChange={(e) => {
                      setCompanyId(null);
                      setCompanyName(e.target.value);
                    }}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyRegistrationDate">
                    Company Registration Date (Optional)
                  </Label>
                  <Input
                    id="companyRegistrationDate"
                    type="date"
                    value={companyRegistrationDate}
                    onChange={(e) => setCompanyRegistrationDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="companyAddress">Company Address</Label>
                  <Input
                    id="companyAddress"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyPhone">Company Phone Number</Label>
                  <Input
                    id="companyPhone"
                    value={companyPhone}
                    onChange={(e) => setCompanyPhone(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyEmail">Company Email</Label>
                  <Input
                    id="companyEmail"
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyWebsite">
                    Company Website (Optional)
                  </Label>
                  <Input
                    id="companyWebsite"
                    placeholder="https://..."
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="companyContactPerson">
                    Company Contact Person (Optional)
                  </Label>
                  <Input
                    id="companyContactPerson"
                    value={companyContactPerson}
                    onChange={(e) => setCompanyContactPerson(e.target.value)}
                  />
                </div>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-ink">
                    Step 3 — Team Information
                  </h2>
                  <p className="text-xs text-muted">
                    Maximum {SITE_CONFIG.maxTeamSize} students including you as
                    Team Leader. Invited members will receive a confirmation
                    request.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone="info">
                    <Users className="h-3.5 w-3.5 mr-1" />
                    {1 + members.length} / {SITE_CONFIG.maxTeamSize} Members
                  </Badge>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={members.length >= SITE_CONFIG.maxAdditionalMembers}
                    onClick={addTeamMember}
                  >
                    <Plus className="h-4 w-4" />
                    Add Member
                  </Button>
                </div>
              </div>

              <div className="rounded-lg border border-[#BFDBFE] bg-[#EFF6FF]/60 dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    1. {student.name} (You — Team Leader)
                  </p>
                  <Badge tone="success">Confirmed</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {student.enrollmentNo} · {student.email} ·{" "}
                  {student.semesterName}
                </p>
              </div>

              {members.length === 0 ? (
                <p className="text-xs text-muted rounded-lg border border-dashed border-hairline-strong p-4 text-center">
                  Individual internship selected. Click &ldquo;Add Member&rdquo;
                  above if you are collaborating with teammates (up to 5 more).
                </p>
              ) : (
                <div className="space-y-4">
                  {members.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-hairline bg-subtle/40 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-ink">
                          Team Member #{idx + 2}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            setMembers((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#DC3545] dark:text-[#F87171] hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <Input
                          placeholder="Full Name"
                          value={m.fullName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMembers((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, fullName: val } : item
                              )
                            );
                          }}
                        />
                        <Input
                          placeholder="Enrollment Number"
                          value={m.enrollmentNo}
                          onChange={(e) => {
                            const val = e.target.value.toUpperCase();
                            setMembers((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, enrollmentNo: val }
                                  : item
                              )
                            );
                          }}
                        />
                        <Input
                          type="email"
                          placeholder="Email Address"
                          value={m.email}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMembers((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, email: val } : item
                              )
                            );
                          }}
                        />
                        <Input
                          placeholder="Semester (e.g. Semester 8)"
                          value={m.semesterLabel}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMembers((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, semesterLabel: val }
                                  : item
                              )
                            );
                          }}
                        />
                        <Input
                          placeholder="Assigned Role (e.g. Backend Dev)"
                          value={m.assignedRole}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMembers((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, assignedRole: val }
                                  : item
                              )
                            );
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Step 4 — Review &amp; Submit
                </h2>
                <p className="text-xs text-muted">
                  Verify all entered details before submitting for college
                  approval.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 rounded-lg border border-hairline bg-subtle p-4 text-sm">
                <div>
                  <p className="text-xs text-muted">Internship Title</p>
                  <p className="font-medium text-ink">{title}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">Role &amp; Mode</p>
                  <p className="font-medium text-ink">
                    {role} ({mode})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Compensation</p>
                  <p className="font-medium text-ink tabular-nums">
                    {type} · Stipend:{" "}
                    {stipendApplicable
                      ? formatCurrency(stipendAmount)
                      : "None"}{" "}
                    · Chargeable:{" "}
                    {isChargeable ? formatCurrency(chargesAmount) : "No"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted">Duration</p>
                  <p className="font-medium text-ink tabular-nums">
                    {formatDate(startDate)} – {formatDate(endDate)} (
                    {computedDuration?.durationWeeks ?? 1} weeks)
                  </p>
                </div>
                <div className="sm:col-span-2 border-t border-hairline pt-3">
                  <p className="text-xs text-muted">Company</p>
                  <p className="font-medium text-ink">
                    {companyName} ({companyEmail} · {companyPhone})
                  </p>
                  <p className="text-xs text-muted">{companyAddress}</p>
                </div>
                <div className="sm:col-span-2 border-t border-hairline pt-3">
                  <p className="text-xs text-muted">
                    Team ({1 + members.length} students)
                  </p>
                  <ul className="mt-1 space-y-1 text-xs text-ink">
                    <li>
                      1. {student.name} ({student.enrollmentNo}) — Team Leader
                    </li>
                    {members.map((m, idx) => (
                      <li key={idx}>
                        {idx + 2}. {m.fullName} ({m.enrollmentNo}) —{" "}
                        {m.assignedRole}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-hairline pt-4">
            <div className="flex gap-2">
              {step > 1 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous
                </Button>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2 justify-end">
              {step === 4 ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    onClick={() => submitRegistration("DRAFT")}
                  >
                    Save as Draft
                  </Button>
                  <Button
                    type="button"
                    disabled={submitting}
                    onClick={() => submitRegistration("SUBMITTED")}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Internship"
                    )}
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  onClick={() => {
                    if (validateStep(step)) {
                      setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
                    }
                  }}
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
