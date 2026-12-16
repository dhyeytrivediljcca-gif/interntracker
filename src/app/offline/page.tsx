"use client";

import Link from "next/link";
import { RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-xl border border-hairline bg-surface p-8 text-center shadow-[var(--shadow-card)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF2F2] text-[#DC3545] dark:bg-[#DC3545]/15 dark:text-[#F87171]">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-semibold text-ink">
          You are currently offline
        </h1>
        <p className="mt-2 text-sm text-muted">
          InternTrack requires an active connection to sync student records,
          verify internships, and submit weekly reports. Any unsaved weekly
          report drafts stored locally on this device remain safe.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            type="button"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="h-4 w-4" />
            Retry Connection
          </Button>
          <Link
            href="/student/weekly-reports"
            className="inline-flex h-11 sm:h-10 items-center justify-center rounded-lg border border-hairline bg-surface px-4 text-sm font-medium text-ink hover:bg-subtle transition-colors"
          >
            Open Local Drafts
          </Link>
        </div>
      </div>
    </div>
  );
}
