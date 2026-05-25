function getRazorpayCtor() {
  return window?.Razorpay
}

async function postJson(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = data?.error || `Request failed: ${res.status}`
    throw new Error(msg)
  }
  return data
}

/**
 * Opens Razorpay Checkout and resolves after backend verification.
 * @param {{ amountInr: number, customer?: { name?: string, email?: string, contact?: string } }} args
 * @returns {Promise<{ ok: true } | { ok: false, reason: string }>}
 */
export async function handlePayment({ amountInr, customer } = {}) {
  const key = import.meta.env.VITE_RAZORPAY_KEY_ID
  if (!key) return { ok: false, reason: 'Missing VITE_RAZORPAY_KEY_ID' }

  const RazorpayCtor = getRazorpayCtor()
  if (!RazorpayCtor) return { ok: false, reason: 'Razorpay Checkout script not loaded' }

  const order = await postJson('/api/payment/create-order', { amountInr })

  return await new Promise((resolve) => {
    let finished = false
    const done = (result) => {
      if (finished) return
      finished = true
      resolve(result)
    }

    const rzp = new RazorpayCtor({
      key,
      amount: order.amount,
      currency: 'INR',
      name: 'APEX Fitness',
      description: 'Membership Payment',
      order_id: order.orderId,
      prefill: {
        name: customer?.name || '',
        email: customer?.email || '',
        contact: customer?.contact || '',
      },
      theme: { color: '#000000' },
      modal: {
        ondismiss: () => done({ ok: false, reason: 'Checkout dismissed' }),
      },
      handler: async (response) => {
        try {
          const verify = await postJson('/api/payment/verify', {
            razorpay_order_id: response?.razorpay_order_id,
            razorpay_payment_id: response?.razorpay_payment_id,
            razorpay_signature: response?.razorpay_signature,
          })

          if (verify?.ok) done({ ok: true })
          else done({ ok: false, reason: 'Payment verification failed' })
        } catch (e) {
          done({ ok: false, reason: e?.message || 'Payment verification error' })
        }
      },
    })

    rzp.on('payment.failed', () => {
      done({ ok: false, reason: 'Payment failed' })
    })

    try {
      rzp.open()
    } catch (e) {
      done({ ok: false, reason: e?.message || 'Failed to open checkout' })
    }
  })
}

