import crypto from 'crypto'
import { readJson } from '../_lib/readJson.js'

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  if (a.length !== b.length) return false
  try {
    const ba = Buffer.from(a, 'hex')
    const bb = Buffer.from(b, 'hex')
    if (ba.length !== bb.length) return false
    return crypto.timingSafeEqual(ba, bb)
  } catch {
    return false
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const body = await readJson(req)
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body ?? {}

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      res.status(400).json({ ok: false, error: 'Missing required fields' })
      return
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET
    if (!keySecret) {
      res.status(500).json({ ok: false, error: 'Missing server configuration' })
      return
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`
    const expected = crypto.createHmac('sha256', keySecret).update(payload).digest('hex')

    const ok = timingSafeEqualHex(expected, String(razorpay_signature))
    if (!ok) {
      console.warn('[razorpay] verify failed', { orderId: razorpay_order_id, paymentId: razorpay_payment_id })
      res.status(400).json({ ok: false })
      return
    }

    console.log('[razorpay] verify success', { orderId: razorpay_order_id, paymentId: razorpay_payment_id })
    res.status(200).json({ ok: true })
  } catch (e) {
    const status = e?.statusCode && Number.isInteger(e.statusCode) ? e.statusCode : 500
    console.error('[razorpay] verify error', { message: e?.message || String(e) })
    res.status(status).json({ ok: false, error: e?.message || 'Server error' })
  }
}

