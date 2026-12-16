"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  LayoutDashboard,
  Lock,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils/cn";

type PreviewTabId =
  | "student-dashboard"
  | "internship-info"
  | "weekly-reports"
  | "admin-dashboard"
  | "analytics";

const TABS: Array<{
  id: PreviewTabId;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "student-dashboard",
    label: "Student Dashboard",
    path: "/student/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "internship-info",
    label: "Internship Registration",
    path: "/student/internship",
    icon: ClipboardList,
  },
  {
    id: "weekly-reports",
    label: "Weekly Reporting",
    path: "/student/weekly-reports",
    icon: FileText,
  },
  {
    id: "admin-dashboard",
    label: "Admin Dashboard",
    path: "/admin/dashboard",
    icon: Users,
  },
  {
    id: "analytics",
    label: "Analytics & Exports",
    path: "/admin/analytics",
    icon: BarChart3,
  },
];

export function ProductPreviewSection() {
  const [activeTab, setActiveTab] = useState<PreviewTabId>("student-dashboard");
  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <section className="py-12 sm:py-16 bg-canvas">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
          <div className="max-w-xl space-y-2">
            <p className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#2563EB] dark:text-[#60A5FA]">
              Product Preview
            </p>
            <h2 className="text-xl sm:text-[28px] font-semibold tracking-[-0.025em] text-ink">
              One Platform. Complete Visibility.
            </h2>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">
              Explore the actual student and administrator interfaces inside
              InternTracker.
            </p>
          </div>
          <span className="font-mono text-[11px] text-muted hidden lg:inline">
            interntracker{currentTab.path}
          </span>
        </Reveal>

        {/* Scrollable / Responsive Segmented Tab Control */}
        <div
          data-lenis-prevent
          role="tablist"
          aria-label="Product interface previews"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 mb-4"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative inline-flex min-h-[40px] sm:min-h-0 shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-[#2563EB] text-white"
                    : "border-hairline bg-surface text-muted hover:text-ink hover:border-hairline-strong"
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="preview-active-tab"
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 rounded-[7px] bg-[#2563EB]"
                  />
                ) : null}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Framed Product Stage */}
        <Reveal>
          <div className="rounded-2xl border border-hairline bg-surface p-2 shadow-[var(--shadow-float)]">
            <div className="rounded-xl border border-hairline overflow-hidden">
              <div className="flex items-center justify-between border-b border-hairline bg-subtle px-4 py-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-hairline-strong" />
                  <span className="h-2 w-2 rounded-full bg-hairline-strong" />
                  <span className="h-2 w-2 rounded-full bg-hairline-strong" />
                </div>
                <span className="rounded-md border border-hairline bg-surface px-2.5 py-0.5 text-[11px] font-mono text-muted">
                  interntracker{currentTab.path}
                </span>
                <span className="text-[11px] font-medium text-muted hidden sm:inline">
                  {currentTab.label}
                </span>
              </div>

              <div className="p-4 sm:p-6 bg-canvas min-h-[300px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {activeTab === "student-dashboard" ? (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-hairline bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-ink">
                              Student Dashboard Overview
                            </p>
                            <p className="text-xs text-muted">
                              Enrollment No · Current Semester · Academic Year
                              2026–2027
                            </p>
                          </div>
                          <span className="inline-flex h-8 items-center rounded-lg bg-[#2563EB] px-3 text-xs font-medium text-white w-fit">
                            Submit Weekly Report
                          </span>
                        </div>
                        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                          {[
                            {
                              label: "Internship Status",
                              value: "Approved",
                              tone: "text-[#16A36A] dark:text-[#4ADE80]",
                            },
                            {
                              label: "Company & Role",
                              value: "Software Intern",
                              tone: "text-ink",
                            },
                            {
                              label: "Reports Submitted",
                              value: "Tracked",
                              tone: "text-[#16A36A] dark:text-[#4ADE80]",
                            },
                            {
                              label: "Reports Pending",
                              value: "Monitored",
                              tone: "text-[#2563EB] dark:text-[#60A5FA]",
                            },
                          ].map((card) => (
                            <div
                              key={card.label}
                              className="rounded-xl border border-hairline bg-surface p-3.5"
                            >
                              <p className="text-[11px] text-muted">
                                {card.label}
                              </p>
                              <p
                                className={`mt-1 text-sm font-semibold ${card.tone}`}
                              >
                                {card.value}
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="rounded-xl border border-hairline bg-surface p-4 space-y-1.5">
                            <p className="text-xs font-semibold text-ink">
                              Internship Overview
                            </p>
                            <p className="text-xs text-muted leading-relaxed">
                              Displays internship title, host company,
                              designation, start/end dates, calculated weeks,
                              and administrator remarks.
                            </p>
                          </div>
                          <div className="rounded-xl border border-hairline bg-surface p-4 space-y-1.5">
                            <p className="text-xs font-semibold text-ink">
                              Recent Notifications
                            </p>
                            <p className="text-xs text-muted leading-relaxed">
                              Real-time notifications for internship approvals,
                              team invitations, and weekly report reviews.
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {activeTab === "internship-info" ? (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {[
                            "1. Internship Info",
                            "2. Company Details",
                            "3. Team Members",
                            "4. Review & Submit",
                          ].map((stepLabel, idx) => (
                            <div
                              key={stepLabel}
                              className={cn(
                                "rounded-lg border px-3 py-2 text-xs font-medium",
                                idx === 0
                                  ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB] dark:border-[#3B82F6]/40 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]"
                                  : "border-hairline bg-surface text-muted"
                              )}
                            >
                              {stepLabel}
                            </div>
                          ))}
                        </div>
                        <div className="rounded-xl border border-hairline bg-surface p-5 grid gap-4 sm:grid-cols-2 text-xs">
                          <div className="space-y-1">
                            <span className="text-muted">
                              Compensation Controls
                            </span>
                            <p className="font-medium text-ink">
                              Independent Paid/Unpaid, Stipend Applicable
                              (conditional amount), and Chargeable (conditional
                              fee amount)
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-muted">
                              Company Autocomplete
                            </span>
                            <p className="font-medium text-ink">
                              Links existing verified company records to prevent
                              duplicates
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-muted">
                              Team Coordination
                            </span>
                            <p className="font-medium text-ink">
                              Team Leader + up to 5 additional members (max 6
                              total) with overlap checks
                            </p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-muted">
                              Document Upload
                            </span>
                            <p className="font-medium text-ink">
                              Secure private offer letter upload (PDF or Image)
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : null}

                    {activeTab === "weekly-reports" ? (
                      <div className="grid gap-4 sm:grid-cols-12">
                        <div className="sm:col-span-4 rounded-xl border border-hairline bg-surface p-3.5 space-y-2">
                          <p className="text-xs font-semibold text-ink">
                            Auto-Calculated Weeks
                          </p>
                          {[
                            { week: "Week 1", status: "Approved", lock: true },
                            {
                              week: "Week 2",
                              status: "Submitted",
                              lock: false,
                            },
                            { week: "Week 3", status: "Current", lock: false },
                          ].map((w) => (
                            <div
                              key={w.week}
                              className="flex items-center justify-between rounded-lg border border-hairline px-3 py-2 text-xs"
                            >
                              <span className="font-medium text-ink">
                                {w.week}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] text-muted">
                                {w.lock ? (
                                  <Lock className="h-3 w-3 text-[#16A36A] dark:text-[#4ADE80]" />
                                ) : null}
                                {w.status}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="sm:col-span-8 rounded-xl border border-hairline bg-surface p-4 space-y-3 text-xs">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-ink">
                              Weekly Progress Report Editor
                            </p>
                            <span className="rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA]">
                              Offline Draft Sync
                            </span>
                          </div>
                          <div className="grid gap-2 sm:grid-cols-2 text-muted">
                            <div className="rounded-lg border border-hairline bg-subtle p-2.5">
                              Tasks Assigned
                            </div>
                            <div className="rounded-lg border border-hairline bg-subtle p-2.5">
                              Activities Performed
                            </div>
                            <div className="rounded-lg border border-hairline bg-subtle p-2.5">
                              Key Learnings
                            </div>
                            <div className="rounded-lg border border-hairline bg-subtle p-2.5">
                              Supporting Attachment
                            </div>
                          </div>
                          <p className="text-muted">
                            Approved reports remain locked until explicitly
                            reopened by an administrator.
                          </p>
                        </div>
                      </div>
                    ) : null}

                    {activeTab === "admin-dashboard" ? (
                      <div className="space-y-4">
                        <div className="grid gap-2 grid-cols-2 sm:grid-cols-5 rounded-xl border border-hairline bg-surface p-3 text-xs text-muted">
                          <span>Academic Year Filter</span>
                          <span>Semester Filter</span>
                          <span>Department Filter</span>
                          <span>Company Filter</span>
                          <span>Status Filter</span>
                        </div>
                        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4">
                          {[
                            "Registered Students",
                            "Active Internships",
                            "Pending Approvals",
                            "Unique Companies",
                          ].map((kpi) => (
                            <div
                              key={kpi}
                              className="rounded-xl border border-hairline bg-surface p-3.5"
                            >
                              <p className="text-[11px] text-muted">
                                {kpi}
                              </p>
                              <p className="mt-1 text-sm font-semibold text-ink">
                                Live DB Query
                              </p>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-xl border border-hairline bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2 text-ink">
                            <Building2 className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0" />
                            <span>
                              Includes Student Directory, Company Drilldowns,
                              Team Directory, Weekly Report Review, and Audit
                              Logs
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-[#16A36A] dark:text-[#4ADE80] font-medium shrink-0">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Audit Trail Active
                          </span>
                        </div>
                      </div>
                    ) : null}

                    {activeTab === "analytics" ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-hairline bg-surface p-4 space-y-2">
                          <p className="text-xs font-semibold text-ink">
                            Recharts Database Visualizations
                          </p>
                          <ul className="space-y-1 text-xs text-muted">
                            <li>• Paid vs Unpaid internship distribution</li>
                            <li>
                              • Company-wise &amp; Semester-wise student charts
                            </li>
                            <li>
                              • Weekly report submission rate &amp; Stipend
                              brackets
                            </li>
                          </ul>
                        </div>
                        <div className="rounded-xl border border-hairline bg-surface p-4 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-semibold text-ink">
                              Filtered CSV &amp; Excel Exports
                            </p>
                            <Download className="h-4 w-4 text-[#2563EB] dark:text-[#60A5FA]" />
                          </div>
                          <p className="text-xs text-muted">
                            Download Student, Company-Wise, Semester-Wise,
                            Academic-Year, Paid/Unpaid, Chargeable, Weekly
                            Activity, and Completion reports with active filters
                            applied.
                          </p>
                        </div>
                      </div>
                    ) : null}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
