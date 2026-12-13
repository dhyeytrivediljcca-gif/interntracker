export const SITE_CONFIG = {
  name: "InternTrack",
  shortName: "InternTrack",
  description: "College Internship Management & Tracking Progressive Web Application",
  defaultAcademicYear: "2026-2027",
  maxTeamSize: 6,
  maxAdditionalMembers: 5,
  maxUploadBytes: 5 * 1024 * 1024, // 5 MB
  allowedUploadMimeTypes: [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
  ] as const,
} as const;

export const DESIGN_TOKENS = {
  white: "#FFFFFF",
  primaryBlue: "#2563EB",
  accentRed: "#DC3545",
  background: "#F5F7FA",
  darkText: "#172033",
  secondaryText: "#64748B",
  successGreen: "#16A36A",
  border: "#E5E7EB",
} as const;
