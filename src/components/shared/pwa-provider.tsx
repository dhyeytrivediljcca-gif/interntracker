"use client";

import { useEffect, useState } from "react";
import { Download, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaProvider() {
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => {
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                toast("New version of InternTrack is available", {
                  description: "Reload to apply the latest updates.",
                  action: {
                    label: "Reload",
                    onClick: () => {
                      newWorker.postMessage({ type: "SKIP_WAITING" });
                      window.location.reload();
                    },
                  },
                  icon: <RefreshCw className="h-4 w-4 text-[#7C3AED]" strokeWidth={2.5} />,
                  duration: 12000,
                });
              }
            });
          });
        })
        .catch(() => {
          // Service worker registration skipped in unsupported/dev environments
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
    };
  }, []);

  if (!installEvent || dismissed) return null;

  const handleInstall = async () => {
    await installEvent.prompt();
    const result = await installEvent.userChoice;
    if (result.outcome === "accepted") {
      setInstallEvent(null);
      toast.success("InternTrack installed successfully.");
    } else {
      setDismissed(true);
    }
  };

  return (
    <div className="fixed bottom-16 lg:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-40 sm:w-full sm:max-w-[360px] rounded-[16px] border-2 border-[#1E293B] bg-white shadow-[2px_2px_0_#1E293B] sm:shadow-[4px_4px_0_#1E293B] p-3.5 flex items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border-2 border-[#1E293B] bg-[#7C3AED] text-white">
        <Download className="h-4 w-4" strokeWidth={2.5} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-heading text-xs font-bold text-[#1E293B] truncate">
          Install InternTrack App
        </p>
        <p className="text-[11px] text-[#64748B] leading-snug">
          Faster access &amp; offline weekly drafts.
        </p>
      </div>
      <Button type="button" size="sm" onClick={handleInstall} className="shrink-0">
        Install
      </Button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        className="inline-flex h-12 w-12 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border-2 border-transparent text-[#64748B] hover:border-[#1E293B] hover:bg-[#FBBF24] hover:text-[#1E293B] transition-colors cursor-pointer"
      >
        <X className="h-4 w-4" strokeWidth={2.5} />
      </button>
    </div>
  );
}
