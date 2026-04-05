-- Recent joiners strip: public read; writes only via RPC after occupancy_pin check.
-- Depends on public.private_app_config (occupancy_pin) from live_occupancy migration.

CREATE TABLE public.recent_joiners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.recent_joiners IS 'Owner-managed names for the "just joined" strip. Max 25 rows (oldest trimmed on add). Newest first in UI.';

CREATE INDEX recent_joiners_created_at_idx ON public.recent_joiners (created_at DESC);

ALTER TABLE public.recent_joiners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "recent_joiners_select_public"
ON public.recent_joiners
FOR SELECT
TO anon, authenticated
USING (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.recent_joiners;

CREATE OR REPLACE FUNCTION public.add_recent_joiner(p_pin text, p_display_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stored_pin text;
  n text;
BEGIN
  SELECT value INTO stored_pin FROM public.private_app_config WHERE key = 'occupancy_pin';
  IF stored_pin IS NULL THEN
    RAISE EXCEPTION 'Occupancy PIN not configured';
  END IF;
  IF p_pin IS DISTINCT FROM stored_pin THEN
    RAISE EXCEPTION 'Invalid PIN';
  END IF;

  n := trim(coalesce(p_display_name, ''));
  IF n = '' THEN
    RAISE EXCEPTION 'Name is required';
  END IF;
  IF char_length(n) > 80 THEN
    RAISE EXCEPTION 'Name must be 80 characters or less';
  END IF;

  INSERT INTO public.recent_joiners (display_name) VALUES (n);

  DELETE FROM public.recent_joiners
  WHERE id IN (
    SELECT id FROM public.recent_joiners
    ORDER BY created_at ASC
    LIMIT GREATEST(0, (SELECT COUNT(*)::int FROM public.recent_joiners) - 25)
  );
END;
$$;

REVOKE ALL ON FUNCTION public.add_recent_joiner(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_recent_joiner(text, text) TO anon, authenticated;

COMMENT ON FUNCTION public.add_recent_joiner(text, text) IS 'Adds a joiner name after validating occupancy_pin; keeps at most 25 rows (drops oldest).';

CREATE OR REPLACE FUNCTION public.remove_recent_joiner(p_pin text, p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stored_pin text;
BEGIN
  SELECT value INTO stored_pin FROM public.private_app_config WHERE key = 'occupancy_pin';
  IF stored_pin IS NULL THEN
    RAISE EXCEPTION 'Occupancy PIN not configured';
  END IF;
  IF p_pin IS DISTINCT FROM stored_pin THEN
    RAISE EXCEPTION 'Invalid PIN';
  END IF;

  DELETE FROM public.recent_joiners WHERE id = p_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Entry not found';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.remove_recent_joiner(text, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.remove_recent_joiner(text, uuid) TO anon, authenticated;

COMMENT ON FUNCTION public.remove_recent_joiner(text, uuid) IS 'Removes one joiner row after validating occupancy_pin.';

CREATE OR REPLACE FUNCTION public.clear_recent_joiners(p_pin text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stored_pin text;
BEGIN
  SELECT value INTO stored_pin FROM public.private_app_config WHERE key = 'occupancy_pin';
  IF stored_pin IS NULL THEN
    RAISE EXCEPTION 'Occupancy PIN not configured';
  END IF;
  IF p_pin IS DISTINCT FROM stored_pin THEN
    RAISE EXCEPTION 'Invalid PIN';
  END IF;

  DELETE FROM public.recent_joiners;
END;
$$;

REVOKE ALL ON FUNCTION public.clear_recent_joiners(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.clear_recent_joiners(text) TO anon, authenticated;

COMMENT ON FUNCTION public.clear_recent_joiners(text) IS 'Clears all joiner names after validating occupancy_pin.';
