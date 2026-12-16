"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";

export function BrandedLoader() {
  const { status: sessionStatus } = useSession();
  const pathname = usePathname();
  const isLanding = pathname === "/";

  const [showOverlay, setShowOverlay] = useState(() => pathname === "/");
  const [hydrated, setHydrated] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [stageOneDone, setStageOneDone] = useState(false);
  const [sessionTimedOut, setSessionTimedOut] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const [routeLoading, setRouteLoading] = useState(false);

  const overlayRef = useRef<HTMLDivElement | null>(null);
  const iconLayerRef = useRef<HTMLDivElement | null>(null);
  const wordmarkLayerRef = useRef<HTMLDivElement | null>(null);
  const logoGroupRef = useRef<HTMLDivElement | null>(null);
  const progressTrackRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const messageRef = useRef<HTMLDivElement | null>(null);
  const outroStartedRef = useRef(false);
  const prevPathRef = useRef(pathname);

  // Track real client hydration & font readiness
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setHydrated(true);
    });
    const fontFallback = window.setTimeout(() => {
      if (active) setFontsReady(true);
    }, 1500);

    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          if (active) setFontsReady(true);
        })
        .catch(() => {
          if (active) setFontsReady(true);
        });
    } else {
      queueMicrotask(() => {
        if (active) setFontsReady(true);
      });
    }

    // Never trap the user behind the loader if /api/auth/session stalls on offline/error
    const sessionCap = window.setTimeout(() => {
      if (active) setSessionTimedOut(true);
    }, 7000);

    return () => {
      active = false;
      window.clearTimeout(fontFallback);
      window.clearTimeout(sessionCap);
    };
  }, []);

  const isAppReady =
    hydrated &&
    fontsReady &&
    (sessionStatus !== "loading" || sessionTimedOut);

  // Stage 1 (Logo Reveal) & Stage 2 (Loading Indicator) orchestrated by GSAP
  useEffect(() => {
    if (!showOverlay || !isLanding) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.set([iconLayerRef.current, wordmarkLayerRef.current, progressTrackRef.current, messageRef.current], {
          opacity: 1,
          scale: 1,
          clipPath: "inset(0 0% 0 0)",
        });
        setStageOneDone(true);
        return;
      }

      const introTl = gsap.timeline({
        onComplete: () => setStageOneDone(true),
      });

      // Stage 1a: Geometric icon scale + fade reveal (left 0%..23.5% of original PNG)
      introTl.fromTo(
        iconLayerRef.current,
        {
          opacity: 0,
          scale: 0.84,
          clipPath: "inset(0 76.5% 0 0)",
        },
        {
          opacity: 1,
          scale: 1,
          clipPath: "inset(0 76.5% 0 0)",
          duration: 0.78,
          ease: "power3.out",
        }
      );

      // Stage 1b: Wordmark smooth left-to-right reveal across full original logo
      introTl.fromTo(
        wordmarkLayerRef.current,
        {
          opacity: 1,
          clipPath: "inset(0 76.5% 0 0)",
        },
        {
          opacity: 1,
          clipPath: "inset(0 0% 0 0)",
          duration: 0.88,
          ease: "power3.inOut",
        },
        "-=0.12"
      );

      // Stage 1c: Progress bar track & message entrance + brief breathing beat
      introTl.fromTo(
        [progressTrackRef.current, messageRef.current],
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          stagger: 0.1,
          ease: "power2.out",
        },
        "-=0.22"
      );
      introTl.to({}, { duration: 0.35 });

      // Stage 2: Continuous minimal progress sweep while initializing
      gsap.fromTo(
        progressFillRef.current,
        { xPercent: -100 },
        {
          xPercent: 180,
          duration: 1.75,
          repeat: -1,
          ease: "power1.inOut",
        }
      );
    }, overlayRef);

    return () => {
      ctx.revert();
    };
  }, [showOverlay, isLanding]);

  // Stage 3 (Outro Transition) — triggers only when Stage 1 finishes AND app is genuinely ready
  useEffect(() => {
    if (!showOverlay || !isLanding || !stageOneDone || !isAppReady || outroStartedRef.current) {
      return;
    }
    outroStartedRef.current = true;
    setIsExiting(true);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReduced) {
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.2,
          ease: "power1.out",
          onComplete: () => {
            setShowOverlay(false);
          },
        });
        return;
      }

      const outroTl = gsap.timeline({
        onComplete: () => {
          setShowOverlay(false);
        },
      });

      // Fade out progress track & label first
      outroTl.to([progressTrackRef.current, messageRef.current], {
        opacity: 0,
        y: -4,
        duration: 0.32,
        ease: "power2.in",
      });

      // Gently scale and fade logo
      outroTl.to(
        logoGroupRef.current,
        {
          scale: 1.035,
          opacity: 0,
          duration: 0.48,
          ease: "power2.inOut",
        },
        "-=0.12"
      );

      // Smooth upward clip-path & opacity reveal of the application underneath
      outroTl.to(
        overlayRef.current,
        {
          clipPath: "inset(0% 0% 100% 0%)",
          opacity: 0,
          duration: 0.62,
          ease: "power3.inOut",
        },
        "-=0.28"
      );
    }, overlayRef);

    return () => {
      ctx.revert();
    };
  }, [showOverlay, isLanding, stageOneDone, isAppReady]);

  // Trigger full loader ONLY when returning to "/" from another route (e.g. Back or logo click);
  // immediately dismiss if navigating away from "/", and show subtle top progress bar on inner routes.
  useEffect(() => {
    const prevPath = prevPathRef.current;
    if (prevPath === pathname) return;
    prevPathRef.current = pathname;

    if (pathname === "/") {
      outroStartedRef.current = false;
      queueMicrotask(() => {
        setIsExiting(false);
        setStageOneDone(false);
        setShowOverlay(true);
        setRouteLoading(false);
      });
      return;
    }

    // Never show full branded loader on non-landing pages
    queueMicrotask(() => {
      setShowOverlay(false);
      setIsExiting(false);
      outroStartedRef.current = false;
      setRouteLoading(true);
    });
    const timer = window.setTimeout(() => setRouteLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Also replay if browser restores the landing page from back-forward cache (bfcache)
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted && window.location.pathname === "/") {
        outroStartedRef.current = false;
        setIsExiting(false);
        setStageOneDone(false);
        setShowOverlay(true);
      }
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const statusLabel =
    sessionStatus === "loading"
      ? "Verifying your session..."
      : !fontsReady
        ? "Loading workspace typography..."
        : "Preparing your workspace...";

  return (
    <>
      {showOverlay && isLanding ? (
        <div
          ref={overlayRef}
          role="status"
          aria-live="polite"
          aria-label="Loading InternTrack"
          style={{ clipPath: "inset(0% 0% 0% 0%)" }}
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas px-6 ${
            isExiting ? "pointer-events-none" : ""
          }`}
        >
          {/* Subtle brand atmospheric tint consistent with #2563EB */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(560px 260px at 50% 42%, rgba(37, 99, 235, 0.045), transparent 72%)",
            }}
          />

          <div className="relative flex flex-col items-center">
            {/* Exact Original InternTracker Logo Asset */}
            <div
              ref={logoGroupRef}
              className="relative w-[190px] sm:w-[230px] md:w-[260px] aspect-[965/199] select-none bg-transparent"
            >
              {/* Layer 1: Geometric Icon Reveal */}
              <div
                ref={iconLayerRef}
                className="absolute inset-0 opacity-0"
                style={{ clipPath: "inset(0 76.5% 0 0)" }}
              >
                <Image
                  src="/images/interntracker-logo.png"
                  alt="InternTracker"
                  fill
                  priority
                  sizes="(max-width: 640px) 220px, (max-width: 768px) 280px, 320px"
                  className="object-contain dark:brightness-125"
                />
              </div>

              {/* Layer 2: Full Logo Wordmark Left-to-Right Reveal */}
              <div
                ref={wordmarkLayerRef}
                className="absolute inset-0 opacity-0"
                style={{ clipPath: "inset(0 76.5% 0 0)" }}
              >
                <Image
                  src="/images/interntracker-logo.png"
                  alt=""
                  aria-hidden="true"
                  fill
                  priority
                  sizes="(max-width: 640px) 220px, (max-width: 768px) 280px, 320px"
                  className="object-contain dark:hidden"
                />
                <Image
                  src="/images/interntracker-logo.png"
                  alt=""
                  aria-hidden="true"
                  fill
                  priority
                  sizes="(max-width: 640px) 220px, (max-width: 768px) 280px, 320px"
                  style={{
                    clipPath:
                      "polygon(0% 0%, 23% 0%, 23% 100%, 57.5% 100%, 57.5% 41%, 56.5% 41%, 56.5% 0%, 100% 0%, 100% 100%, 0% 100%)",
                  }}
                  className="hidden dark:block object-contain brightness-125 saturate-110"
                />
                <Image
                  src="/images/interntracker-logo.png"
                  alt=""
                  aria-hidden="true"
                  fill
                  priority
                  sizes="(max-width: 640px) 220px, (max-width: 768px) 280px, 320px"
                  style={{
                    clipPath:
                      "polygon(23% 0%, 56.5% 0%, 56.5% 41%, 57.5% 41%, 57.5% 100%, 23% 100%)",
                  }}
                  className="hidden dark:block object-contain brightness-0 invert"
                />
              </div>
            </div>

            {/* Minimal Progress Track (Blue dominant, subtle Red leading accent) */}
            <div
              ref={progressTrackRef}
              className="mt-7 h-[3px] w-44 sm:w-56 overflow-hidden rounded-full bg-hairline opacity-0"
            >
              <div
                ref={progressFillRef}
                className="relative h-full w-1/2 rounded-full bg-[#2563EB]"
              >
                <span
                  aria-hidden="true"
                  className="absolute right-0 top-0 bottom-0 w-2 rounded-full bg-[#DC3545]"
                />
              </div>
            </div>

            {/* Real Readiness Status Message */}
            <div
              ref={messageRef}
              className="mt-3.5 h-5 flex items-center justify-center opacity-0"
            >
              <AnimatePresence mode="wait">
                <motion.p
                  key={statusLabel}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.16 }}
                  className="text-xs font-medium tracking-[0.01em] text-muted"
                >
                  {statusLabel}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>
      ) : null}

      {/* Lightweight Route Transition Indicator for Subsequent Navigations */}
      <AnimatePresence>
        {routeLoading ? (
          <motion.div
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: 0.85, opacity: 1 }}
            exit={{ scaleX: 1, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            style={{ transformOrigin: "left" }}
            aria-hidden="true"
            className="fixed top-0 left-0 right-0 z-[90] h-[2px] bg-[#2563EB]"
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
