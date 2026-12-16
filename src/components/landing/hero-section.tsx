import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Lock,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

export function HeroSection({ portalHref }: { portalHref: string | null }) {
  return (
    <section
      id="home"
      className="relative bg-surface border-b border-hairline overflow-hidden"
    >
      {/* Subtle masked architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 editorial-grid opacity-70 [mask-image:radial-gradient(ellipse_75%_70%_at_65%_25%,#000_40%,transparent_100%)]"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-5">
            <Reveal>
              <div className="inline-flex items-center gap-2 text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                <span>LJCCA · Academic Internship Platform</span>
              </div>
            </Reveal>

            <Reveal delayMs={50}>
              <h1 className="text-[28px] sm:text-[36px] lg:text-[42px] font-semibold tracking-[-0.03em] text-ink leading-[1.12]">
                Manage Internships. Track Progress. Build Careers.
              </h1>
            </Reveal>

            <Reveal delayMs={100}>
              <p className="text-sm sm:text-[15px] text-muted max-w-lg leading-relaxed">
                One unified platform for students and colleges to manage
                internships, collaborate with teams, submit weekly progress
                reports, and monitor internship activities.
              </p>
            </Reveal>

            <Reveal delayMs={150}>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
                <Link
                  href={portalHref ?? "/register"}
                  className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-[13px] font-medium text-white hover:bg-[#1D4ED8] transition-colors shadow-[0_1px_2px_rgba(9,9,11,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]"
                >
                  {portalHref ? "Open Your Portal" : "Get Started"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#features"
                  className="inline-flex h-11 sm:h-10 items-center justify-center rounded-lg border border-hairline bg-surface px-5 text-[13px] font-medium text-ink hover:bg-subtle hover:border-hairline-strong transition-colors"
                >
                  Explore Features
                </a>
              </div>
            </Reveal>

            {/* Concrete Capability Strip */}
            <Reveal delayMs={200}>
              <div className="pt-4 border-t border-hairline grid grid-cols-3 gap-4 max-w-lg">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    4-Step Filing
                  </p>
                  <p className="text-[11px] text-muted mt-0.5">
                    Role, company &amp; offer PDF
                  </p>
                </div>
                <div className="border-l border-hairline pl-4">
                  <p className="text-xs font-semibold text-ink">
                    Up to 6 / Team
                  </p>
                  <p className="text-[11px] text-muted mt-0.5">
                    Invite &amp; lock overlaps
                  </p>
                </div>
                <div className="border-l border-hairline pl-4">
                  <p className="text-xs font-semibold text-ink">
                    Weekly Audit
                  </p>
                  <p className="text-[11px] text-muted mt-0.5">
                    Drafts, review &amp; Excel
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right Framed Product Workspace Preview */}
          <Reveal delayMs={180} className="lg:col-span-6">
            <div className="rounded-2xl border border-hairline bg-canvas p-2 shadow-[var(--shadow-float)]">
              <div className="rounded-xl border border-hairline bg-surface overflow-hidden">
                {/* Compact Chrome Header */}
                <div className="flex items-center justify-between border-b border-hairline bg-subtle px-3.5 py-2">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-hairline-strong" />
                    <span className="h-2 w-2 rounded-full bg-hairline-strong" />
                    <span className="h-2 w-2 rounded-full bg-hairline-strong" />
                  </div>
                  <span className="text-[11px] font-mono text-muted truncate">
                    interntracker / student / dashboard
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#16A36A] dark:text-[#4ADE80]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A] dark:bg-[#4ADE80]" />
                    Live
                  </span>
                </div>

                {/* Inner Workspace Surface */}
                <div className="p-4 sm:p-5 space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-ink">
                        Student Internship Overview
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">
                        Academic Year 2026–2027 · Semester 8 · Team Leader
                      </p>
                    </div>
                    <span className="inline-flex h-7 items-center gap-1 rounded-md bg-[#2563EB] px-2.5 text-[11px] font-medium text-white shrink-0">
                      <FileText className="h-3 w-3" />
                      Weekly Report
                    </span>
                  </div>

                  {/* Clean 2x2 Key Status Modules */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-lg border border-hairline bg-subtle/70 p-3">
                      <div className="flex items-center justify-between text-[11px] text-muted">
                        <span>Registration</span>
                        <ClipboardList className="h-3.5 w-3.5 text-[#16A36A] dark:text-[#4ADE80]" />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-[#16A36A] dark:text-[#4ADE80]">
                        Approved
                      </p>
                    </div>
                    <div className="rounded-lg border border-hairline bg-subtle/70 p-3">
                      <div className="flex items-center justify-between text-[11px] text-muted">
                        <span>Host Organization</span>
                        <Building2 className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink truncate">
                        Verified Directory
                      </p>
                    </div>
                    <div className="rounded-lg border border-hairline bg-subtle/70 p-3">
                      <div className="flex items-center justify-between text-[11px] text-muted">
                        <span>Team Capacity</span>
                        <Users className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink">
                        Up to 6 Members
                      </p>
                    </div>
                    <div className="rounded-lg border border-hairline bg-subtle/70 p-3">
                      <div className="flex items-center justify-between text-[11px] text-muted">
                        <span>Week Cadence</span>
                        <Calendar className="h-3.5 w-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-ink">
                        Auto-Calculated
                      </p>
                    </div>
                  </div>

                  {/* Weekly Reporting Timeline */}
                  <div className="rounded-lg border border-hairline divide-y divide-hairline text-xs">
                    <div className="flex items-center justify-between px-3 py-2">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        <Lock className="h-3 w-3 text-[#16A36A] dark:text-[#4ADE80]" />
                        Week 1 Progress Log
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#BBF7D0] bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-medium text-[#16A36A] dark:border-[#22C55E]/30 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                        <CheckCircle2 className="h-2.5 w-2.5" />
                        Approved
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        <Clock className="h-3 w-3 text-[#2563EB] dark:text-[#60A5FA]" />
                        Week 2 Progress Log
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-medium text-[#2563EB] dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]">
                        Under Review
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-3 py-2 bg-subtle/70">
                      <span className="text-muted">
                        Week 3 · Local draft ready offline
                      </span>
                      <span className="text-[10.5px] font-mono text-[#2563EB] dark:text-[#60A5FA]">
                        Draft Sync
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
