"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

export function BrandedLoader() {
  const pathname = usePathname();
  const [routeLoading, setRouteLoading] = useState(false);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    let hideTimer: number | undefined;
    const raf = window.requestAnimationFrame(() => {
      setRouteLoading(true);
      hideTimer = window.setTimeout(() => setRouteLoading(false), 320);
    });

    return () => {
      window.cancelAnimationFrame(raf);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {routeLoading && (
        <>
          <motion.div
            key="route-progress-indicator"
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0.95 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.34, 1.56, 0.64, 1] }}
            className="fixed top-0 left-0 right-0 z-[90] h-[3px] origin-left bg-gradient-to-r from-[#7C3AED] via-[#F472B6] to-[#FBBF24] pointer-events-none"
          />
          <motion.div
            key="route-icon-pill"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, scale: 0.9, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
            className="fixed right-4 top-20 z-[90] hidden sm:inline-flex items-center gap-2 rounded-full border-2 border-[#1E293B] bg-white px-3 py-1.5 font-heading text-[12px] font-bold text-[#1E293B] shadow-[3px_3px_0_#1E293B] pointer-events-none"
          >
            <Image
              src="/images/interntracker-icon.svg"
              alt=""
              width={18}
              height={18}
              className="h-4.5 w-4.5 object-contain"
            />
            <span>Loading...</span>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
