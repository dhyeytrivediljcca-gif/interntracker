"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function BrandedLoader() {
  const pathname = usePathname();
  const [routeLoading, setRouteLoading] = useState(false);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const raf = window.requestAnimationFrame(() => setRouteLoading(true));
    const hideTimer = window.setTimeout(() => setRouteLoading(false), 140);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(hideTimer);
    };
  }, [pathname]);

  if (!routeLoading) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[90] h-[3px] bg-gradient-to-r from-[#7C3AED] via-[#F472B6] to-[#FBBF24] pointer-events-none"
    />
  );
}
