import { ClipboardCheck, Eye, FileText } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const STEPS = [
  {
    number: "STEP 01",
    title: "Register",
    description:
      "Students create accounts and submit their internship information, company details, and team members.",
    icon: ClipboardCheck,
  },
  {
    number: "STEP 02",
    title: "Track",
    description:
      "Students manage internship details, collaborate with their teams, and submit weekly reports.",
    icon: FileText,
  },
  {
    number: "STEP 03",
    title: "Monitor",
    description:
      "Administrators review reports, verify registrations, track progress, and access internship analytics.",
    icon: Eye,
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-12 sm:py-16 bg-canvas">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl space-y-2 mb-8">
          <p className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#2563EB] dark:text-[#60A5FA]">
            How It Works
          </p>
          <h2 className="text-xl sm:text-[28px] font-semibold tracking-[-0.025em] text-ink">
            Simple Workflow. Better Internship Management.
          </h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            From initial registration to weekly reporting and administrative
            verification in three clear steps.
          </p>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.number} delayMs={index * 70}>
                <div className="group relative h-full overflow-hidden rounded-xl border border-hairline bg-surface p-5 sm:p-6 flex flex-col gap-3.5 shadow-[var(--shadow-card)] transition-[border-color,box-shadow] duration-200 hover:border-hairline-strong hover:shadow-[var(--shadow-card-hover)]">
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[1.5px] bg-hairline transition-colors group-hover:bg-[#2563EB]"
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.06em] text-[#2563EB] dark:text-[#60A5FA]">
                      {step.number}
                    </span>
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-subtle text-ink group-hover:border-[#BFDBFE] group-hover:bg-[#EFF6FF] group-hover:text-[#2563EB] dark:group-hover:border-[#3B82F6]/30 dark:group-hover:bg-[#2563EB]/15 dark:group-hover:text-[#60A5FA] transition-colors">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[15px] font-semibold text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-[13px] text-muted leading-relaxed">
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
