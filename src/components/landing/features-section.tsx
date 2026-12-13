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
    icon: ClipboardCheck,
    title: "Student Internship Registration",
    description:
      "Students can register internships and submit company and internship details.",
  },
  {
    icon: Users,
    title: "Team Management",
    description:
      "Organize internship teams and manage team members with invitation confirmations.",
  },
  {
    icon: FileText,
    title: "Weekly Progress Reports",
    description:
      "Students can document tasks, activities, learnings, and weekly achievements.",
  },
  {
    icon: LayoutDashboard,
    title: "Administrative Dashboard",
    description:
      "Administrators can monitor student internship activities from one place.",
  },
  {
    icon: BarChart3,
    title: "Analytics and Monitoring",
    description:
      "View internship statistics, company-wise student information, and reporting status.",
  },
  {
    icon: Layers,
    title: "Centralized Management",
    description:
      "Keep internship information, documents, and audit history organized in a single platform.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-12 sm:py-16 bg-white border-y border-[#E5E7EB]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl mx-auto text-center space-y-2.5 mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Platform Capabilities
          </p>
          <h2 className="text-xl sm:text-3xl font-bold text-[#172033]">
            Everything You Need to Manage Internships.
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Purpose-built workflows for both college students and internship
            coordinators.
          </p>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delayMs={index * 60}>
                <div className="group h-full rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(23,32,51,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BFDBFE] hover:shadow-[0_10px_28px_-12px_rgba(37,99,235,0.22)]">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-[#172033]">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-[#64748B] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
