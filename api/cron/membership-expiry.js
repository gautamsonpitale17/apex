import { createClient } from '@supabase/supabase-js'
import { sendWhatsAppText } from '../lib/whatsappCloud.js'

const NOTIFICATION_TYPE = 'membership_expired'
const TITLE = 'Membership expired'
const BODY = 'Your membership is over.'

function getServerSupabase() {
  const url = process.env.SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceKey) {
    throw new Error(
      'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Set these as server env vars (never VITE_*).'
    )
  }

  return createClient(url, serviceKey, {
    auth: { persistSession: false },
  })
}

async function getGymTimezone(supabase) {
  // Prefer configured value from private_app_config if present; else fall back to server timezone (UTC on Vercel).
  const fallback = process.env.GYM_TIMEZONE || 'UTC'

  const { data, error } = await supabase
    .from('private_app_config')
    .select('value')
    .eq('key', 'gym_timezone')
    .maybeSingle()

  if (error) return fallback
  const tz = (data?.value ?? '').trim()
  return tz || fallback
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const supabase = getServerSupabase()
    const tz = await getGymTimezone(supabase)

    // We consider a membership expired once the local date (in gym tz) is AFTER end_date
    // (i.e., end_date is valid through 23:59:59 local time).
    //
    // Fetch memberships that are newly expired and not yet notified.
    // We can’t safely do "now() at time zone" comparisons via the JS client without a SQL helper,
    // so we do a conservative approach:
    // - Determine gym-local "today" in JS using Intl if available; fall back to UTC date.
    const now = new Date()
    const gymTodayIso = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now) // YYYY-MM-DD

    const { data: memberships, error: membershipsError } = await supabase
      .from('memberships')
      .select(
        'id, customer_id, end_date, status, expiry_notified_at, customers ( id, name, phone_e164 )'
      )
      .is('expiry_notified_at', null)
      .or('status.eq.active,status.is.null')
      .lt('end_date', gymTodayIso)
      .limit(500)

    if (membershipsError) {
      res.status(500).json({ error: membershipsError.message })
      return
    }

    if (!memberships?.length) {
      res.status(200).json({ ok: true, tz, checkedAt: now.toISOString(), expiredFound: 0 })
      return
    }

    const results = []
    let notificationsUpserted = 0
    let membershipsUpdated = 0

    for (const m of memberships) {
      const customer = Array.isArray(m.customers) ? m.customers[0] : m.customers
      const phone = customer?.phone_e164 ?? null

      // Ensure a single notification row exists per membership, then attempt delivery.
      const { data: notifRows, error: upsertError } = await supabase
        .from('customer_notifications')
        .upsert(
          [
            {
              customer_id: m.customer_id,
              membership_id: m.id,
              notification_type: NOTIFICATION_TYPE,
              title: TITLE,
              body: BODY,
              channel: 'whatsapp',
              delivery_status: 'pending',
            },
          ],
          { onConflict: 'membership_id,notification_type', ignoreDuplicates: true }
        )
        .select('id')

      if (upsertError) {
        results.push({ membershipId: m.id, ok: false, stage: 'upsert', error: upsertError.message })
        continue
      }
      notificationsUpserted += notifRows?.length ?? 0
      const notificationId = notifRows?.[0]?.id ?? null

      if (!phone) {
        // No phone: record failure; do not mark membership notified (so admin can fix phone and it can retry).
        if (notificationId) {
          await supabase
            .from('customer_notifications')
            .update({ delivery_status: 'failed', last_error: 'Missing customer phone_e164' })
            .eq('id', notificationId)
        }
        results.push({ membershipId: m.id, ok: false, stage: 'send', error: 'Missing phone_e164' })
        continue
      }

      const send = await sendWhatsAppText({ to: phone, body: BODY })
      if (!send.ok) {
        if (notificationId) {
          await supabase
            .from('customer_notifications')
            .update({
              delivery_status: 'failed',
              last_error: send.error,
              provider_response: send.response ?? null,
            })
            .eq('id', notificationId)
        }
        results.push({ membershipId: m.id, ok: false, stage: 'send', error: send.error })
        continue
      }

      if (notificationId) {
        await supabase
          .from('customer_notifications')
          .update({
            delivery_status: 'sent',
            sent_at: now.toISOString(),
            provider_message_id: send.providerMessageId,
            provider_response: send.response ?? null,
          })
          .eq('id', notificationId)
      }

      const { error: membershipUpdateError } = await supabase
        .from('memberships')
        .update({
          status: 'expired',
          expired_at: now.toISOString(),
          expiry_notified_at: now.toISOString(),
        })
        .eq('id', m.id)

      if (membershipUpdateError) {
        results.push({
          membershipId: m.id,
          ok: false,
          stage: 'membership_update',
          error: membershipUpdateError.message,
        })
        continue
      }

      membershipsUpdated += 1
      results.push({ membershipId: m.id, ok: true, stage: 'done', providerMessageId: send.providerMessageId })
    }

    res.status(200).json({
      ok: true,
      tz,
      checkedAt: now.toISOString(),
      expiredFound: memberships.length,
      notificationsUpserted,
      membershipsNotified: membershipsUpdated,
      results,
    })
  } catch (e) {
    res.status(500).json({ error: e?.message || String(e) })
  }
}

