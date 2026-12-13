import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F5F7FA] aura-canvas flex flex-col justify-center py-8 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-[420px]">
        <Link href="/" className="mb-5 flex items-center justify-center">
          <Image
            src="/images/interntracker-logo.png"
            alt="InternTracker logo"
            width={185}
            height={38}
            priority
            className="h-[34px] sm:h-[38px] w-auto object-contain"
          />
        </Link>
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_12px_32px_-12px_rgba(23,32,51,0.1)]">
          <div className="h-[3px] w-full bg-gradient-to-r from-[#2563EB] via-[#2563EB] to-[#DC3545]/85" />
          <div className="p-5 sm:p-6">{children}</div>
        </div>
        <p className="mt-4 text-center text-[11px] text-[#64748B]">
          InternTracker · College Internship Management &amp; Tracking System
        </p>
      </div>
    </div>
  );
}
