import { getRazorpay } from '../_lib/razorpayClient.js'
import { readJson } from '../_lib/readJson.js'

function isPositiveNumber(n) {
  return typeof n === 'number' && Number.isFinite(n) && n > 0
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const body = await readJson(req)
    const { amountInr, receipt, notes } = body ?? {}

    if (!isPositiveNumber(amountInr)) {
      res.status(400).json({ error: 'amountInr must be a positive number' })
      return
    }

    const amount = Math.round(amountInr * 100) // paise
    if (!Number.isInteger(amount) || amount <= 0) {
      res.status(400).json({ error: 'Invalid amount after conversion' })
      return
    }

    const razorpay = getRazorpay()
    const order = await razorpay.orders.create({
      amount,
      currency: 'INR',
      ...(receipt ? { receipt: String(receipt) } : {}),
      ...(notes && typeof notes === 'object' ? { notes } : {}),
    })

    console.log('[razorpay] order created', { orderId: order.id, amount, currency: order.currency })

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    })
  } catch (e) {
    const status = e?.statusCode && Number.isInteger(e.statusCode) ? e.statusCode : 500
    console.error('[razorpay] create-order failed', { message: e?.message || String(e) })
    res.status(status).json({ error: e?.message || 'Server error' })
  }
}

