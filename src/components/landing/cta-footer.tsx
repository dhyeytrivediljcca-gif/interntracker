import Link from "next/link";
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
      <div className="mx-auto max-w-[72rem] px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="relative overflow-hidden rounded-[24px] border-2 border-[#1E293B] bg-[#7C3AED] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-[4px_4px_0_#1E293B] sm:shadow-[8px_8px_0_#1E293B]">
          {/* Non-interactive Playful Confetti Shapes around Edges */}
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute left-8 top-8 h-8 w-8 rotate-12 rounded-[8px] border-2 border-[#1E293B] bg-[#FBBF24]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute right-10 top-10 h-10 w-10 rounded-full border-2 border-[#1E293B] bg-[#F472B6]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute left-14 bottom-8 h-6 w-12 -rotate-12 rounded-full border-2 border-[#1E293B] bg-[#34D399]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:block absolute right-16 bottom-8 h-7 w-7 rotate-45 rounded-[4px] border-2 border-[#1E293B] bg-[#FBBF24]"
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <span className="inline-flex items-center rounded-full border-2 border-[#1E293B] bg-[#FBBF24] px-3.5 py-1 font-heading text-[12px] font-bold uppercase tracking-[0.06em] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
              Academic Year 2026–2027
            </span>
            <h2 className="mt-4 font-heading text-[31px] sm:text-[42px] font-extrabold leading-[1.1] text-white">
              Make Internship Management Smarter.
            </h2>
            <p className="mt-3 text-[16px] sm:text-[18px] text-white/90">
              Bring students, internship teams, and administrators together on
              one clean, organized platform.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
              <Link
                href={portalHref ?? "/register"}
                className="group inline-flex min-h-12 items-center justify-center gap-2.5 whitespace-nowrap rounded-full border-2 border-[#1E293B] bg-[#FBBF24] px-6 py-2.5 font-heading text-[15px] font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-white sm:hover:-translate-x-0.5 sm:hover:-translate-y-0.5 sm:hover:shadow-[6px_6px_0_#1E293B]"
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
      </div>

      {/* Clean Playful Footer */}
      <div className="border-t-2 border-[#1E293B] bg-white">
        <div className="mx-auto max-w-[72rem] px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="md:col-span-6">
              <BrandLogo width={172} height={34} priority={false} />
              <p className="mt-3 max-w-sm text-[14px] leading-[1.6] text-[#64748B]">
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
