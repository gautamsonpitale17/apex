/** Digits only */
export function digitsOnly(input) {
  return String(input ?? "").replace(/\D/g, "");
}

/**
 * Basic mobile validation: 10-digit Indian mobile (starts 6–9) after stripping non-digits.
 * Matches the contact form pattern used elsewhere on the site.
 */
export function isValidMobilePhone(input) {
  const d = digitsOnly(input);
  return /^\d{10}$/.test(d) && /^[6-9]/.test(d);
}
