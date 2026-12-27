export const ENROLLMENT_NO_REGEX = /^\d{10}$/;
export const PHONE_10_REGEX = /^(?:\+91[\s-]?)?\d{10}$/;

export function isValidEnrollmentNo(value: string): boolean {
  return ENROLLMENT_NO_REGEX.test(value.trim());
}

export function isValidPhone10(value: string): boolean {
  return PHONE_10_REGEX.test(value.trim());
}
