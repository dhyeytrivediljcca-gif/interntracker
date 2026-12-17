import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen bg-[#FFFDF5] flex flex-col justify-center pt-8 pb-32 sm:py-8 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-[440px]">
        <Link
          href="/#home"
          className="mb-6 flex items-center justify-center rounded-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]"
        >
          <BrandLogo
            width={185}
            height={36}
            priority
            className="h-[34px] sm:h-[38px] w-auto object-contain"
          />
        </Link>
        <div className="overflow-hidden rounded-[24px] border-2 border-[#1E293B] bg-white shadow-[2px_2px_0_#1E293B] sm:shadow-[6px_6px_0_#1E293B]">
          <div className="h-[5px] w-full bg-[#7C3AED] border-b-2 border-[#1E293B]" />
          <div className="p-6 sm:p-7">{children}</div>
        </div>
        <p className="mt-5 text-center text-[12px] font-medium text-[#64748B]">
          InternTracker · College Internship Management &amp; Tracking System
        </p>
      </div>
    </div>
  );
}
