"use client";

import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-[#FFFDF5] flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-[24px] border-2 border-[#1E293B] bg-white p-8 text-center shadow-[4px_4px_0_#1E293B]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#1E293B] bg-[#F472B6] text-[#1E293B] shadow-[2px_2px_0_#1E293B]">
          <WifiOff className="h-6 w-6" strokeWidth={2.5} />
        </div>
        <h1 className="font-heading text-[22px] font-extrabold text-[#1E293B]">
          You are currently offline
        </h1>
        <p className="mt-2 text-[14px] text-[#64748B]">
          InternTrack requires an active connection to sync student records,
          verify internships, and submit weekly reports. Any unsaved weekly
          report drafts stored locally on this device remain safe.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Button type="button" onClick={() => window.location.reload()}>
            <RefreshCw className="h-4 w-4" strokeWidth={2.5} />
            Retry Connection
          </Button>
          <Link
            href="/student/weekly-reports"
            className="inline-flex min-h-12 sm:min-h-10 items-center justify-center rounded-full border-2 border-[#1E293B] bg-transparent px-5 font-heading text-sm font-bold text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] transition-colors"
          >
            Open Local Drafts
          </Link>
        </div>
      </div>
    </div>
  );
}
