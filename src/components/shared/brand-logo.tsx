import Image from "next/image";
import { cn } from "@/lib/utils/cn";

export function BrandLogo({
  width = 172,
  height = 34,
  priority = false,
  variant = "light",
  iconOnly = false,
  className,
  wrapperClassName,
}: {
  width?: number;
  height?: number;
  priority?: boolean;
  variant?: "light" | "dark";
  iconOnly?: boolean;
  className?: string;
  wrapperClassName?: string;
}) {
  if (iconOnly) {
    return (
      <span
        className={cn(
          "relative inline-flex items-center shrink-0 select-none bg-transparent",
          wrapperClassName
        )}
      >
        <Image
          src="/images/interntracker-icon.png"
          alt="InternTracker icon"
          width={36}
          height={36}
          priority={priority}
          className={cn("h-8 w-8 object-contain", className)}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative inline-flex items-center shrink-0 select-none bg-transparent",
        wrapperClassName
      )}
    >
      <Image
        src={
          variant === "dark"
            ? "/images/interntracker-logo-dark.svg"
            : "/images/interntracker-logo.png"
        }
        alt="InternTracker logo"
        width={width}
        height={height}
        priority={priority}
        className={cn("h-8 w-auto object-contain", className)}
      />
    </span>
  );
}
