-- Live occupancy (singleton) + server-side PIN via private_app_config.
-- After deploy, set the real owner PIN in Supabase SQL Editor, e.g.:
--   UPDATE public.private_app_config SET value = 'your_secure_pin' WHERE key = 'occupancy_pin';

CREATE TABLE public.private_app_config (
  key text PRIMARY KEY,
  value text NOT NULL
);

ALTER TABLE public.private_app_config ENABLE ROW LEVEL SECURITY;
-- Intentionally no policies: anon/authenticated cannot read or write secrets from the client.

COMMENT ON TABLE public.private_app_config IS 'Server-side secrets only (no public RLS policies). Set occupancy_pin via SQL Editor.';

INSERT INTO public.private_app_config (key, value) VALUES ('occupancy_pin', 'CHANGE_ME')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE public.live_occupancy (
  id smallint PRIMARY KEY DEFAULT 1,
  current_count int NOT NULL CHECK (current_count >= 0 AND current_count <= 40),
  capacity int NOT NULL DEFAULT 40 CHECK (capacity > 0),
  CONSTRAINT live_occupancy_singleton CHECK (id = 1)
);

COMMENT ON TABLE public.live_occupancy IS 'Singleton row (id=1). Public read; updates only via set_live_occupancy().';

INSERT INTO public.live_occupancy (id, current_count, capacity) VALUES (1, 18, 40)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.live_occupancy ENABLE ROW LEVEL SECURITY;

CREATE POLICY "live_occupancy_select_public"
ON public.live_occupancy
FOR SELECT
TO anon, authenticated
USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.live_occupancy;

CREATE OR REPLACE FUNCTION public.set_live_occupancy(p_pin text, p_count int)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stored_pin text;
BEGIN
  IF p_count < 0 OR p_count > 40 THEN
    RAISE EXCEPTION 'Count must be between 0 and 40';
  END IF;

  SELECT value INTO stored_pin FROM public.private_app_config WHERE key = 'occupancy_pin';
  IF stored_pin IS NULL THEN
    RAISE EXCEPTION 'Occupancy PIN not configured';
  END IF;
  IF p_pin IS DISTINCT FROM stored_pin THEN
    RAISE EXCEPTION 'Invalid PIN';
  END IF;

  UPDATE public.live_occupancy SET current_count = p_count WHERE id = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.set_live_occupancy(text, int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_live_occupancy(text, int) TO anon, authenticated;

COMMENT ON FUNCTION public.set_live_occupancy(text, int) IS 'Updates live_occupancy after validating PIN from private_app_config.';
