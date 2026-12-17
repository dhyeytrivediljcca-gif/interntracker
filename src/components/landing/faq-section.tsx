"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const FAQS = [
  {
    question: "What is InternTracker?",
    answer:
      "InternTracker is a college internship management and progress tracking platform for students and college administrators. It centralizes internship registration, team formation, company directories, weekly progress reporting, and cohort monitoring.",
  },
  {
    question: "Who can use InternTracker?",
    answer:
      "InternTracker provides separate role-based portals for students and administrators/faculty reviewers. Authentication automatically routes each user to their authorized workspace and validates permissions on the server.",
  },
  {
    question: "How can students register internships?",
    answer:
      "Students use a guided four-step registration form covering internship terms (paid/unpaid, stipend, chargeable flags, dates, offer upload), company details with duplicate prevention, team member invitations, and final review before submission.",
  },
  {
    question: "How are weekly progress reports submitted?",
    answer:
      "Once an internship is active, students open Weekly Reports where week numbers are calculated automatically from their internship start date. They enter tasks assigned, activities performed, key learnings, and remarks, then save a draft or submit.",
  },
  {
    question: "Can administrators monitor multiple students?",
    answer:
      "Yes. Administrators can filter students and internships by company, semester, academic year, and status, review registrations and weekly reports, leave feedback, view live database analytics, and export CSV/Excel spreadsheets.",
  },
  {
    question: "Does InternTracker support internship teams?",
    answer:
      "Yes. Students can form internship teams of up to six members including the team leader, invite existing registered classmates, confirm membership, and prevent students from joining multiple active teams simultaneously.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="bg-[#FFFDF5] py-16 sm:py-20 lg:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[72rem] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#8B5CF6] px-3.5 py-1 font-heading text-[12px] font-bold uppercase tracking-[0.06em] text-white shadow-[2px_2px_0_#1E293B]">
              FAQ
            </span>
            <h2 className="mt-4 font-heading text-[31px] sm:text-[39px] font-extrabold leading-[1.12] text-[#1E293B]">
              Questions Answered Clearly.
            </h2>
            <p className="mt-3 text-[16px] text-[#64748B]">
              Quick details on registration rules, team size limits, weekly report
              cadence, and administrator exports.
            </p>
          </div>

          <div className="min-w-0 lg:col-span-7 space-y-3.5">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  className={cn(
                    "rounded-[16px] border-2 border-[#1E293B] bg-white transition-shadow duration-200",
                    isOpen
                      ? "shadow-[4px_4px_0_#1E293B]"
                      : "shadow-[2px_2px_0_#E2E8F0]"
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex min-h-12 w-full items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] rounded-[14px]"
                  >
                    <span className="font-heading text-[16px] sm:text-[18px] font-bold text-[#1E293B]">
                      {item.question}
                    </span>
                    <span
                      className={cn(
                        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#1E293B] transition-colors",
                        isOpen
                          ? "bg-[#FBBF24] text-[#1E293B]"
                          : "bg-[#F1F5F9] text-[#1E293B]"
                      )}
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" strokeWidth={2.5} />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={2.5} />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t-2 border-[#E2E8F0] px-4 py-4 sm:px-5 text-[15px] leading-[1.6] text-[#64748B]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
