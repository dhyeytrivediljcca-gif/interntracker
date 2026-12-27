"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ClipboardEdit, FileCheck2, LineChart } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    number: "01",
    title: "Register",
    description:
      "Students create accounts, complete their academic profile, link or add their host company, invite teammates, and submit placement details.",
    shapeClass: "rounded-full bg-[#8B5CF6] text-white",
    icon: ClipboardEdit,
  },
  {
    number: "02",
    title: "Track",
    description:
      "Teams and individual interns stay aligned with automatic weekly calendars, saving weekly drafts and submitting tasks and key learnings.",
    shapeClass: "rounded-[24px] rotate-3 bg-[#F472B6] text-[#1E293B]",
    icon: FileCheck2,
  },
  {
    number: "03",
    title: "Monitor",
    description:
      "College administrators review applications, verify weekly logs with structured feedback, explore analytics, and export cohort data.",
    shapeClass: "rounded-[24px] -rotate-3 bg-[#FBBF24] text-[#1E293B]",
    icon: LineChart,
  },
];

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    if (!section || !path) return;

    const length = path.getTotalLength();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const heading = section.querySelector<HTMLElement>("[data-steps-heading]");
      const cards = gsap.utils.toArray<HTMLElement>(
        section.querySelectorAll("[data-step-card]")
      );

      if (heading) {
        gsap.from(heading, {
          y: 20,
          opacity: 0,
          duration: 0.45,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true,
          },
        });
      }

      if (cards.length > 0) {
        gsap.from(cards, {
          y: 24,
          scale: 0.94,
          opacity: 0,
          duration: 0.45,
          stagger: 0.1,
          ease: "back.out(1.4)",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
            once: true,
          },
        });
      }
    });

    mm.add(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
      () => {
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });

        gsap.to(path, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 70%",
            end: "center 45%",
            scrub: 0.6,
          },
        });
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative overflow-x-clip border-b-2 border-[#1E293B] bg-[#F1F5F9]/60 py-12 sm:py-14 lg:py-16 scroll-mt-16"
    >
      <div className="mx-auto max-w-[68rem] px-4 sm:px-6">
        <div data-steps-heading className="max-w-xl">
          <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#34D399] px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
            How It Works
          </span>
          <h2 className="mt-3 font-heading text-[24px] sm:text-[30px] font-extrabold leading-[1.12] text-[#1E293B]">
            Simple Workflow. Better Internship Management.
          </h2>
          <p className="mt-2.5 text-[14px] sm:text-[15.5px] text-[#64748B]">
            From first placement registration to final faculty sign-off in three
            clear stages.
          </p>
        </div>

        <div className="relative mt-10">
          {/* Desktop Scroll-Drawn Path Joining Big Numbered Shapes */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 120"
            fill="none"
            className="pointer-events-none hidden lg:block absolute left-0 right-0 top-6 h-24 w-full"
            preserveAspectRatio="none"
          >
            <path
              d="M 150 60 C 300 15, 360 105, 500 60 C 640 15, 700 105, 850 60"
              stroke="#CBD5E1"
              strokeWidth="4"
              strokeDasharray="8 8"
            />
            <path
              ref={pathRef}
              d="M 150 60 C 300 15, 360 105, 500 60 C 640 15, 700 105, 850 60"
              stroke="#7C3AED"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  data-step-card
                  className="min-w-0 flex flex-col items-start rounded-[16px] border-2 border-[#1E293B] bg-white p-6 shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B]"
                >
                  <div className="flex w-full items-center justify-between gap-4 mb-4">
                    <div
                      className={`flex h-13 w-13 items-center justify-center border-2 border-[#1E293B] font-heading text-[20px] font-extrabold shadow-[3px_3px_0_#1E293B] ${step.shapeClass}`}
                    >
                      {step.number}
                    </div>
                    <div
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#FFFDF5]"
                    >
                      <Icon className="h-4.5 w-4.5 text-[#1E293B]" strokeWidth={2.5} />
                    </div>
                  </div>
                  <h3 className="font-heading text-[19px] font-extrabold text-[#1E293B]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[13.5px] leading-[1.58] text-[#64748B]">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
