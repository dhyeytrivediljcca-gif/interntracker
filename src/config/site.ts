export const SITE_CONFIG = {
  name: "InternTrack",
  shortName: "InternTrack",
  description: "College Internship Management & Tracking Progressive Web Application",
  defaultAcademicYear: "2026-2027",
  maxTeamSize: 6,
  maxAdditionalMembers: 5,
  // Vercel rejects request bodies above 4.5 MB
  maxUploadBytes: 4 * 1024 * 1024,
  maxUploadLabel: "4 MB",
  allowedUploadMimeTypes: [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
  ] as const,
} as const;

export const DESIGN_TOKENS = {
  white: "#FFFFFF",
  primaryViolet: "#7C3AED",
  accentViolet: "#8B5CF6",
  accentPink: "#F472B6",
  accentAmber: "#FBBF24",
  accentMint: "#34D399",
  background: "#FFFDF5",
  foreground: "#1E293B",
  secondaryText: "#64748B",
  border: "#E2E8F0",
} as const;

/**
 * Resolves the canonical public application URL across Vercel, custom domains, and localhost.
 */
export function getAppUrl(req?: Request): string {
  const envUrl =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.AUTH_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");

  if (envUrl) {
    try {
      return new URL(envUrl).origin;
    } catch {
      // fall through to request origin or localhost
    }
  }

  if (req?.url) {
    try {
      return new URL(req.url).origin;
    } catch {
      // fall through
    }
  }

  return "http://localhost:3000";
}
