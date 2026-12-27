"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function ScrollRevealSection({
  children,
  className,
  selector = "[data-reveal]",
  stagger = 0.08,
  y = 22,
  scale = 0.96,
}: {
  children: React.ReactNode;
  className?: string;
  selector?: string;
  stagger?: number;
  y?: number;
  scale?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const targets = gsap.utils.toArray<HTMLElement>(el.querySelectorAll(selector));
      if (targets.length === 0) return;

      gsap.from(targets, {
        y,
        scale,
        opacity: 0,
        duration: 0.48,
        stagger,
        ease: "back.out(1.25)",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: el,
          start: "top 84%",
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, [selector, stagger, y, scale]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}
