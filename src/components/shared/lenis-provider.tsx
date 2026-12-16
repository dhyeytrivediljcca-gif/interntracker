"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export function LenisProvider() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;

    const cleanup = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    const startLenis = () => {
      cleanup();
      if (media.matches) return;

      const instance = new Lenis({
        duration: 1.0,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2,
      });

      lenisRef.current = instance;

      const raf = (time: number) => {
        instance.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    };

    startLenis();

    const onMotionChange = () => {
      if (media.matches) {
        cleanup();
      } else {
        startLenis();
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector(hash);
      if (!el) return;

      if (lenisRef.current) {
        e.preventDefault();
        lenisRef.current.scrollTo(el as HTMLElement, { offset: -72 });
      }
    };

    media.addEventListener("change", onMotionChange);
    document.addEventListener("click", onAnchorClick);

    return () => {
      media.removeEventListener("change", onMotionChange);
      document.removeEventListener("click", onAnchorClick);
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.resize();
    }
  }, [pathname]);

  return null;
}
