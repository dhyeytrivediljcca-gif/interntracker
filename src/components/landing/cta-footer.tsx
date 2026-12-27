import Link from "next/link";
import { ScrollRevealSection } from "@/components/landing/scroll-reveal";
import { BrandLogo } from "@/components/shared/brand-logo";
import {
  ButtonArrowCircle,
  PLAYFUL_SECONDARY_CTA_CLASSES,
} from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function FinalCtaAndFooter({
  portalHref,
}: {
  portalHref: string | null;
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#FFFDF5]">
      {/* Final CTA on Violet Block with Confetti Shapes */}
      <ScrollRevealSection className="mx-auto max-w-[68rem] px-4 sm:px-6 pb-12 sm:pb-14">
        <div
          data-reveal
          className="relative overflow-hidden rounded-[20px] border-2 border-[#1E293B] bg-[#7C3AED] px-5 py-9 sm:px-10 sm:py-12 text-center shadow-[4px_4px_0_#1E293B] sm:shadow-[6px_6px_0_#1E293B]"
        >
          {/* Non-interactive Playful Confetti Shapes around Edges */}
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute left-8 top-8 h-7 w-7 rotate-12 rounded-[8px] border-2 border-[#1E293B] bg-[#FBBF24]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute right-10 top-10 h-8 w-8 rounded-full border-2 border-[#1E293B] bg-[#F472B6]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute left-14 bottom-8 h-5 w-10 -rotate-12 rounded-full border-2 border-[#1E293B] bg-[#34D399]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute right-16 bottom-8 h-6 w-6 rotate-45 rounded-[4px] border-2 border-[#1E293B] bg-[#FBBF24]"
          />

          <div className="relative z-10 mx-auto max-w-xl">
            <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#FBBF24] px-3 py-1 font-heading text-[11px] font-bold uppercase tracking-[0.06em] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
              Academic Year 2026–2027
            </span>
            <h2 className="mt-3 font-heading text-[24px] sm:text-[32px] font-extrabold leading-[1.12] text-white">
              Make Internship Management Smarter.
            </h2>
            <p className="mt-2.5 text-[14px] sm:text-[15.5px] text-white/90">
              Bring students, internship teams, and administrators together on
              one clean, organized platform.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
              <Link
                href={portalHref ?? "/register"}
                className="group inline-flex min-h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-[#1E293B] bg-[#FBBF24] px-5 py-2 font-heading text-[13.5px] font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:shadow-[3px_3px_0_#1E293B] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-white sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[5px_5px_0_#1E293B]"
              >
                <span>
                  {portalHref
                    ? "Open Your Dashboard"
                    : "Get Started with InternTracker"}
                </span>
                <ButtonArrowCircle />
              </Link>

              {!portalHref && (
                <Link
                  href="/login"
                  className={cn(
                    PLAYFUL_SECONDARY_CTA_CLASSES,
                    "bg-white px-6"
                  )}
                >
                  Login to Your Account
                </Link>
              )}
            </div>
          </div>
        </div>
      </ScrollRevealSection>

      {/* Clean Playful Footer */}
      <div className="border-t-2 border-[#1E293B] bg-white">
        <div className="mx-auto max-w-[68rem] px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <BrandLogo width={160} height={32} priority={false} />
              <p className="mt-3 max-w-sm text-[13.5px] leading-[1.6] text-[#64748B]">
                College Internship Management &amp; Tracking Platform for
                student internship registrations, teams, weekly reporting, and
                cohort analytics.
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-[#1E293B] mb-3">
                Navigation
              </p>
              <ul className="space-y-2 text-[14px] font-medium text-[#64748B]">
                <li>
                  <Link href="/#home" className="hover:text-[#7C3AED] transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/#features" className="hover:text-[#7C3AED] transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="hover:text-[#7C3AED] transition-colors">
                    How It Works
                  </Link>
                </li>
                <li>
                  <Link href="/#benefits" className="hover:text-[#7C3AED] transition-colors">
                    Benefits
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="hover:text-[#7C3AED] transition-colors">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="font-heading text-[12px] font-bold uppercase tracking-[0.08em] text-[#1E293B] mb-3">
                Portal Access
              </p>
              <ul className="space-y-2 text-[14px] font-medium text-[#64748B]">
                <li>
                  <Link href="/login" className="hover:text-[#7C3AED] transition-colors">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#7C3AED] transition-colors">
                    Get Started
                  </Link>
                </li>
                <li>
                  <Link href="/forgot-password" className="hover:text-[#7C3AED] transition-colors">
                    Forgot Password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t-2 border-[#E2E8F0] pt-6 text-[13px] font-medium text-[#64748B]">
            <span>&copy; {year} InternTracker · College Internship Management System</span>
            <span>LJCCA Academic Portal</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
