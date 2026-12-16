import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-canvas aura-canvas flex flex-col justify-center py-8 px-4 sm:px-6">
      <div className="fixed top-4 right-4 z-20">
        <ThemeToggle />
      </div>
      <div className="mx-auto w-full max-w-[420px]">
        <Link href="/" className="mb-5 flex items-center justify-center">
          <BrandLogo
            width={185}
            height={38}
            priority
            className="h-[34px] sm:h-[36px] w-auto object-contain"
          />
        </Link>
        <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-[var(--shadow-float)]">
          <div className="h-[2px] w-full bg-[#2563EB]" />
          <div className="p-5 sm:p-6">{children}</div>
        </div>
        <p className="mt-4 text-center text-[11px] text-muted">
          InternTracker · College Internship Management &amp; Tracking System
        </p>
      </div>
    </div>
  );
}
