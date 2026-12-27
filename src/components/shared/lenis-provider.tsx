"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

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
      if (media.matches || pathname !== "/") return;

      const instance = new Lenis({
        duration: 0.9,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2,
      });

      lenisRef.current = instance;
      instance.on("scroll", ScrollTrigger.update);

      const raf = (time: number) => {
        instance.raf(time);
        rafId = window.requestAnimationFrame(raf);
      };
      rafId = window.requestAnimationFrame(raf);
    };

    startLenis();

    const onMotionChange = () => {
      if (media.matches || pathname !== "/") {
        cleanup();
      } else {
        startLenis();
      }
    };

    const onAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.(
        'a[href^="#"], a[href^="/#"]'
      ) as HTMLAnchorElement | null;
      if (!anchor) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref) return;

      if (rawHref.startsWith("/#") && window.location.pathname !== "/") {
        return; // Allow normal Next.js navigation back to landing page + hash
      }

      const hash = rawHref.startsWith("/#") ? rawHref.slice(1) : rawHref;
      if (!hash || hash === "#") return;

      const el = document.querySelector(hash) as HTMLElement | null;
      if (!el) return;

      e.preventDefault();
      if (lenisRef.current) {
        lenisRef.current.resize();
        lenisRef.current.scrollTo(el, { offset: -84 });
      } else {
        const y = el.getBoundingClientRect().top + window.scrollY - 84;
        window.scrollTo({
          top: Math.max(0, y),
          behavior: media.matches ? "auto" : "smooth",
        });
      }
      window.history.replaceState(null, "", hash);
    };

    media.addEventListener("change", onMotionChange);
    document.addEventListener("click", onAnchorClick, true);

    return () => {
      media.removeEventListener("change", onMotionChange);
      document.removeEventListener("click", onAnchorClick, true);
      cleanup();
    };
  }, [pathname]);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && pathname === "/") {
      const el = document.querySelector(hash) as HTMLElement | null;
      if (el) {
        window.setTimeout(() => {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el, { offset: -84, immediate: true });
          } else {
            const y = el.getBoundingClientRect().top + window.scrollY - 84;
            window.scrollTo(0, Math.max(0, y));
          }
        }, 60);
        return;
      }
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return null;
}
