import Link from "next/link";
import { Compass } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import {
  ButtonArrowCircle,
  PLAYFUL_PRIMARY_CTA_CLASSES,
  PLAYFUL_SECONDARY_CTA_CLASSES,
} from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FFFDF5] flex flex-col items-center justify-center p-4">
      <div className="mb-6">
        <BrandLogo width={180} height={36} priority />
      </div>
      <div className="max-w-md w-full rounded-[24px] border-2 border-[#1E293B] bg-white p-8 text-center shadow-[4px_4px_0_#1E293B]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#FBBF24] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
          <Compass className="h-6 w-6" strokeWidth={2.5} />
        </div>
        <span className="inline-flex rounded-full border-2 border-[#1E293B] bg-[#F472B6] px-3 py-0.5 font-heading text-xs font-bold text-[#1E293B]">
          404 · Page Not Found
        </span>
        <h1 className="mt-3 font-heading text-[24px] font-extrabold text-[#1E293B]">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-2 text-[14px] text-[#64748B]">
          The route you requested doesn&apos;t exist or may have moved. Head
          back to the home page or sign in to your portal.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <Link href="/" className={PLAYFUL_PRIMARY_CTA_CLASSES}>
            <span>Back to Home</span>
            <ButtonArrowCircle />
          </Link>
          <Link href="/login" className={PLAYFUL_SECONDARY_CTA_CLASSES}>
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}
