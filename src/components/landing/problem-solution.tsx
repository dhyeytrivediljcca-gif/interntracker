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
    <section className="py-12 sm:py-16 bg-canvas">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Reveal className="max-w-xl space-y-2 mb-8">
          <p className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#2563EB] dark:text-[#60A5FA]">
            Why InternTracker
          </p>
          <h2 className="text-xl sm:text-[28px] font-semibold tracking-[-0.025em] text-ink">
            Internship Management Shouldn&apos;t Be Complicated.
          </h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Replace fragmented spreadsheets and disconnected forms with a single
            system designed for college internship workflows.
          </p>
        </Reveal>

        {/* Unified Architectural Comparison Matrix */}
        <Reveal delayMs={60}>
          <div className="rounded-2xl border border-hairline bg-surface overflow-hidden grid lg:grid-cols-2 lg:divide-x divide-y lg:divide-y-0 divide-hairline shadow-[var(--shadow-card)]">
            <div className="p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#DC3545] dark:border-[#EF4444]/30 dark:bg-[#DC3545]/15 dark:text-[#F87171]">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    Common Challenges
                  </h3>
                  <p className="text-xs text-muted">
                    What slows down students and coordinators
                  </p>
                </div>
              </div>

              <ul className="divide-y divide-hairline/75">
                {CHALLENGES.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 py-2.5 first:pt-1 last:pb-0 text-xs sm:text-[13px] text-muted"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#DC3545] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 sm:p-7 space-y-4 bg-subtle/70">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] dark:border-[#3B82F6]/30 dark:bg-[#2563EB]/15 dark:text-[#60A5FA]">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">
                    The InternTracker Platform
                  </h3>
                  <p className="text-xs text-muted">
                    Centralized, verified, and built for scale
                  </p>
                </div>
              </div>

              <ul className="divide-y divide-hairline/75">
                {SOLUTIONS.map((item) => (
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
          </div>
        </Reveal>
      </div>
    </section>
  );
}
