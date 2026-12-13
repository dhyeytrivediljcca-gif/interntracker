"use client";

import { MotionConfig } from "framer-motion";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { BrandedLoader } from "@/components/shared/branded-loader";
import { PwaProvider } from "@/components/shared/pwa-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <MotionConfig reducedMotion="user">
        <BrandedLoader />
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              borderRadius: "12px",
              borderColor: "#E5E7EB",
            },
          }}
        />
        <PwaProvider />
      </MotionConfig>
    </SessionProvider>
  );
}
