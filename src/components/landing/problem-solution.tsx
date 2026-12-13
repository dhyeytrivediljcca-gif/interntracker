import { AlertCircle, CheckCircle2, Layers } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

const CHALLENGES = [
  "Manual internship tracking across spreadsheets and email threads",
  "Scattered weekly reports with inconsistent formatting and missed deadlines",
  "Difficulty monitoring individual and team student progress across semesters",
  "Lack of centralized, deduplicated company and internship information",
  "Time-consuming administrative verification and manual report compilation",
];

const SOLUTIONS = [
  "Structured multi-step student internship registration with validation",
  "Dedicated weekly progress reporting with automatic week numbering",
  "Real-time student and administrator portals backed by one database",
  "Centralized company directory with autocomplete and duplicate prevention",
  "Instant verification workflows, audit trails, and filtered CSV/Excel exports",
];

export function ProblemSolutionSection() {
  return (
    <section className="py-12 sm:py-16 bg-[#F5F7FA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl mx-auto text-center space-y-2.5 mb-8 sm:mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Why InternTracker
          </p>
          <h2 className="text-xl sm:text-3xl font-bold text-[#172033]">
            Internship Management Shouldn&apos;t Be Complicated.
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Replace fragmented spreadsheets and disconnected forms with a single
            system designed for college internship workflows.
          </p>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-2">
          <Reveal delayMs={60}>
            <div className="h-full rounded-xl border border-[#E5E7EB] bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#DC3545]">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#172033]">
                    Common Challenges
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    What slows down students and coordinators
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5">
                {CHALLENGES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#64748B]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#DC3545] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delayMs={120}>
            <div className="h-full rounded-xl border border-[#BFDBFE] bg-white p-5 sm:p-6 space-y-4 shadow-[0_1px_3px_rgba(37,99,235,0.06)]">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#172033]">
                    The InternTracker Platform
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Centralized, verified, and built for scale
                  </p>
                </div>
              </div>

              <ul className="space-y-2.5">
                {SOLUTIONS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#172033]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[#16A36A] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
