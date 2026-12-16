"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils/cn";

const FAQS = [
  {
    question: "What is InternTracker?",
    answer:
      "InternTracker is a centralized college internship management and tracking Progressive Web Application. It connects students, internship teams, and college administrators in one platform for registration, weekly progress reporting, verification, and analytics.",
  },
  {
    question: "Who can use InternTracker?",
    answer:
      "InternTracker provides two dedicated role-based portals: a Student Portal for enrolled college students to manage their profile, internship, team, and weekly reports, and an Admin Portal for faculty coordinators and super administrators to review, monitor, and export records.",
  },
  {
    question: "How can students register internships?",
    answer:
      "After signing in and completing their academic profile (enrollment number, department, academic year, and semester), students use a guided four-step registration form covering internship and compensation details, deduplicated company information, optional team members, and final review.",
  },
  {
    question: "How are weekly progress reports submitted?",
    answer:
      "Once an internship registration is approved, InternTracker automatically calculates weekly reporting periods from the internship start date. Students enter assigned tasks, activities performed, key learnings, remarks, and optional supporting files, with draft saving and local offline backup before submitting.",
  },
  {
    question: "Can administrators monitor multiple students?",
    answer:
      "Yes. Administrators have a server-paginated student directory, company-wise placement breakdowns, internship verification queues, a weekly report review console, real-time analytics charts, audit logs, and filtered CSV/Excel exports.",
  },
  {
    question: "Does InternTracker support internship teams?",
    answer:
      "Yes. A student registering an internship acts as Team Leader and can invite up to five additional teammates—enforcing a maximum team size of six students—while preventing students from joining multiple active internship teams simultaneously.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-12 sm:py-16 bg-surface border-t border-hairline"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <Reveal className="lg:col-span-4 space-y-3">
            <p className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#2563EB] dark:text-[#60A5FA]">
              FAQ
            </p>
            <h2 className="text-xl sm:text-[28px] font-semibold tracking-[-0.025em] text-ink">
              Common Questions About InternTracker
            </h2>
            <p className="text-xs sm:text-[13px] text-muted leading-relaxed">
              Clear answers about student onboarding, team limits, weekly
              reporting windows, and faculty verification.
            </p>
            <div className="pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] hover:underline"
              >
                Sign in to your portal
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>

          <div className="lg:col-span-8 divide-y divide-hairline rounded-2xl border border-hairline bg-surface overflow-hidden shadow-[var(--shadow-card)]">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className={cn(
                    "relative px-4 sm:px-6 transition-colors",
                    isOpen ? "bg-subtle/80" : "bg-surface hover:bg-subtle/40"
                  )}
                >
                  {isOpen ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-[2.5px] bg-[#2563EB]"
                    />
                  ) : null}
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full min-h-[48px] items-center justify-between gap-4 py-4 text-left cursor-pointer"
                  >
                    <span className="text-[13px] sm:text-sm font-semibold text-ink">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-muted transition-transform duration-200",
                        isOpen ? "rotate-180 text-[#2563EB] dark:text-[#60A5FA]" : ""
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows] duration-200 ease-out",
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-4 text-xs sm:text-[13px] text-muted leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
