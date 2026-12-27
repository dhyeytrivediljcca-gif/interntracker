"use client";

import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { BrandedLoader } from "@/components/shared/branded-loader";
import { LenisProvider } from "@/components/shared/lenis-provider";
import { PwaProvider } from "@/components/shared/pwa-provider";
import { RefreshLoader } from "@/components/shared/refresh-loader";
import { TooltipProvider } from "@/components/ui/tooltip";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={180}>
          <LenisProvider />
          <RefreshLoader />
          <BrandedLoader />
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{
              style: {
                borderRadius: "16px",
                border: "2px solid #1E293B",
                boxShadow: "4px 4px 0 #1E293B",
                background: "#FFFFFF",
                color: "#1E293B",
              },
            }}
          />
          <PwaProvider />
        </TooltipProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
