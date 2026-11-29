import { brand } from "@brand";

/**
 * The exact SMS consent wording shown next to the buyer-form checkbox.
 * Bump SMS_CONSENT_VERSION whenever the wording changes so every stored
 * opt-in points at the text the buyer actually saw.
 */
export const SMS_CONSENT_VERSION = "sms-v1-2026-11-28";

export const SMS_CONSENT_TEXT = `Yes, text me deal alerts from ${brand.name} at the mobile number I provided. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Consent is not a condition of purchase.`;

/**
 * Normalizes a U.S. (NANP) phone number to E.164 (+1XXXXXXXXXX).
 * Returns null when the input is not a valid 10-digit U.S. number.
 */
export function toE164(value: string): string | null {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(digits)) return null;
  return `+1${digits}`;
}

/** Formats an E.164 U.S. number for display, e.g. +12025550199 -> (202) 555-0199. */
export function displayE164(value: string | null | undefined): string {
  const match = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(String(value ?? ""));
  return match ? `(${match[1]}) ${match[2]}-${match[3]}` : String(value ?? "");
}
