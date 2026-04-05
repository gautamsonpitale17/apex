-- Strength leaderboard: public read; updates only via RPC after occupancy_pin check.
-- Depends on public.private_app_config (occupancy_pin) from live_occupancy migration.

CREATE OR REPLACE FUNCTION public.verify_owner_pin(p_pin text)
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
END;
$$;

REVOKE ALL ON FUNCTION public.verify_owner_pin(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_owner_pin(text) TO anon, authenticated;

COMMENT ON FUNCTION public.verify_owner_pin(text) IS 'Validates owner PIN against private_app_config.occupancy_pin (same as live occupancy).';

CREATE TABLE public.strength_leaderboard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gender text NOT NULL CHECK (gender IN ('men', 'women')),
  rank_order smallint NOT NULL CHECK (rank_order >= 1 AND rank_order <= 5),
  display_name text NOT NULL,
  weight_kg numeric(6, 1) NOT NULL CHECK (weight_kg > 0),
  lift_type text NOT NULL,
  UNIQUE (gender, rank_order)
);

COMMENT ON TABLE public.strength_leaderboard IS 'Top lifts by gender/rank. Public read; writes via update_strength_leaderboard_entry().';

ALTER TABLE public.strength_leaderboard ENABLE ROW LEVEL SECURITY;

CREATE POLICY "strength_leaderboard_select_public"
ON public.strength_leaderboard
FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.strength_leaderboard (gender, rank_order, display_name, weight_kg, lift_type) VALUES
  ('men', 1, 'Akshay R.', 185, 'Bench'),
  ('men', 2, 'Vikram S.', 180, 'Bench'),
  ('men', 3, 'Rohan P.', 220, 'Deadlift'),
  ('men', 4, 'Arjun D.', 140, 'Bench'),
  ('men', 5, 'Sanjay K.', 200, 'Squat'),
  ('women', 1, 'Kavita D.', 95, 'Bench'),
  ('women', 2, 'Priya K.', 90, 'Bench'),
  ('women', 3, 'Neha M.', 110, 'Deadlift'),
  ('women', 4, 'Ananya R.', 85, 'Bench'),
  ('women', 5, 'Shruti T.', 100, 'Squat')
ON CONFLICT (gender, rank_order) DO NOTHING;

ALTER PUBLICATION supabase_realtime ADD TABLE public.strength_leaderboard;

CREATE OR REPLACE FUNCTION public.update_strength_leaderboard_entry(
  p_pin text,
  p_id uuid,
  p_display_name text,
  p_weight_kg numeric,
  p_lift_type text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stored_pin text;
  n text;
  lift text;
BEGIN
  SELECT value INTO stored_pin FROM public.private_app_config WHERE key = 'occupancy_pin';
  IF stored_pin IS NULL THEN
    RAISE EXCEPTION 'Occupancy PIN not configured';
  END IF;
  IF p_pin IS DISTINCT FROM stored_pin THEN
    RAISE EXCEPTION 'Invalid PIN';
  END IF;

  n := trim(coalesce(p_display_name, ''));
  lift := trim(coalesce(p_lift_type, ''));
  IF n = '' THEN
    RAISE EXCEPTION 'Name is required';
  END IF;
  IF lift = '' THEN
    RAISE EXCEPTION 'Lift type is required';
  END IF;
  IF p_weight_kg IS NULL OR p_weight_kg <= 0 OR p_weight_kg > 9999 THEN
    RAISE EXCEPTION 'Weight must be between 0 and 9999 kg';
  END IF;

  UPDATE public.strength_leaderboard SET
    display_name = n,
    weight_kg = p_weight_kg,
    lift_type = lift
  WHERE id = p_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Entry not found';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_strength_leaderboard_entry(text, uuid, text, numeric, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_strength_leaderboard_entry(text, uuid, text, numeric, text) TO anon, authenticated;

COMMENT ON FUNCTION public.update_strength_leaderboard_entry(text, uuid, text, numeric, text) IS 'Updates one leaderboard row after validating occupancy_pin.';
