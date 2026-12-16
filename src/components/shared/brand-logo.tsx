import Image from "next/image";
import { cn } from "@/lib/utils/cn";

const ICON_AND_TRACKER_CLIP =
  "polygon(0% 0%, 23% 0%, 23% 100%, 57.5% 100%, 57.5% 41%, 56.5% 41%, 56.5% 0%, 100% 0%, 100% 100%, 0% 100%)";

const INTERN_WORD_CLIP =
  "polygon(23% 0%, 56.5% 0%, 56.5% 41%, 57.5% 41%, 57.5% 100%, 23% 100%)";

export function BrandLogo({
  width = 160,
  height = 34,
  priority = false,
  className,
  wrapperClassName,
}: {
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
  wrapperClassName?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex items-center shrink-0 select-none bg-transparent",
        wrapperClassName
      )}
    >
      {/* Light mode: original full-color wordmark on transparent background */}
      <Image
        src="/images/interntracker-logo.png"
        alt="InternTracker logo"
        width={width}
        height={height}
        priority={priority}
        className={cn("dark:hidden h-7 w-auto object-contain", className)}
      />

      {/* Dark mode: transparent background with bright white "Intern" and luminous blue/red mark + "Tracker" */}
      <span className="relative hidden dark:inline-flex items-center shrink-0">
        <Image
          src="/images/interntracker-logo.png"
          alt="InternTracker logo"
          width={width}
          height={height}
          priority={priority}
          style={{ clipPath: ICON_AND_TRACKER_CLIP }}
          className={cn(
            "h-7 w-auto object-contain brightness-125 saturate-110",
            className
          )}
        />
        <Image
          src="/images/interntracker-logo.png"
          alt=""
          aria-hidden="true"
          width={width}
          height={height}
          priority={priority}
          style={{ clipPath: INTERN_WORD_CLIP }}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-contain brightness-0 invert",
            className
          )}
        />
      </span>
    </span>
  );
}
