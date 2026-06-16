import { allowedUserEmail } from "@/lib/env";

export const normalizeEmail = (email: string | null | undefined): string =>
  email?.trim().toLowerCase() ?? "";

export function isAllowedEmail(email: string | null | undefined): boolean {
  const configuredAllowedEmail = normalizeEmail(allowedUserEmail);

  if (!configuredAllowedEmail) {
    return false;
  }

  return normalizeEmail(email) === configuredAllowedEmail;
}
