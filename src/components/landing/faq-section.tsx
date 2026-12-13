"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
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
      className="py-12 sm:py-16 bg-white border-t border-[#E5E7EB]"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <Reveal className="text-center space-y-2 mb-8">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]">
            Frequently Asked Questions
          </p>
          <h2 className="text-xl sm:text-3xl font-bold text-[#172033]">
            Common Questions About InternTracker
          </h2>
        </Reveal>

        <div className="divide-y divide-[#E5E7EB] rounded-xl border border-[#E5E7EB] bg-white">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.question} className="px-4 sm:px-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 py-3.5 sm:py-4 text-left cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-semibold text-[#172033]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-[#64748B] transition-transform duration-200",
                      isOpen ? "rotate-180 text-[#2563EB]" : ""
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
                    <p className="pb-4 text-xs sm:text-[13px] text-[#64748B] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
