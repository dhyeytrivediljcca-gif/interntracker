import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const STUDENT_BENEFITS = [
  "Easy internship registration with guided four-step validation",
  "Organized internship information, offer letters, and company records",
  "Team collaboration with invitations for up to 6 members per team",
  "Weekly progress reporting with draft saving and report history",
  "Better visibility into internship status and coordinator feedback",
];

const ADMIN_BENEFITS = [
  "Centralized student monitoring with search, filters, and pagination",
  "Company-wise student management and placement drilldowns",
  "Weekly report review with approval, revision, and reopen controls",
  "Internship status tracking backed by an administrative audit trail",
  "Database-driven analytics and filtered CSV or Excel export capabilities",
];

export function BenefitsSection({
  portalHref,
}: {
  portalHref: string | null;
}) {
  return (
    <section
      id="benefits"
      className="py-12 sm:py-16 bg-white border-y border-[#E5E7EB]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl mx-auto text-center space-y-2.5 mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Role-Focused Experience
          </p>
          <h2 className="text-xl sm:text-3xl font-bold text-[#172033]">
            Designed for Both Students and College Administrators.
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Two dedicated portals with server-enforced role permissions tailored
            to each workflow.
          </p>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* For Students */}
          <Reveal delayMs={60}>
            <div className="h-full rounded-xl border border-[#E5E7EB] bg-[#F5F7FA] p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#E5E7EB] px-2.5 py-1 text-[11px] font-semibold text-[#2563EB]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  For Students
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#172033]">
                    Stay Organized from Registration to Final Report
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#64748B]">
                    Submit accurate internship details, coordinate with your
                    team, and track every weekly milestone.
                  </p>
                </div>
                <ul className="space-y-2.5">
                  {STUDENT_BENEFITS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-[#172033]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  href={portalHref ?? "/register"}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs sm:text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors"
                >
                  {portalHref ? "Go to Portal" : "Register as Student"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* For Administrators */}
          <Reveal delayMs={120}>
            <div className="h-full rounded-xl border border-[#172033]/15 bg-[#172033] text-white p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#60A5FA]" />
                  For Administrators
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    Monitor Every Student, Company, and Report
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-slate-300">
                    Review internship applications, verify documents, inspect
                    weekly submissions, and export academic reports.
                  </p>
                </div>
                <ul className="space-y-2.5">
                  {ADMIN_BENEFITS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-100"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  href={portalHref ?? "/login"}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-4 text-xs sm:text-sm font-medium text-[#172033] hover:bg-slate-100 transition-colors"
                >
                  {portalHref ? "Open Admin Workspace" : "Admin Sign In"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
