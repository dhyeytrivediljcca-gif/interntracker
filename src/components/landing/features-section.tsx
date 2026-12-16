import {
  BarChart3,
  ClipboardCheck,
  FileText,
  Layers,
  LayoutDashboard,
  Users,
} from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const FEATURES = [
  {
    code: "01",
    icon: ClipboardCheck,
    title: "Student Internship Registration",
    description:
      "Students can register internships and submit company and internship details.",
  },
  {
    code: "02",
    icon: Users,
    title: "Team Management",
    description:
      "Organize internship teams and manage team members with invitation confirmations.",
  },
  {
    code: "03",
    icon: FileText,
    title: "Weekly Progress Reports",
    description:
      "Students can document tasks, activities, learnings, and weekly achievements.",
  },
  {
    code: "04",
    icon: LayoutDashboard,
    title: "Administrative Dashboard",
    description:
      "Administrators can monitor student internship activities from one place.",
  },
  {
    code: "05",
    icon: BarChart3,
    title: "Analytics and Monitoring",
    description:
      "View internship statistics, company-wise student information, and reporting status.",
  },
  {
    code: "06",
    icon: Layers,
    title: "Centralized Management",
    description:
      "Keep internship information, documents, and audit history organized in a single platform.",
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="py-12 sm:py-16 bg-surface border-y border-hairline"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl space-y-2 mb-8">
          <p className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#2563EB] dark:text-[#60A5FA]">
            Platform Capabilities
          </p>
          <h2 className="text-xl sm:text-[28px] font-semibold tracking-[-0.025em] text-ink">
            Everything You Need to Manage Internships.
          </h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Purpose-built workflows for both college students and internship
            coordinators.
          </p>
        </Reveal>

        {/* Precision Hairline Bento Grid */}
        <Reveal delayMs={60}>
          <div className="rounded-2xl border border-hairline bg-hairline grid gap-px sm:grid-cols-2 lg:grid-cols-3 overflow-hidden shadow-[var(--shadow-card)]">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group bg-surface p-5 sm:p-6 transition-colors duration-150 hover:bg-subtle"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-hairline bg-subtle text-[#2563EB] dark:text-[#60A5FA] transition-colors group-hover:border-[#BFDBFE] group-hover:bg-[#EFF6FF] dark:group-hover:border-[#3B82F6]/30 dark:group-hover:bg-[#2563EB]/15">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-[11px] text-dim group-hover:text-[#2563EB] dark:group-hover:text-[#60A5FA] transition-colors">
                      {feature.code}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-ink">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-muted leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
