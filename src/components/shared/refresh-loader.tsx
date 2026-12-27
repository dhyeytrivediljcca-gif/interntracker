"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/shared/brand-logo";

// Marked true only after the loader finishes or is dismissed (StrictMode-safe)
let hasCompletedOnThisLoad = false;

export function RefreshLoader() {
  const [visible, setVisible] = useState(() => !hasCompletedOnThisLoad);

  const dismiss = () => {
    hasCompletedOnThisLoad = true;
    setVisible(false);
  };

  useEffect(() => {
    if (hasCompletedOnThisLoad) {
      const id = window.requestAnimationFrame(() => setVisible(false));
      return () => window.cancelAnimationFrame(id);
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      const id = window.requestAnimationFrame(() => {
        hasCompletedOnThisLoad = true;
        setVisible(false);
      });
      return () => window.cancelAnimationFrame(id);
    }

    const timer = window.setTimeout(() => {
      hasCompletedOnThisLoad = true;
      setVisible(false);
    }, 3050);

    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading InternTracker"
      onClick={dismiss}
      className="pg-loader-overlay playful-dot-grid fixed inset-0 z-[100] flex flex-col items-center justify-center border-b-2 border-[#1E293B] bg-[#FFFDF5] px-6 select-none"
    >
      {/* Rotating Playful Geometric Background Shapes -> Gravity Drop at ~1s before reveal */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="pg-gravity-fall absolute left-[7%] top-[14%] h-11 w-11 sm:h-14 sm:w-14"
          style={{ animationDelay: "1.88s" }}
        >
          <div className="pg-spin-slow flex h-full w-full items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#FBBF24] shadow-[3px_3px_0_#1E293B]">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-[#1E293B] bg-white" />
          </div>
        </div>

        <div
          className="pg-gravity-fall absolute right-[9%] top-[16%] h-10 w-10 sm:h-12 sm:w-12"
          style={{ animationDelay: "1.95s" }}
        >
          <div className="pg-spin-slow-reverse h-full w-full rounded-[12px] border-2 border-[#1E293B] bg-[#F472B6] shadow-[3px_3px_0_#1E293B]" />
        </div>

        <div
          className="pg-gravity-fall absolute left-[14%] bottom-[18%] h-10 w-10 sm:h-12 sm:w-12"
          style={{ animationDelay: "1.82s" }}
        >
          <div className="pg-spin-slow h-full w-full rounded-[10px] border-2 border-[#1E293B] bg-[#34D399] shadow-[3px_3px_0_#1E293B]" />
        </div>

        <div
          className="pg-gravity-fall absolute right-[11%] bottom-[20%] h-7 w-14 sm:h-9 sm:w-18"
          style={{ animationDelay: "1.92s" }}
        >
          <div className="pg-spin-slow-reverse h-full w-full rounded-full border-2 border-[#1E293B] bg-[#8B5CF6] shadow-[3px_3px_0_#1E293B]" />
        </div>

        <div
          className="pg-gravity-fall hidden md:block absolute left-[24%] top-[12%] h-10 w-10"
          style={{ animationDelay: "2.02s" }}
        >
          <div className="pg-spin-slow h-full w-full">
            <svg viewBox="0 0 48 48" className="h-full w-full overflow-visible">
              <polygon
                points="24,5 44,41 4,41"
                fill="#FBBF24"
                stroke="#1E293B"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div
          className="pg-gravity-fall hidden md:block absolute right-[25%] top-[11%] h-9 w-9"
          style={{ animationDelay: "1.98s" }}
        >
          <div className="pg-spin-slow-reverse h-full w-full">
            <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible">
              <path
                d="M15 4 H25 V15 H36 V25 H25 V36 H15 V25 H4 V15 H15 Z"
                fill="#7C3AED"
                stroke="#1E293B"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div
          className="pg-gravity-fall hidden md:block absolute left-[6%] top-[48%] h-11 w-11"
          style={{ animationDelay: "1.86s" }}
        >
          <div className="pg-spin-slow h-full w-full rounded-full border-[5px] border-[#1E293B] bg-[#F472B6]/35 shadow-[3px_3px_0_#1E293B]" />
        </div>

        <div
          className="pg-gravity-fall absolute right-[7%] top-[49%] h-9 w-9"
          style={{ animationDelay: "1.90s" }}
        >
          <div className="pg-spin-slow-reverse flex h-full w-full items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#34D399] shadow-[3px_3px_0_#1E293B]">
            <span className="h-2 w-2 rounded-full border-2 border-[#1E293B] bg-white" />
          </div>
        </div>

        <div
          className="pg-gravity-fall hidden md:block absolute left-[26%] bottom-[13%] h-8 w-8"
          style={{ animationDelay: "1.80s" }}
        >
          <div className="pg-spin-slow-reverse h-full w-full rounded-[9px] border-2 border-[#1E293B] bg-[#FBBF24] shadow-[3px_3px_0_#1E293B]" />
        </div>

        <div
          className="pg-gravity-fall hidden md:block absolute right-[26%] bottom-[14%] h-10 w-10"
          style={{ animationDelay: "1.87s" }}
        >
          <div className="pg-spin-slow h-full w-full">
            <svg viewBox="0 0 48 48" className="h-full w-full overflow-visible">
              <polygon
                points="24,5 44,41 4,41"
                fill="#F472B6"
                stroke="#1E293B"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        <div
          className="pg-gravity-fall absolute left-[46%] top-[9%] h-8 w-8"
          style={{ animationDelay: "1.96s" }}
        >
          <div className="pg-spin-slow h-full w-full rounded-[9px] border-2 border-[#1E293B] bg-[#8B5CF6] shadow-[3px_3px_0_#1E293B]" />
        </div>

        <div
          className="pg-gravity-fall hidden md:block absolute left-[48%] bottom-[9%] h-8 w-8"
          style={{ animationDelay: "1.78s" }}
        >
          <div className="pg-spin-slow-reverse h-full w-full">
            <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible">
              <path
                d="M15 4 H25 V15 H36 V25 H25 V36 H15 V25 H4 V15 H15 Z"
                fill="#34D399"
                stroke="#1E293B"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Centered Logo Lockup + Progress Bar */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="pg-loader-card rounded-[20px] border-2 border-[#1E293B] bg-white px-5 py-3.5 sm:px-7 sm:py-4 shadow-[5px_5px_0_#1E293B]">
          <div className="pg-loader-sweep">
            <BrandLogo
              width={215}
              height={42}
              priority
              className="h-8 sm:h-10 w-auto object-contain"
            />
          </div>
        </div>

        <div className="mt-5 h-2.5 w-48 sm:w-56 overflow-hidden rounded-full border-2 border-[#1E293B] bg-white p-0.5 shadow-[2px_2px_0_#1E293B]">
          <div className="pg-loader-bar h-full w-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#F472B6] to-[#FBBF24]" />
        </div>

        <p className="mt-2.5 font-heading text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
          Loading InternTracker...
        </p>
      </div>
    </div>
  );
}
