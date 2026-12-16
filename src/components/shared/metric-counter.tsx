"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function MetricCounter({
  value,
  className,
}: {
  value: string | number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const numericValue =
    typeof value === "number" && Number.isFinite(value) ? value : null;

  useEffect(() => {
    const el = ref.current;
    if (!el || numericValue === null) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || numericValue === 0) {
      el.textContent = String(numericValue);
      return;
    }

    const counter = { current: 0 };
    const tween = gsap.to(counter, {
      current: numericValue,
      duration: 0.55,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = String(Math.round(counter.current));
      },
      onComplete: () => {
        el.textContent = String(numericValue);
      },
    });

    return () => {
      tween.kill();
    };
  }, [numericValue]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
