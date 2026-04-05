import { getWhatsappOwnerE164 } from "./whatsappOwner.js";

/**
 * Builds wa.me URL with correctly encoded message body.
 */
export function buildStoreOrderWhatsAppUrl({ customerName, customerPhoneDisplay, lines, grandTotal, orderId, orderedAtIso }) {
  const owner = getWhatsappOwnerE164();
  const text = buildStoreOrderMessage({
    customerName,
    customerPhoneDisplay,
    lines,
    grandTotal,
    orderId,
    orderedAtIso,
  });
  return `https://wa.me/${owner}?text=${encodeURIComponent(text)}`;
}

export function buildStoreOrderMessage({ customerName, customerPhoneDisplay, lines, grandTotal, orderId, orderedAtIso }) {
  const when = orderedAtIso
    ? new Date(orderedAtIso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "";
  const header = [
    "APEX STORE ORDER",
    orderId ? `Order ID: ${orderId}` : null,
    when ? `Placed: ${when}` : null,
    "",
    `Customer: ${customerName.trim()}`,
    `Phone: ${customerPhoneDisplay}`,
    "",
    "Items:",
  ]
    .filter(Boolean)
    .join("\n");

  const body = lines
    .map((l) => `• ${l.name} × ${l.qty} @ ₹${l.unitPrice.toLocaleString("en-IN")} = ₹${l.lineTotal.toLocaleString("en-IN")}`)
    .join("\n");

  const footer = `\nGrand total: ₹${grandTotal.toLocaleString("en-IN")}\n\n— Sent from APEX Store`;

  return `${header}\n${body}${footer}`;
}
