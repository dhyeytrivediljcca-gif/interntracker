import { ClipboardCheck, Eye, FileText } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const STEPS = [
  {
    number: "01",
    title: "Register",
    description:
      "Students create accounts and submit their internship information, company details, and team members.",
    icon: ClipboardCheck,
  },
  {
    number: "02",
    title: "Track",
    description:
      "Students manage internship details, collaborate with their teams, and submit weekly reports.",
    icon: FileText,
  },
  {
    number: "03",
    title: "Monitor",
    description:
      "Administrators review reports, verify registrations, track progress, and access internship analytics.",
    icon: Eye,
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-12 sm:py-16 bg-[#F5F7FA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl mx-auto text-center space-y-2.5 mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            How It Works
          </p>
          <h2 className="text-xl sm:text-3xl font-bold text-[#172033]">
            Simple Workflow. Better Internship Management.
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            From initial registration to weekly reporting and administrative
            verification in three clear steps.
          </p>
        </Reveal>

        <div className="relative grid gap-5 md:grid-cols-3">
          {/* Desktop horizontal connector line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-9 left-[16%] right-[16%] h-px bg-[#E5E7EB]"
          />

          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.number} delayMs={index * 80}>
                <div className="relative h-full rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-[0_1px_2px_rgba(23,32,51,0.03)] flex flex-col gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#BFDBFE] hover:shadow-[0_10px_28px_-12px_rgba(37,99,235,0.16)]">
                  <div className="flex items-center justify-between">
                    <div className="relative z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white shadow-xs">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] border border-[#BFDBFE] rounded-full px-2.5 py-0.5">
                      {step.number}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#172033]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-[13px] text-[#64748B] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
