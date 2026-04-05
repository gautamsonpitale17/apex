/**
 * Owner WhatsApp for store orders (E.164 digits only, no +).
 * Set VITE_WHATSAPP_OWNER in .env (e.g. 918010927603).
 */
const FALLBACK_OWNER_E164 = "918010927603";

export function getWhatsappOwnerE164() {
  const raw = import.meta.env.VITE_WHATSAPP_OWNER;
  if (typeof raw === "string" && raw.trim()) {
    const digits = raw.replace(/\D/g, "");
    if (digits.length >= 10) return digits;
  }
  return FALLBACK_OWNER_E164;
}
