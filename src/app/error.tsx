"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button, PLAYFUL_SECONDARY_CTA_CLASSES } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-[24px] border-2 border-[#1E293B] bg-white p-8 text-center shadow-[4px_4px_0_#1E293B]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#F472B6] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
          <AlertTriangle className="h-6 w-6" strokeWidth={2.5} />
        </div>
        <h1 className="font-heading text-[22px] font-extrabold text-[#1E293B]">
          Something went wrong
        </h1>
        <p className="mt-2 text-[14px] text-[#64748B]">
          An unexpected error occurred while rendering this view. Please try
          reloading the section.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <Button type="button" onClick={reset}>
            <RefreshCw className="h-4 w-4" strokeWidth={2.5} />
            Try Again
          </Button>
          <Link href="/" className={PLAYFUL_SECONDARY_CTA_CLASSES}>
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
