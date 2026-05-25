-- Memberships + expiry notifications (server-sent / idempotent).
-- Notes:
-- - Uses calendar-month math for end_date: end_date = (start_date + interval '1 month')::date
-- - Expiry moment: end of end_date in the gym timezone (expires at next local day start)
-- - Notification idempotency enforced by unique constraint per membership + notification_type

CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone_e164 text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.customers IS 'Gym customers. Contact fields optional depending on messaging channel.';

CREATE TABLE IF NOT EXISTS public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  -- stored for convenience; kept in sync via trigger with calendar-month rule
  end_date date NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired')),
  expired_at timestamptz,
  expiry_notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.memberships IS 'Customer memberships (1 month). end_date is calendar-month from start_date.';

CREATE INDEX IF NOT EXISTS memberships_customer_id_idx ON public.memberships (customer_id);
CREATE INDEX IF NOT EXISTS memberships_end_date_idx ON public.memberships (end_date);
CREATE INDEX IF NOT EXISTS memberships_status_idx ON public.memberships (status);

CREATE OR REPLACE FUNCTION public._apex_compute_membership_end_date(p_start_date date)
RETURNS date
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT (p_start_date + interval '1 month')::date;
$$;

CREATE OR REPLACE FUNCTION public._apex_set_membership_dates()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.end_date := public._apex_compute_membership_end_date(NEW.start_date);
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_membership_dates ON public.memberships;
CREATE TRIGGER set_membership_dates
BEFORE INSERT OR UPDATE OF start_date ON public.memberships
FOR EACH ROW
EXECUTE FUNCTION public._apex_set_membership_dates();

CREATE TABLE IF NOT EXISTS public.customer_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
  notification_type text NOT NULL,
  title text NOT NULL,
  body text NOT NULL,
  channel text NOT NULL DEFAULT 'in_app',
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);

COMMENT ON TABLE public.customer_notifications IS 'Notification outbox. Channel defaults to in_app; delivery can be expanded later.';

CREATE UNIQUE INDEX IF NOT EXISTS customer_notifications_membership_type_uniq
  ON public.customer_notifications (membership_id, notification_type);

CREATE INDEX IF NOT EXISTS customer_notifications_customer_id_idx ON public.customer_notifications (customer_id, created_at DESC);

-- RLS: keep customer PII private by default. Server jobs use service_role (bypasses RLS).
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_notifications ENABLE ROW LEVEL SECURITY;

