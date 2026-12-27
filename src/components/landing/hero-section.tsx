"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge, StatusChip } from "@/components/ui/badge";
import {
  ButtonArrowCircle,
  PLAYFUL_PRIMARY_CTA_CLASSES,
  PLAYFUL_SECONDARY_CTA_CLASSES,
} from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

const WEEKLY_ROWS = [
  {
    week: "Week 03",
    dateRange: "29 Dec – 04 Jan",
    summary: "Cohort analytics query filters & review queue UI",
    status: "UNDER_REVIEW" as const,
  },
  {
    week: "Week 02",
    dateRange: "22 Dec – 28 Dec",
    summary: "Weekly report form validation & PDF offer preview",
    status: "APPROVED" as const,
  },
  {
    week: "Week 01",
    dateRange: "15 Dec – 21 Dec",
    summary: "Internship onboarding & team member confirmations",
    status: "APPROVED" as const,
  },
];

export function HeroSection({ portalHref }: { portalHref: string | null }) {
  const heroRef = useRef<HTMLElement>(null);
  const squigglePathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = heroRef.current;
    const squiggle = squigglePathRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = gsap.utils.toArray<HTMLElement>(
        root.querySelectorAll("[data-hero-reveal]")
      );
      const stickers = gsap.utils.toArray<HTMLElement>(
        root.querySelectorAll("[data-hero-sticker]")
      );

      const loaderActive = Boolean(
        document.querySelector('[aria-label="Loading InternTracker"]')
      );
      const tl = gsap.timeline({ delay: loaderActive ? 2.45 : 0 });

      if (items.length > 0) {
        tl.from(items, {
          y: 22,
          opacity: 0,
          duration: 0.48,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (squiggle) {
        const len = squiggle.getTotalLength();
        gsap.set(squiggle, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(
          squiggle,
          {
            strokeDashoffset: 0,
            duration: 0.55,
            ease: "power2.out",
            clearProps: "strokeDasharray,strokeDashoffset",
          },
          "-=0.25"
        );
      }

      if (stickers.length > 0) {
        tl.from(
          stickers,
          {
            scale: 0.72,
            opacity: 0,
            duration: 0.36,
            stagger: 0.08,
            ease: "back.out(1.8)",
            clearProps: "transform,opacity",
          },
          "-=0.28"
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative overflow-x-clip border-b-2 border-[#1E293B] bg-[#FFFDF5] py-8 sm:py-12 lg:py-16"
    >
      <div className="mx-auto max-w-[68rem] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* LEFT: Headline + Big Amber Circle + Squiggle Under "Careers" */}
          <div className="relative z-10 min-w-0 lg:col-span-6">
            {/* Big decorative amber circle behind the headline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 -top-2 sm:-left-8 sm:-top-8 h-28 w-28 sm:h-48 sm:w-48 rounded-full border-2 border-[#1E293B] bg-[#FBBF24] -z-10"
            />

            {/* Small geometric sticker accent on desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:flex absolute right-4 -top-5 h-9 w-9 rotate-12 items-center justify-center rounded-[8px] border-2 border-[#1E293B] bg-[#34D399] shadow-[2px_2px_0_#1E293B] -z-10"
            >
              <Sparkles className="h-4 w-4 text-[#1E293B]" strokeWidth={2.5} />
            </div>

            <div
              data-hero-reveal
              className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border-2 border-[#1E293B] bg-white px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-[#1E293B] shadow-[2px_2px_0_#1E293B] mb-4"
            >
              <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#F472B6] border border-[#1E293B]" />
              <span>LJCCA Internship Tracker · 2026–2027</span>
            </div>

            <h1
              data-hero-reveal
              className="font-heading text-[28px] sm:text-[38px] lg:text-[46px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#1E293B] break-words"
            >
              Manage Internships.{" "}
              <span className="block sm:inline">Track Progress.</span>{" "}
              <span className="block">
                Build{" "}
                <span className="relative inline-block pb-2">
                  <span>Careers.</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 20"
                    fill="none"
                    preserveAspectRatio="none"
                    className="absolute left-0 bottom-0 h-3 w-full overflow-visible"
                  >
                    <path
                      ref={squigglePathRef}
                      d="M3 13 C 28 3, 52 18, 78 9 C 104 0, 128 17, 154 8 C 180 0, 200 15, 217 7"
                      stroke="#7C3AED"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </span>
            </h1>

            <p
              data-hero-reveal
              className="mt-4 max-w-lg text-[14px] sm:text-[15.5px] font-medium leading-[1.6] text-[#64748B]"
            >
              One unified platform for students and colleges to manage
              internships, collaborate with teams, submit weekly progress
              reports, and monitor internship activities.
            </p>

            {/* Primary & Secondary Pill CTAs */}
            <div
              data-hero-reveal
              className="mt-7 flex flex-col sm:flex-row sm:items-center gap-3.5"
            >
              <Link
                href={portalHref ?? "/register"}
                className={cn(
                  PLAYFUL_PRIMARY_CTA_CLASSES,
                  "w-full sm:w-auto justify-between sm:justify-center pl-6 pr-3.5"
                )}
              >
                <span>{portalHref ? "Open Your Portal" : "Get Started"}</span>
                <ButtonArrowCircle />
              </Link>

              <Link
                href="#features"
                className={cn(
                  PLAYFUL_SECONDARY_CTA_CLASSES,
                  "w-full sm:w-auto px-6"
                )}
              >
                Explore Features
              </Link>
            </div>
          </div>

          {/* RIGHT: Real Student Dashboard inside Blob Frame over Dot Grid + Floating Sticker Chips */}
          <div data-hero-reveal className="relative min-w-0 lg:col-span-6">
            <div className="playful-dot-grid relative rounded-[24px] border-2 border-[#1E293B] p-3.5 sm:p-8 shadow-[2px_2px_0_#1E293B] sm:shadow-[6px_6px_0_#1E293B]">
              {/* Decorative Blob Frame Behind Dashboard */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[42%_58%_52%_48%/45%_38%_62%_55%] border-2 border-[#1E293B] bg-[#8B5CF6]/20"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute -right-4 top-10 h-20 w-20 rounded-full border-2 border-[#1E293B] bg-[#F472B6]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute -left-4 bottom-8 h-14 w-14 rotate-12 rounded-[16px] border-2 border-[#1E293B] bg-[#34D399]"
              />

              {/* Desktop Floating Sticker Chip #1 (top-left) */}
              <div
                aria-hidden="true"
                data-hero-sticker
                className="pointer-events-none hidden sm:inline-flex items-center gap-2 absolute -left-3 -top-4 z-20 -rotate-2 rounded-full border-2 border-[#1E293B] bg-[#FBBF24] px-3.5 py-1.5 font-heading text-[12px] font-bold text-[#1E293B] shadow-[4px_4px_0_#1E293B]"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#1E293B] bg-white">
                  <CheckCircle2 className="h-3 w-3 text-[#1E293B]" strokeWidth={2.5} />
                </span>
                <span>Week 2 submitted</span>
              </div>

              {/* Desktop Floating Sticker Chip #2 (bottom-right) */}
              <div
                aria-hidden="true"
                data-hero-sticker
                className="pointer-events-none hidden sm:inline-flex items-center gap-2 absolute -right-3 -bottom-4 z-20 rotate-2 rounded-full border-2 border-[#1E293B] bg-[#34D399] px-3.5 py-1.5 font-heading text-[12px] font-bold text-[#1E293B] shadow-[4px_4px_0_#1E293B]"
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#1E293B] bg-white">
                  <ClipboardCheck className="h-3 w-3 text-[#1E293B]" strokeWidth={2.5} />
                </span>
                <span>Approved</span>
              </div>

              {/* Mobile-Safe Inline Sticker Chips (never overlap text on 375px) */}
              <div className="relative z-10 mb-3 flex flex-wrap items-center gap-2 sm:hidden">
                <Badge tone="warning">Week 2 submitted</Badge>
                <Badge tone="success">Approved</Badge>
              </div>

              {/* Real Student Dashboard UI Built With Real Components */}
              <Card className="relative z-10 min-w-0 border-[#1E293B] bg-white shadow-[2px_2px_0_#1E293B] sm:shadow-[6px_6px_0_#1E293B] overflow-hidden">
                <CardHeader className="bg-[#FFFDF5] border-b-2 border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-[#7C3AED]">
                        Student Workspace
                      </span>
                      <span className="text-[11px] font-medium text-[#64748B]">
                        Sem 8 · 2026–2027
                      </span>
                    </div>
                    <CardTitle className="mt-0.5 text-[18px]">
                      Internship &amp; Weekly Log
                    </CardTitle>
                  </div>
                  <StatusChip status="APPROVED" className="self-start sm:self-center" />
                </CardHeader>

                <CardContent className="space-y-4 p-4 sm:p-5">
                  {/* Real Dashboard Summary Tiles */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="min-w-0 rounded-[12px] border-2 border-[#E2E8F0] bg-[#FFFDF5] p-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#1E293B] bg-[#FBBF24]">
                          <Building2 className="h-3.5 w-3.5 text-[#1E293B]" strokeWidth={2.5} />
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#64748B]">
                          Company
                        </span>
                      </div>
                      <p className="mt-2 font-heading text-[14px] font-bold text-[#1E293B] truncate">
                        NexaData Labs
                      </p>
                    </div>

                    <div className="min-w-0 rounded-[12px] border-2 border-[#E2E8F0] bg-[#FFFDF5] p-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#1E293B] bg-[#F472B6]">
                          <Users className="h-3.5 w-3.5 text-[#1E293B]" strokeWidth={2.5} />
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#64748B]">
                          Team
                        </span>
                      </div>
                      <p className="mt-2 font-heading text-[14px] font-bold text-[#1E293B]">
                        4 / 6 Members
                      </p>
                    </div>

                    <div className="min-w-0 rounded-[12px] border-2 border-[#E2E8F0] bg-[#FFFDF5] p-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] border-2 border-[#1E293B] bg-[#34D399]">
                          <Calendar className="h-3.5 w-3.5 text-[#1E293B]" strokeWidth={2.5} />
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#64748B]">
                          Reports
                        </span>
                      </div>
                      <p className="mt-2 font-heading text-[14px] font-bold text-[#1E293B]">
                        3 Submitted
                      </p>
                    </div>
                  </div>

                  {/* Clean Weekly Reports List */}
                  <div className="rounded-[12px] border-2 border-[#E2E8F0] divide-y-2 divide-[#E2E8F0] bg-white overflow-hidden">
                    {WEEKLY_ROWS.map((row) => (
                      <div
                        key={row.week}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 hover:bg-[#FFFDF5] transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-heading text-[13px] font-bold text-[#1E293B]">
                              {row.week}
                            </span>
                            <span className="text-[12px] text-[#64748B]">
                              {row.dateRange}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[13px] text-[#64748B] sm:truncate">
                            {row.summary}
                          </p>
                        </div>
                        <StatusChip
                          status={row.status}
                          className="self-start sm:self-center shrink-0"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Action Footer Row Inside Student Dashboard */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 text-[12px] font-medium text-[#64748B]">
                      <Clock className="h-4 w-4 shrink-0 text-[#7C3AED]" strokeWidth={2.5} />
                      <span>Week 04 draft unlocked</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1E293B] bg-[#7C3AED] px-3 py-1 font-heading text-[12px] font-bold text-white shadow-[2px_2px_0_#1E293B]">
                      <FileText className="h-3.5 w-3.5" strokeWidth={2.5} />
                      <span>Submit Report</span>
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
