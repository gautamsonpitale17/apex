-- Add delivery fields for outbound notifications (WhatsApp now; extensible later).

ALTER TABLE public.customer_notifications
ADD COLUMN IF NOT EXISTS delivery_status text NOT NULL DEFAULT 'pending'
  CHECK (delivery_status IN ('pending', 'sent', 'failed')),
ADD COLUMN IF NOT EXISTS last_error text,
ADD COLUMN IF NOT EXISTS provider_message_id text,
ADD COLUMN IF NOT EXISTS provider_response jsonb;

CREATE INDEX IF NOT EXISTS customer_notifications_delivery_status_idx
  ON public.customer_notifications (delivery_status, created_at DESC);

