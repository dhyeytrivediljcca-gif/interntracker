import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/landing/reveal";
import { BrandLogo } from "@/components/shared/brand-logo";

export function FinalCtaAndFooter({
  portalHref,
}: {
  portalHref: string | null;
}) {
  const year = new Date().getFullYear();

  return (
    <>
      <section className="py-12 sm:py-16 bg-canvas border-t border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <Reveal>
            <div className="cta-sapphire-banner rounded-2xl px-6 py-8 sm:px-10 sm:py-11 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-xl space-y-2">
                <p className="text-[11px] font-mono font-medium uppercase tracking-[0.08em] text-[#2563EB] dark:text-[#60A5FA]">
                  LJCCA Internship Cell
                </p>
                <h2 className="text-xl sm:text-[28px] font-semibold tracking-[-0.025em] text-foreground">
                  Make Internship Management Smarter.
                </h2>
                <p className="text-xs sm:text-[13px] text-muted-foreground leading-relaxed">
                  Bring students, internship teams, and administrators together
                  with one organized platform.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <Link
                  href={portalHref ?? "/register"}
                  className="inline-flex h-11 sm:h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 text-[13px] font-medium text-white hover:bg-[#1D4ED8] dark:hover:bg-[#3B82F6] transition-colors shadow-[0_1px_2px_rgba(15,23,42,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]"
                >
                  {portalHref
                    ? "Open Your Dashboard"
                    : "Get Started with InternTracker"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {!portalHref ? (
                  <Link
                    href="/login"
                    className="inline-flex h-11 sm:h-10 items-center justify-center rounded-lg border border-hairline-strong bg-surface/85 px-5 text-[13px] font-medium text-foreground hover:bg-subtle dark:bg-white/5 dark:hover:bg-white/10 transition-colors"
                  >
                    Login to Your Account
                  </Link>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="bg-surface border-t border-hairline">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-2.5">
              <a href="#home" className="inline-flex items-center">
                <BrandLogo
                  width={164}
                  height={34}
                  className="h-[30px] sm:h-[32px] w-auto object-contain"
                />
              </a>
              <p className="text-xs sm:text-[13px] text-muted max-w-sm leading-relaxed">
                College Internship Management &amp; Tracking Platform for
                student registration, team coordination, weekly reporting, and
                academic monitoring.
              </p>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-ink">
                Navigation
              </p>
              <ul className="grid grid-cols-2 gap-2 text-xs sm:text-[13px] text-muted">
                <li>
                  <a href="#home" className="hover:text-ink transition-colors">
                    Home
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-ink transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-ink transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#benefits" className="hover:text-ink transition-colors">
                    Benefits
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-ink transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em] text-ink">
                Access Portal
              </p>
              <ul className="space-y-2 text-xs sm:text-[13px] text-muted">
                <li>
                  <Link href="/login" className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors">
                    Login
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors">
                    Student Registration
                  </Link>
                </li>
                <li>
                  <Link
                    href="/forgot-password"
                    className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                  >
                    Forgot Password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-hairline flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
            <p>&copy; {year} InternTracker. All rights reserved.</p>
            <p>College Internship Management &amp; Tracking Platform</p>
          </div>
        </div>
      </footer>
    </>
  );
}
