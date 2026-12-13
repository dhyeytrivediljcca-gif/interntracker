import path from "path";

/**
 * Strips control characters and normalizes whitespace in user-entered strings.
 */
export function sanitizeText(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

/**
 * Produces a safe basename for downloaded/uploaded filenames, preventing path traversal
 * and header injection.
 */
export function sanitizeFilename(filename: string): string {
  const base = path.basename(filename);
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
  return cleaned.slice(0, 120) || "document";
}
