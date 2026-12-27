"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  FolderKanban,
  Users,
} from "lucide-react";
import { StickerCard, type StickerTone } from "@/components/ui/card";

gsap.registerPlugin(ScrollTrigger);

interface FeatureItem {
  title: string;
  description: string;
  headerBg: string;
  iconTone: StickerTone;
  featured?: boolean;
  icon: typeof FolderKanban;
}

const FEATURES: FeatureItem[] = [
  {
    title: "Student Internship Registration",
    description:
      "Students complete a guided 4-step filing workflow with role details, paid/unpaid stipend rules, chargeable flags, and offer uploads.",
    headerBg: "bg-[#8B5CF6]/15",
    iconTone: "violet",
    icon: FolderKanban,
  },
  {
    title: "Team Management",
    description:
      "Organize internship teams of up to six members including the leader through verified college enrollment invitations.",
    headerBg: "bg-[#F472B6]/20",
    iconTone: "pink",
    featured: true,
    icon: Users,
  },
  {
    title: "Weekly Progress Reports",
    description:
      "Document tasks assigned, activities performed, key learnings, and remarks week by week with auto-calculated week dates.",
    headerBg: "bg-[#FBBF24]/25",
    iconTone: "amber",
    icon: ClipboardCheck,
  },
  {
    title: "Administrative Dashboard",
    description:
      "Coordinators review internship registrations, verify offer letters, approve weekly logs, or request structured revisions.",
    headerBg: "bg-[#8B5CF6]/15",
    iconTone: "violet",
    icon: Building2,
  },
  {
    title: "Analytics and Monitoring",
    description:
      "Inspect real-time database metrics across paid vs. unpaid placements, company rosters, semester totals, and weekly compliance.",
    headerBg: "bg-[#F472B6]/20",
    iconTone: "pink",
    icon: BarChart3,
  },
  {
    title: "Centralized Management",
    description:
      "Keep deduplicated company records, academic year configuration, audit logs, and filtered CSV or Excel exports in one system.",
    headerBg: "bg-[#FBBF24]/25",
    iconTone: "amber",
    icon: FileSpreadsheet,
  },
];

export function FeaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const heading = el.querySelector<HTMLElement>("[data-features-heading]");
      const cards = gsap.utils.toArray<HTMLElement>(
        el.querySelectorAll("[data-feature-card]")
      );
      if (heading) {
        gsap.from(heading, {
          y: 20,
          opacity: 0,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true,
          },
        });
      }
      gsap.from(cards, {
        y: 20,
        scale: 0.93,
        opacity: 0,
        duration: 0.42,
        stagger: 0.065,
        ease: "back.out(1.45)",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 82%",
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative overflow-x-clip border-b-2 border-[#1E293B] bg-[#FFFDF5] py-12 sm:py-14 lg:py-16 scroll-mt-16"
    >
      <div className="mx-auto max-w-[68rem] px-4 sm:px-6">
        {/* Heading */}
        <div data-features-heading className="max-w-xl">
          <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#F472B6] px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
            Features
          </span>
          <h2 className="mt-3 font-heading text-[24px] sm:text-[30px] font-extrabold leading-[1.12] text-[#1E293B]">
            Everything You Need to Manage Internships.
          </h2>
          <p className="mt-2.5 text-[14px] sm:text-[15.5px] text-[#64748B]">
            Clean tools inside a stable grid, wrapped in tactile sticker cards so
            students and coordinators always know what comes next.
          </p>
        </div>

        {/* 6 Sticker Cards Grid + Dashed SVG Connector Line Behind on Desktop */}
        <div className="relative mt-10">
          <svg
            aria-hidden="true"
            viewBox="0 0 1120 420"
            fill="none"
            className="pointer-events-none hidden lg:block absolute inset-0 h-full w-full -z-0"
            preserveAspectRatio="none"
          >
            <path
              d="M 140 90 H 980 C 1060 90 1060 320 980 320 H 140"
              stroke="#CBD5E1"
              strokeWidth="3"
              strokeDasharray="10 10"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12 pt-4">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} data-feature-card className="min-w-0">
                  <StickerCard
                    featured={item.featured}
                    iconTone={item.iconTone}
                    icon={<Icon className="h-5 w-5" strokeWidth={2.5} />}
                    className="h-full p-0 overflow-visible"
                  >
                    <div
                      className={`rounded-t-[14px] border-b-2 border-[#1E293B] px-5 pt-7 pb-3.5 ${item.headerBg}`}
                    >
                      <h3 className="font-heading text-[17px] font-bold text-[#1E293B]">
                        {item.title}
                      </h3>
                    </div>
                    <div className="p-5 pt-3.5">
                      <p className="text-[13.5px] leading-[1.58] text-[#64748B]">
                        {item.description}
                      </p>
                    </div>
                  </StickerCard>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
