/** Parses a positive integer query parameter, falling back when missing or invalid. */
export function parsePositiveInt(value: string | null, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** Returns the value only if it belongs to the given Prisma enum object. */
export function parseEnum<T extends string>(
  values: Record<string, T>,
  value: string | null
): T | undefined {
  return Object.values(values).find((item) => item === value);
}
