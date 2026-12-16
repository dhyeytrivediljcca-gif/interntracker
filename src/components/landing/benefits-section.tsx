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
      className="py-12 sm:py-16 bg-surface border-y border-hairline"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl space-y-2 mb-8">
          <p className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#2563EB] dark:text-[#60A5FA]">
            Role-Focused Experience
          </p>
          <h2 className="text-xl sm:text-[28px] font-semibold tracking-[-0.025em] text-ink">
            Designed for Both Students and College Administrators.
          </h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Two dedicated portals with server-enforced role permissions tailored
            to each workflow.
          </p>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* For Students */}
          <Reveal delayMs={60}>
            <div className="h-full rounded-2xl border border-hairline bg-subtle p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-[var(--shadow-card)]">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.06em] text-[#2563EB] dark:text-[#60A5FA]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>For Students</span>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-ink">
                    Stay Organized from Registration to Final Report
                  </h3>
                  <p className="mt-1 text-xs sm:text-[13px] text-muted leading-relaxed">
                    Submit accurate internship details, coordinate with your
                    team, and track every weekly milestone.
                  </p>
                </div>
                <ul className="divide-y divide-hairline">
                  {STUDENT_BENEFITS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 py-2.5 first:pt-1 last:pb-0 text-xs sm:text-[13px] text-ink"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#16A36A] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  href={portalHref ?? "/register"}
                  className="inline-flex h-11 sm:h-9 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-xs sm:text-[13px] font-medium text-white hover:bg-[#1D4ED8] transition-colors shadow-[0_1px_2px_rgba(9,9,11,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]"
                >
                  {portalHref ? "Go to Portal" : "Register as Student"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* For Administrators */}
          <Reveal delayMs={120}>
            <div className="cta-sapphire-banner h-full rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-[0.06em] text-[#2563EB] dark:text-[#60A5FA]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>For Administrators</span>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-foreground">
                    Monitor Every Student, Company, and Report
                  </h3>
                  <p className="mt-1 text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
                    Review internship applications, verify documents, inspect
                    weekly submissions, and export academic reports.
                  </p>
                </div>
                <ul className="divide-y divide-hairline">
                  {ADMIN_BENEFITS.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 py-2.5 first:pt-1 last:pb-0 text-xs sm:text-[13px] text-foreground"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#16A36A] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <Link
                  href={portalHref ?? "/login"}
                  className="inline-flex h-11 sm:h-9 items-center gap-2 rounded-lg border border-hairline-strong bg-surface/90 px-4 text-xs sm:text-[13px] font-medium text-foreground hover:bg-subtle dark:bg-white/5 dark:hover:bg-white/10 transition-colors"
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
