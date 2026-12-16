"use client";

import { MotionConfig } from "framer-motion";
import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { BrandedLoader } from "@/components/shared/branded-loader";
import { LenisProvider } from "@/components/shared/lenis-provider";
import { PwaProvider } from "@/components/shared/pwa-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <SessionProvider>
        <MotionConfig reducedMotion="user">
          <TooltipProvider delayDuration={180}>
            <LenisProvider />
            <BrandedLoader />
            {children}
            <Toaster
              position="top-right"
              richColors
              closeButton
              toastOptions={{
                style: {
                  borderRadius: "12px",
                  background: "var(--bg-surface)",
                  color: "var(--text-primary)",
                  borderColor: "var(--border)",
                },
              }}
            />
            <PwaProvider />
          </TooltipProvider>
        </MotionConfig>
      </SessionProvider>
    </ThemeProvider>
  );
}
