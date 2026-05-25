import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })

const tz = process.env.GYM_TIMEZONE || 'UTC'
const now = new Date()
const gymTodayIso = new Intl.DateTimeFormat('en-CA', {
  timeZone: tz,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(now)

console.log('[membership-expiry-check] tz=', tz, 'gymToday=', gymTodayIso, 'now=', now.toISOString())

const { data: memberships, error } = await supabase
  .from('memberships')
  .select('id, customer_id, start_date, end_date, status, expiry_notified_at')
  .is('expiry_notified_at', null)
  .or('status.eq.active,status.is.null')
  .lt('end_date', gymTodayIso)
  .limit(50)

if (error) {
  console.error('[membership-expiry-check] query error:', error.message)
  process.exit(1)
}

console.log('[membership-expiry-check] expiredFound=', memberships?.length ?? 0)
console.log(JSON.stringify(memberships ?? [], null, 2))

