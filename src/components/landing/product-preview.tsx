"use client";

import { useState } from "react";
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
    <section className="py-12 sm:py-16 bg-[#F5F7FA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl mx-auto text-center space-y-2.5 mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Product Preview
          </p>
          <h2 className="text-xl sm:text-3xl font-bold text-[#172033]">
            One Platform. Complete Visibility.
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Explore the actual student and administrator interfaces inside
            InternTracker.
          </p>
        </Reveal>

        {/* Preview Switcher Tabs */}
        <div
          role="tablist"
          aria-label="Product interface previews"
          className="flex flex-wrap justify-center gap-2 mb-5"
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
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                  active
                    ? "border-[#2563EB] bg-[#2563EB] text-white shadow-xs"
                    : "border-[#E5E7EB] bg-white text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC]"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Browser Frame */}
        <Reveal>
          <div className="mx-auto max-w-4xl rounded-xl border border-[#E5E7EB] bg-white shadow-[0_14px_36px_-16px_rgba(23,32,51,0.12)] overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#E5E7EB]" />
              </div>
              <span className="rounded-md border border-[#E5E7EB] bg-white px-3 py-0.5 text-[11px] font-mono text-[#64748B]">
                interntracker{currentTab.path}
              </span>
              <span className="text-[11px] font-medium text-[#64748B] hidden sm:inline">
                {currentTab.label}
              </span>
            </div>

            <div className="p-5 sm:p-7 bg-[#F5F7FA] min-h-[340px]">
              {activeTab === "student-dashboard" ? (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#172033]">
                        Student Dashboard Overview
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Enrollment No · Current Semester · Academic Year
                        2026–2027
                      </p>
                    </div>
                    <span className="inline-flex h-8 items-center rounded-lg bg-[#2563EB] px-3 text-xs font-medium text-white w-fit">
                      Submit Weekly Report
                    </span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    {[
                      { label: "Internship Status", value: "Approved", tone: "text-[#16A36A]" },
                      { label: "Company & Role", value: "Software Intern", tone: "text-[#172033]" },
                      { label: "Reports Submitted", value: "Tracked", tone: "text-[#16A36A]" },
                      { label: "Reports Pending", value: "Monitored", tone: "text-[#2563EB]" },
                    ].map((card) => (
                      <div
                        key={card.label}
                        className="rounded-xl border border-[#E5E7EB] bg-white p-3.5"
                      >
                        <p className="text-[11px] text-[#64748B]">{card.label}</p>
                        <p className={`mt-1 text-sm font-semibold ${card.tone}`}>
                          {card.value}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2">
                      <p className="text-xs font-semibold text-[#172033]">
                        Internship Overview
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Displays internship title, host company, designation,
                        start/end dates, calculated weeks, and administrator
                        remarks.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2">
                      <p className="text-xs font-semibold text-[#172033]">
                        Recent Notifications
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Real-time notifications for internship approvals, team
                        invitations, and weekly report reviews.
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
                            ? "border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]"
                            : "border-[#E5E7EB] bg-white text-[#64748B]"
                        )}
                      >
                        {stepLabel}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-5 grid gap-4 sm:grid-cols-2 text-xs">
                    <div className="space-y-1">
                      <span className="text-[#64748B]">Compensation Controls</span>
                      <p className="font-medium text-[#172033]">
                        Independent Paid/Unpaid, Stipend Applicable (conditional
                        amount), and Chargeable (conditional fee amount)
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[#64748B]">Company Autocomplete</span>
                      <p className="font-medium text-[#172033]">
                        Links existing verified company records to prevent
                        duplicates
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[#64748B]">Team Coordination</span>
                      <p className="font-medium text-[#172033]">
                        Team Leader + up to 5 additional members (max 6 total)
                        with overlap checks
                      </p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[#64748B]">Document Upload</span>
                      <p className="font-medium text-[#172033]">
                        Secure private offer letter upload (PDF or Image)
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeTab === "weekly-reports" ? (
                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="sm:col-span-4 rounded-xl border border-[#E5E7EB] bg-white p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-[#172033]">
                      Auto-Calculated Weeks
                    </p>
                    {[
                      { week: "Week 1", status: "Approved", lock: true },
                      { week: "Week 2", status: "Submitted", lock: false },
                      { week: "Week 3", status: "Current", lock: false },
                    ].map((w) => (
                      <div
                        key={w.week}
                        className="flex items-center justify-between rounded-lg border border-[#E5E7EB] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[#172033]">
                          {w.week}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                          {w.lock ? <Lock className="h-3 w-3 text-[#16A36A]" /> : null}
                          {w.status}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="sm:col-span-8 rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-[#172033]">
                        Weekly Progress Report Editor
                      </p>
                      <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-medium text-[#2563EB]">
                        Offline Draft Sync
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 text-[#64748B]">
                      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-2.5">
                        Tasks Assigned
                      </div>
                      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-2.5">
                        Activities Performed
                      </div>
                      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-2.5">
                        Key Learnings
                      </div>
                      <div className="rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-2.5">
                        Supporting Attachment
                      </div>
                    </div>
                    <p className="text-[#64748B]">
                      Approved reports remain locked until explicitly reopened by
                      an administrator.
                    </p>
                  </div>
                </div>
              ) : null}

              {activeTab === "admin-dashboard" ? (
                <div className="space-y-4">
                  <div className="grid gap-2 sm:grid-cols-5 rounded-xl border border-[#E5E7EB] bg-white p-3 text-xs text-[#64748B]">
                    <span>Academic Year Filter</span>
                    <span>Semester Filter</span>
                    <span>Department Filter</span>
                    <span>Company Filter</span>
                    <span>Status Filter</span>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-4">
                    {[
                      "Registered Students",
                      "Active Internships",
                      "Pending Approvals",
                      "Unique Companies",
                    ].map((kpi) => (
                      <div
                        key={kpi}
                        className="rounded-xl border border-[#E5E7EB] bg-white p-3.5"
                      >
                        <p className="text-[11px] text-[#64748B]">{kpi}</p>
                        <p className="mt-1 text-sm font-semibold text-[#172033]">
                          Live DB Query
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-[#172033]">
                      <Building2 className="h-4 w-4 text-[#2563EB]" />
                      <span>
                        Includes Student Directory, Company Drilldowns, Team
                        Directory, Weekly Report Review, and Audit Logs
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[#16A36A] font-medium shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Audit Trail Active
                    </span>
                  </div>
                </div>
              ) : null}

              {activeTab === "analytics" ? (
                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2">
                      <p className="text-xs font-semibold text-[#172033]">
                        Recharts Database Visualizations
                      </p>
                      <ul className="space-y-1 text-xs text-[#64748B]">
                        <li>• Paid vs Unpaid internship distribution</li>
                        <li>• Company-wise &amp; Semester-wise student charts</li>
                        <li>• Weekly report submission rate &amp; Stipend brackets</li>
                      </ul>
                    </div>
                    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#172033]">
                          Filtered CSV &amp; Excel Exports
                        </p>
                        <Download className="h-4 w-4 text-[#2563EB]" />
                      </div>
                      <p className="text-xs text-[#64748B]">
                        Download Student, Company-Wise, Semester-Wise,
                        Academic-Year, Paid/Unpaid, Chargeable, Weekly
                        Activity, and Completion reports with active filters
                        applied.
                      </p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
