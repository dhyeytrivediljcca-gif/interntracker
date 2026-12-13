import type { Metadata } from "next";
import { BenefitsSection } from "@/components/landing/benefits-section";
import { FinalCtaAndFooter } from "@/components/landing/cta-footer";
import { FaqSection } from "@/components/landing/faq-section";
import { FeaturesSection } from "@/components/landing/features-section";
import { HeroSection } from "@/components/landing/hero-section";
import { HowItWorksSection } from "@/components/landing/how-it-works";
import { LandingNavbar } from "@/components/landing/navbar";
import { ProblemSolutionSection } from "@/components/landing/problem-solution";
import { ProductPreviewSection } from "@/components/landing/product-preview";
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
        url: "/images/interntracker-logo.png",
        alt: "InternTracker logo",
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
    <div className="min-h-screen bg-white text-[#172033] flex flex-col">
      <LandingNavbar portalHref={portalHref} />
      <main className="flex-1">
        <HeroSection portalHref={portalHref} />
        <ProblemSolutionSection />
        <FeaturesSection />
        <HowItWorksSection />
        <BenefitsSection portalHref={portalHref} />
        <ProductPreviewSection />
        <FaqSection />
      </main>
      <FinalCtaAndFooter portalHref={portalHref} />
    </div>
  );
}
