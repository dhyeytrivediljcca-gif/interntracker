"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck2,
  ClipboardList,
  FileSpreadsheet,
  Minus,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import { ScrollRevealSection } from "@/components/landing/scroll-reveal";
import {
  ButtonArrowCircle,
  PLAYFUL_PRIMARY_CTA_CLASSES,
} from "@/components/ui/button";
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

const QUICK_TOPICS = [
  {
    title: "4-Step Filing",
    subtitle: "Solo or team, dates & offer letter",
    faqIndex: 2,
    tone: "bg-[#8B5CF6] text-white",
    icon: ClipboardList,
  },
  {
    title: "Weekly Cadence",
    subtitle: "Auto-numbered week report slots",
    faqIndex: 3,
    tone: "bg-[#FBBF24] text-[#1E293B]",
    icon: CalendarCheck2,
  },
  {
    title: "Solo or Team",
    subtitle: "Up to 6 members per internship team",
    faqIndex: 5,
    tone: "bg-[#F472B6] text-[#1E293B]",
    icon: Users,
  },
  {
    title: "Cohort Exports",
    subtitle: "Filtered CSV & Excel admin reports",
    faqIndex: 4,
    tone: "bg-[#34D399] text-[#1E293B]",
    icon: FileSpreadsheet,
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="bg-[#FFFDF5] py-12 sm:py-14 lg:py-16 scroll-mt-16"
    >
      <ScrollRevealSection className="mx-auto max-w-[68rem] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Heading + Interactive Playful Quick-Guide Card */}
          <div data-reveal className="min-w-0 lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div>
              <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#8B5CF6] px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-white shadow-[2px_2px_0_#1E293B]">
                FAQ
              </span>
              <h2 className="mt-3 font-heading text-[24px] sm:text-[30px] font-extrabold leading-[1.12] text-[#1E293B]">
                Questions Answered Clearly.
              </h2>
              <p className="mt-2.5 text-[14px] text-[#64748B]">
                Quick details on registration rules, team size limits, weekly
                report cadence, and administrator exports.
              </p>
            </div>

            {/* Interactive Sticker Card filling empty space with animated geometric shapes */}
            <div className="relative rounded-[20px] border-2 border-[#1E293B] bg-white p-4 sm:p-5 shadow-[5px_5px_0_#1E293B] overflow-hidden">
              {/* Top Playful Animated Banner Strip */}
              <div className="playful-dot-grid relative mb-4 flex items-center justify-between rounded-[14px] border-2 border-[#1E293B] px-3.5 py-2.5 overflow-hidden">
                <div className="flex items-center gap-2 relative z-10">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border-2 border-[#1E293B] bg-[#FBBF24] shadow-[2px_2px_0_#1E293B]">
                    <Sparkles className="h-3.5 w-3.5 text-[#1E293B]" strokeWidth={2.5} />
                  </span>
                  <div>
                    <p className="font-heading text-[12px] font-extrabold text-[#1E293B]">
                      Quick Topic Jump
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      Tap a card to inspect rules
                    </p>
                  </div>
                </div>

                {/* Animated Playful Geometric Stickers */}
                <div aria-hidden="true" className="pointer-events-none flex items-center gap-2">
                  <span className="pg-spin-slow inline-block h-5 w-5 rounded-[6px] border-2 border-[#1E293B] bg-[#F472B6]" />
                  <span className="pg-float-gentle inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#34D399] shadow-[1px_1px_0_#1E293B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1E293B]" />
                  </span>
                </div>
              </div>

              {/* Interactive Topic Rows synced to FAQ accordion */}
              <div className="space-y-2">
                {QUICK_TOPICS.map((topic) => {
                  const Icon = topic.icon;
                  const isActive = openIndex === topic.faqIndex;
                  return (
                    <motion.button
                      key={topic.title}
                      type="button"
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.99 }}
                      transition={{ duration: 0.16, ease: [0.34, 1.56, 0.64, 1] }}
                      onClick={() => setOpenIndex(topic.faqIndex)}
                      className={cn(
                        "relative flex w-full items-center gap-3 rounded-[12px] border-2 px-3 py-2.5 text-left transition-colors cursor-pointer",
                        isActive
                          ? "border-[#1E293B] bg-[#F3E8FF] shadow-[2px_2px_0_#1E293B]"
                          : "border-[#E2E8F0] bg-[#FFFDF5] hover:border-[#1E293B] hover:bg-white"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#1E293B]",
                          topic.tone
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.5} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-heading text-[13px] font-bold text-[#1E293B]">
                          {topic.title}
                        </p>
                        <p className="text-[11.5px] text-[#64748B] truncate">
                          {topic.subtitle}
                        </p>
                      </div>
                      {isActive ? (
                        <motion.span
                          layoutId="faq-active-pill"
                          className="shrink-0 rounded-full border border-[#1E293B] bg-[#7C3AED] px-2 py-0.5 font-heading text-[10px] font-bold text-white"
                        >
                          Open
                        </motion.span>
                      ) : null}
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3.5 border-t-2 border-[#E2E8F0] flex items-center justify-between gap-2">
                <span className="text-[11.5px] font-medium text-[#64748B]">
                  Ready to begin?
                </span>
                <Link
                  href="/register"
                  className={cn(PLAYFUL_PRIMARY_CTA_CLASSES, "px-3.5 py-1 text-[12px] min-h-8 sm:min-h-8")}
                >
                  <span>Get Started</span>
                  <ButtonArrowCircle className="h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={item.question}
                  data-reveal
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
                    <span className="font-heading text-[15px] sm:text-[16px] font-bold text-[#1E293B]">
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

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="faq-answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t-2 border-[#E2E8F0] px-4 py-4 sm:px-5 text-[15px] leading-[1.6] text-[#64748B]">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </ScrollRevealSection>
    </section>
  );
}
