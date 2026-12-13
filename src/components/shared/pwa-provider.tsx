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
                  icon: <RefreshCw className="h-4 w-4 text-[#2563EB]" />,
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
    <div className="fixed bottom-16 lg:bottom-5 right-4 z-40 max-w-sm rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-lg flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
        <Download className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-[#172033]">
          Install InternTrack App
        </p>
        <p className="text-[11px] text-[#64748B]">
          Add to home screen for faster access and offline drafts.
        </p>
      </div>
      <Button type="button" size="sm" onClick={handleInstall}>
        Install
      </Button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        className="text-[#64748B] hover:text-[#172033]"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
