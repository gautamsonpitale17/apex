const GRAPH_VERSION = 'v23.0'

function normalizeE164Digits(raw) {
  if (!raw) return null
  const digits = String(raw).replace(/\D/g, '')
  if (digits.length < 10) return null
  return digits
}

export function getWhatsAppCloudConfig() {
  const accessToken = process.env.WHATSAPP_CLOUD_ACCESS_TOKEN
  const phoneNumberId = process.env.WHATSAPP_CLOUD_PHONE_NUMBER_ID
  const enabled = String(process.env.WHATSAPP_CLOUD_ENABLED || '').toLowerCase() === 'true'

  return {
    enabled,
    accessToken: accessToken?.trim() || null,
    phoneNumberId: phoneNumberId?.trim() || null,
  }
}

export async function sendWhatsAppText({ to, body }) {
  const { enabled, accessToken, phoneNumberId } = getWhatsAppCloudConfig()

  if (!enabled) {
    return { ok: false, error: 'WhatsApp Cloud sending disabled (set WHATSAPP_CLOUD_ENABLED=true).' }
  }
  if (!accessToken || !phoneNumberId) {
    return { ok: false, error: 'Missing WHATSAPP_CLOUD_ACCESS_TOKEN or WHATSAPP_CLOUD_PHONE_NUMBER_ID.' }
  }

  const toDigits = normalizeE164Digits(to)
  if (!toDigits) {
    return { ok: false, error: 'Invalid recipient phone (expected E.164 digits).' }
  }

  const resp = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toDigits,
      type: 'text',
      text: { body },
    }),
  })

  const text = await resp.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = null
  }

  if (!resp.ok) {
    return { ok: false, error: `WhatsApp API error (${resp.status})`, response: json ?? text }
  }

  const providerMessageId = json?.messages?.[0]?.id ?? null
  return { ok: true, providerMessageId, response: json }
}

