import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

export function HeroSection({ portalHref }: { portalHref: string | null }) {
  return (
    <section
      id="home"
      className="relative bg-white aura-canvas border-b border-[#E5E7EB] overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16">
        <div className="max-w-2xl mx-auto text-center space-y-4">
          <Reveal>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-[11px] font-medium text-[#2563EB] shadow-[0_1px_2px_rgba(37,99,235,0.08)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Built for Modern Academic Internship Management
            </div>
          </Reveal>

          <Reveal delayMs={60}>
            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] text-[#172033] leading-[1.12]">
              Manage Internships.{" "}
              <span className="text-[#2563EB]">Track Progress.</span>{" "}
              Build Careers.
            </h1>
          </Reveal>

          <Reveal delayMs={120}>
            <p className="text-sm sm:text-[15px] text-[#64748B] max-w-xl mx-auto leading-relaxed">
              One unified platform for students and colleges to manage
              internships, collaborate with teams, submit weekly progress
              reports, and monitor internship activities.
            </p>
          </Reveal>

          <Reveal delayMs={180}>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
              <Link
                href={portalHref ?? "/register"}
                className="w-full sm:w-auto inline-flex h-9 sm:h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-xs sm:text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors shadow-xs"
              >
                {portalHref ? "Open Your Portal" : "Get Started"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#features"
                className="w-full sm:w-auto inline-flex h-9 sm:h-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-5 text-xs sm:text-sm font-medium text-[#172033] hover:bg-[#F5F7FA] transition-colors"
              >
                Explore Features
              </a>
            </div>
          </Reveal>
        </div>

        {/* Browser Window Mockup showcasing the real Student Dashboard interface */}
        <Reveal delayMs={240} className="mt-8 sm:mt-10 relative">
          <div className="mx-auto max-w-4xl rounded-xl border border-[#E5E7EB] bg-[#F5F7FA] shadow-[0_14px_36px_-14px_rgba(23,32,51,0.1)] overflow-hidden">
            {/* Browser Chrome */}
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-white px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
              </div>
              <div className="rounded-md border border-[#E5E7EB] bg-[#F5F7FA] px-3 py-1 text-[11px] font-mono text-[#64748B] truncate max-w-[240px] sm:max-w-xs">
                interntracker / student / dashboard
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-medium text-[#16A36A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16A36A]" />
                Live Portal
              </span>
            </div>

            {/* App Interface Preview */}
            <div className="grid lg:grid-cols-12 bg-[#F5F7FA]">
              {/* Left Sidebar inside mockup */}
              <div className="hidden lg:flex lg:col-span-3 flex-col border-r border-[#E5E7EB] bg-white p-4 space-y-1">
                <p className="px-2.5 pb-2 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Student Portal
                </p>
                {[
                  { label: "Overview", active: true },
                  { label: "My Profile", active: false },
                  { label: "My Internship", active: false },
                  { label: "Company Details", active: false },
                  { label: "My Team", active: false },
                  { label: "Weekly Reports", active: false },
                  { label: "Report History", active: false },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg px-3 py-2 text-xs font-medium ${
                      item.active
                        ? "bg-[#EFF6FF] text-[#2563EB]"
                        : "text-[#64748B]"
                    }`}
                  >
                    {item.label}
                  </div>
                ))}
              </div>

              {/* Main Student Workspace inside mockup */}
              <div className="lg:col-span-9 p-4 sm:p-6 space-y-4 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4">
                  <div>
                    <p className="text-sm sm:text-base font-semibold text-[#172033]">
                      Student Internship Overview
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Academic Year 2026–2027 · Semester 8 · Team Leader
                    </p>
                  </div>
                  <div className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 text-xs font-medium text-white w-fit">
                    <FileText className="h-3.5 w-3.5" />
                    Submit Weekly Report
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#64748B]">
                        Internship Status
                      </span>
                      <ClipboardList className="h-3.5 w-3.5 text-[#16A36A]" />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#16A36A]">
                      Approved
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#64748B]">
                        Host Company
                      </span>
                      <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#172033] truncate">
                      Verified Org
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#64748B]">
                        Team Size
                      </span>
                      <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#172033]">
                      Up to 6
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#64748B]">
                        Weekly Log
                      </span>
                      <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#172033]">
                      Week Active
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#172033]">
                        Registration Summary
                      </p>
                      <span className="rounded-full bg-[#ECFDF5] border border-[#BBF7D0] px-2 py-0.5 text-[10px] font-medium text-[#16A36A]">
                        Approved
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs text-[#64748B]">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-[#2563EB]" />
                        <span>Auto-calculated weekly reporting schedule</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#16A36A]" />
                        <span>Offer letter &amp; company verification tracked</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#172033]">
                        Weekly Progress Workflow
                      </p>
                      <span className="rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-2 py-0.5 text-[10px] font-medium text-[#2563EB]">
                        Draft / Submit
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs text-[#64748B]">
                      <p>
                        Document assigned tasks, daily activities, and key
                        learnings each week with faculty feedback history.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle floating status pills on large screens */}
          <div className="hidden xl:flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-[0_12px_28px_-10px_rgba(23,32,51,0.14)] absolute -left-2 bottom-10">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#16A36A]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <div className="text-left">
              <p className="text-xs font-semibold text-[#172033]">
                Weekly Report Approved
              </p>
              <p className="text-[11px] text-[#64748B]">
                Faculty feedback recorded
              </p>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-2.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2.5 shadow-[0_12px_28px_-10px_rgba(23,32,51,0.14)] absolute -right-2 top-24">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
              <Users className="h-4 w-4" />
            </span>
            <div className="text-left">
              <p className="text-xs font-semibold text-[#172033]">
                Team Invitations Active
              </p>
              <p className="text-[11px] text-[#64748B]">
                Max 6 members per team
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
