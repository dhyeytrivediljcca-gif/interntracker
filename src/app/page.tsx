import type { Metadata } from "next";
import { BenefitsSection } from "@/components/landing/benefits-section";
import { FinalCtaAndFooter } from "@/components/landing/cta-footer";
import { FaqSection } from "@/components/landing/faq-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { LandingNavbar } from "@/components/landing/navbar";
import { MarqueeStrip } from "@/components/landing/marquee-strip";
import { auth } from "@/lib/auth/auth";
import { isAdminRole } from "@/lib/permissions";

export const metadata: Metadata = {
  title: "InternTracker — Manage Internships. Track Progress. Build Careers.",
  description:
    "One unified platform for students and colleges to manage internships, collaborate with teams, submit weekly progress reports, and monitor internship activities.",
  openGraph: {
    title: "InternTracker — College Internship Management & Tracking Platform",
    description:
      "Register internships, collaborate with teams, submit weekly progress reports, and monitor college internship analytics in one platform.",
    type: "website",
    siteName: "InternTracker",
    images: [
      {
        url: "/images/og-interntracker.png",
        width: 1200,
        height: 630,
        alt: "InternTracker — College Internship Management & Tracking Platform",
      },
    ],
  },
};

export default async function HomePage() {
  const session = await auth();
  const portalHref = session?.user
    ? isAdminRole(session.user.role)
      ? "/admin/dashboard"
      : "/student/dashboard"
    : null;

  return (
    <div className="min-h-screen bg-[#FFFDF5] text-[#1E293B] flex flex-col">
      <LandingNavbar portalHref={portalHref} />
      <main className="flex-1">
        <HeroSection portalHref={portalHref} />
        <MarqueeStrip />
        <FeaturesSection />
        <HowItWorksSection />
        <BenefitsSection portalHref={portalHref} />
        <FaqSection />
      </main>
      <FinalCtaAndFooter portalHref={portalHref} />
    </div>
  );
}
