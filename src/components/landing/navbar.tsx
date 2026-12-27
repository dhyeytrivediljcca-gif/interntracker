"use client";

import { useState } from "react";
import Link from "next/link";
import { SessionProvider, useSession } from "next-auth/react";
import { Menu } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import {
  ButtonArrowCircle,
  PLAYFUL_PRIMARY_CTA_CLASSES,
  PLAYFUL_SECONDARY_CTA_CLASSES,
} from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Benefits", href: "/#benefits" },
  { label: "FAQ", href: "/#faq" },
];

export function LandingNavbar({
  portalHref,
}: {
  portalHref: string | null;
}) {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      <LandingNavbarInner portalHref={portalHref} />
    </SessionProvider>
  );
}

function LandingNavbarInner({
  portalHref,
}: {
  portalHref: string | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: session } = useSession();
  const role = session?.user?.role;
  const sessionPortalHref = session?.user
    ? role === "ADMIN" || role === "SUPER_ADMIN"
      ? "/admin/dashboard"
      : "/student/dashboard"
    : null;
  const resolvedPortalHref = portalHref ?? sessionPortalHref;

  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-[#1E293B] bg-[#FFFDF5]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 sm:h-16 max-w-[68rem] items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/#home"
            className="flex items-center shrink-0 rounded-[8px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
          >
            <BrandLogo
              width={160}
              height={32}
              priority
              className="h-[28px] sm:h-[31px] w-auto object-contain"
            />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-1.5 text-[13.5px] font-semibold text-[#1E293B] transition-colors duration-200 hover:bg-[#FBBF24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {resolvedPortalHref ? (
              <Link
                href={resolvedPortalHref}
                className={PLAYFUL_PRIMARY_CTA_CLASSES}
              >
                <span>Open Dashboard</span>
                <ButtonArrowCircle />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={cn(PLAYFUL_SECONDARY_CTA_CLASSES, "px-5")}
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className={cn(PLAYFUL_PRIMARY_CTA_CLASSES, "pl-5 pr-3")}
                >
                  <span>Get Started</span>
                  <ButtonArrowCircle />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#1E293B] bg-white text-[#1E293B] shadow-[2px_2px_0_#1E293B] transition-colors hover:bg-[#FBBF24] md:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
          >
            <Menu className="h-5 w-5" strokeWidth={2.5} />
          </button>
        </div>
      </header>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="p-0">
          <SheetHeader>
            <SheetTitle className="flex items-center">
              <BrandLogo
                width={148}
                height={30}
                className="h-7 w-auto object-contain"
              />
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-1 flex-col justify-between gap-6 p-5 overflow-y-auto">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-12 items-center rounded-[12px] border-2 border-transparent px-3.5 font-heading text-[16px] font-bold text-[#1E293B] transition-colors hover:border-[#1E293B] hover:bg-[#FBBF24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex flex-col gap-3 border-t-2 border-[#1E293B] pt-5">
              {resolvedPortalHref ? (
                <Link
                  href={resolvedPortalHref}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    PLAYFUL_PRIMARY_CTA_CLASSES,
                    "w-full justify-between"
                  )}
                >
                  <span>Open Dashboard</span>
                  <ButtonArrowCircle />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className={cn(PLAYFUL_SECONDARY_CTA_CLASSES, "w-full")}
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      PLAYFUL_PRIMARY_CTA_CLASSES,
                      "w-full justify-between pl-5 pr-3"
                    )}
                  >
                    <span>Get Started</span>
                    <ButtonArrowCircle />
                  </Link>
                </>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
