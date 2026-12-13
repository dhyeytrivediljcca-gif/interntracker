import Link from "next/link";
import { Building2, Globe, Mail, MapPin, Phone, User } from "lucide-react";
import {
  Badge,
  formatStatusLabel,
  getStatusBadgeTone,
} from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { requireStudentPage } from "@/lib/permissions";
import { formatDate } from "@/lib/utils/format";
import { getStudentCurrentInternship } from "@/services/internship.service";

export const dynamic = "force-dynamic";

export default async function StudentCompanyPage() {
  const { profile } = await requireStudentPage();
  const internship = await getStudentCurrentInternship(profile.id);

  if (!internship) {
    return (
      <EmptyState
        icon={Building2}
        title="No Company Linked Yet"
        description="Register your internship to link or add your host organization details."
        action={
          <Link
            href="/student/internship"
            className="inline-flex h-9 items-center rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-[#1D4ED8]"
          >
            Register Internship
          </Link>
        }
      />
    );
  }

  const { company } = internship;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-[-0.02em] text-[#172033]">
          Company Details
        </h1>
        <p className="text-xs text-[#64748B] mt-0.5">
          Organization details linked to your internship registration.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12 items-stretch">
        <Card className="lg:col-span-8 h-full">
          <CardHeader className="flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>{company.name}</CardTitle>
              <p className="text-xs text-[#64748B] mt-0.5">
                Internship Role: {internship.role}
              </p>
            </div>
            <Badge dot tone={company.isVerified ? "success" : "neutral"}>
              {company.isVerified
                ? "Verified Organization"
                : "Pending Verification"}
            </Badge>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#64748B]">Address</p>
                <p className="text-[13px] font-medium text-[#172033]">{company.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Phone className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#64748B]">Phone Number</p>
                <p className="text-[13px] font-medium text-[#172033]">{company.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Mail className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#64748B]">Email</p>
                <p className="text-[13px] font-medium text-[#172033]">{company.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Globe className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#64748B]">Website</p>
                <p className="text-[13px] font-medium text-[#172033]">
                  {company.website ? (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#2563EB] hover:underline"
                    >
                      {company.website}
                    </a>
                  ) : (
                    "—"
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="h-4 w-4 text-[#64748B] mt-0.5 shrink-0" />
              <div>
                <p className="text-[11px] text-[#64748B]">Contact Person</p>
                <p className="text-[13px] font-medium text-[#172033]">
                  {company.contactPerson || "—"}
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] text-[#64748B]">Registration Date</p>
              <p className="text-[13px] font-medium text-[#172033]">
                {formatDate(company.registrationDate)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4 h-full">
          <CardHeader>
            <CardTitle>Linked Placement</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Internship Status</span>
              <Badge dot tone={getStatusBadgeTone(internship.status)}>
                {formatStatusLabel(internship.status)}
              </Badge>
            </div>
            <div>
              <p className="text-[#64748B]">Title</p>
              <p className="mt-0.5 text-sm font-medium text-[#172033]">
                {internship.title}
              </p>
            </div>
            <div>
              <p className="text-[#64748B]">Duration</p>
              <p className="mt-0.5 text-sm font-medium text-[#172033]">
                {formatDate(internship.startDate)} –{" "}
                {formatDate(internship.endDate)}
              </p>
            </div>
            <div className="pt-2 border-t border-[#E5E7EB]">
              <Link
                href="/student/internship"
                className="font-medium text-[#2563EB] hover:underline"
              >
                Open Internship Details →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
