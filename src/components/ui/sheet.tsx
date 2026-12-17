"use client";

import * as React from "react";
import * as SheetPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;
export const SheetClose = SheetPrimitive.Close;
export const SheetPortal = SheetPrimitive.Portal;

export const SheetOverlay = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <SheetPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-[#1E293B]/35 transition-opacity duration-200",
      className
    )}
    {...props}
  />
));
SheetOverlay.displayName = SheetPrimitive.Overlay.displayName;

export const SheetContent = React.forwardRef<
  React.ComponentRef<typeof SheetPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SheetPrimitive.Content> & {
    side?: "left" | "right";
  }
>(({ side = "left", className, children, ...props }, ref) => (
  <SheetPortal>
    <SheetOverlay />
    <SheetPrimitive.Content
      ref={ref}
      data-lenis-prevent
      className={cn(
        "fixed inset-y-0 z-50 flex flex-col bg-[#FFFDF5] border-[#1E293B] text-[#1E293B] shadow-[4px_0_0_#1E293B] focus:outline-none transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
        side === "left"
          ? "left-0 w-72 max-w-[86vw] border-r-2"
          : "right-0 w-80 max-w-[88vw] border-l-2 shadow-[-4px_0_0_#1E293B]",
        className
      )}
      {...props}
    >
      {children}
      <SheetPrimitive.Close
        aria-label="Close drawer"
        className="absolute right-3 top-3 inline-flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 border-[#1E293B] bg-white text-[#1E293B] shadow-[2px_2px_0_#1E293B] hover:bg-[#FBBF24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6] transition-colors cursor-pointer"
      >
        <X className="h-4 w-4" strokeWidth={2.5} />
      </SheetPrimitive.Close>
    </SheetPrimitive.Content>
  </SheetPortal>
));
SheetContent.displayName = SheetPrimitive.Content.displayName;

export function SheetHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col space-y-1.5 border-b-2 border-[#1E293B] px-5 py-4",
        className
      )}
      {...props}
    />
  );
}

export function SheetTitle({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      className={cn("font-heading text-base font-bold text-[#1E293B]", className)}
      {...props}
    />
  );
}
