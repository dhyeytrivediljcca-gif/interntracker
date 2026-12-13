import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";

export function FinalCtaAndFooter({
  portalHref,
}: {
  portalHref: string | null;
}) {
  const year = new Date().getFullYear();

  return (
    <>
      <section className="py-12 sm:py-14 bg-[#F5F7FA] border-t border-[#E5E7EB]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="rounded-xl border border-[#E5E7EB] bg-white px-6 py-8 sm:px-10 sm:py-10 text-center shadow-[0_8px_24px_-14px_rgba(23,32,51,0.08)] space-y-4">
              <h2 className="text-xl sm:text-3xl font-bold text-[#172033]">
                Make Internship Management Smarter.
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] max-w-lg mx-auto leading-relaxed">
                Bring students, internship teams, and administrators together
                with one organized platform.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                <Link
                  href={portalHref ?? "/register"}
                  className="w-full sm:w-auto inline-flex h-9 sm:h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-xs sm:text-sm font-medium text-white hover:bg-[#1D4ED8] transition-colors shadow-xs"
                >
                  {portalHref
                    ? "Open Your Dashboard"
                    : "Get Started with InternTracker"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!portalHref ? (
                  <Link
                    href="/login"
                    className="w-full sm:w-auto inline-flex h-9 sm:h-10 items-center justify-center rounded-lg border border-[#E5E7EB] bg-white px-5 text-xs sm:text-sm font-medium text-[#172033] hover:bg-[#F5F7FA] transition-colors"
                  >
                    Login to Your Account
                  </Link>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="bg-white border-t border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-9">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-2.5">
              <a href="#home" className="inline-flex items-center">
                <Image
                  src="/images/interntracker-logo.png"
                  alt="InternTracker logo"
                  width={164}
                  height={34}
                  className="h-7 sm:h-8 w-auto object-contain"
                />
              </a>
              <p className="text-xs sm:text-[13px] text-[#64748B] max-w-sm leading-relaxed">
                College Internship Management &amp; Tracking Platform for
                student registration, team coordination, weekly reporting, and
                academic monitoring.
              </p>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#172033]">
                Navigation
              </p>
              <ul className="grid grid-cols-2 gap-2 text-xs sm:text-[13px] text-[#64748B]">
                <li>
                  <a href="#home" className="hover:text-[#172033]">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-[#172033]">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-[#172033]">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="hover:text-[#172033]">
                    Benefits
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#172033]">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#172033]">
                Access Portal
              </p>
              <ul className="space-y-2 text-xs sm:text-[13px] text-[#64748B]">
                <li>
                  <Link href="/login" className="hover:text-[#2563EB]">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#2563EB]">
                    Student Registration
                  </Link>
                </li>
                <li>
                  <Link
                    href="/forgot-password"
                    className="hover:text-[#2563EB]"
                  >
                    Forgot Password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E5E7EB] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
            <p>&copy; {year} InternTracker. All rights reserved.</p>
            <p>College Internship Management &amp; Tracking Platform</p>
          </div>
        </div>
      </footer>
    </>
  );
}
