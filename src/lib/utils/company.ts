/**
 * Normalizes a company name for deduplication checks (case-insensitive, collapsed spaces,
 * strips trailing punctuation/common corporate suffixes noise while preserving core identity).
 */
export function normalizeCompanyName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
