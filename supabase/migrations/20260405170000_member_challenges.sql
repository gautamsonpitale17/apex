-- Member challenges dashboard: public read; updates only via RPC after occupancy_pin check.
-- Depends on public.private_app_config (occupancy_pin) from live_occupancy migration.

CREATE TABLE public.member_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sort_order smallint NOT NULL UNIQUE CHECK (sort_order >= 1 AND sort_order <= 20),
  name text NOT NULL,
  participants integer NOT NULL CHECK (participants >= 0 AND participants <= 1000000),
  winner text NOT NULL,
  progress smallint NOT NULL CHECK (progress >= 0 AND progress <= 100),
  ended boolean NOT NULL DEFAULT false
);

COMMENT ON TABLE public.member_challenges IS 'Challenge cards for Members dashboard. Public read; writes via update_member_challenge().';

ALTER TABLE public.member_challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "member_challenges_select_public"
ON public.member_challenges
FOR SELECT
TO anon, authenticated
USING (true);

INSERT INTO public.member_challenges (sort_order, name, participants, winner, progress, ended) VALUES
  (1, '30-Day Squat Challenge', 124, 'Akshay R.', 100, true),
  (2, 'Cardio King — Oct', 89, 'In Progress', 68, false),
  (3, 'Yoga Flow 14 Days', 57, 'Kavita D.', 100, true),
  (4, 'HIIT Blitz — Nov', 43, 'In Progress', 30, false)
ON CONFLICT (sort_order) DO NOTHING;

ALTER PUBLICATION supabase_realtime ADD TABLE public.member_challenges;

CREATE OR REPLACE FUNCTION public.update_member_challenge(
  p_pin text,
  p_id uuid,
  p_name text,
  p_participants integer,
  p_winner text,
  p_progress integer,
  p_ended boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  stored_pin text;
  n text;
  w text;
BEGIN
  SELECT value INTO stored_pin FROM public.private_app_config WHERE key = 'occupancy_pin';
  IF stored_pin IS NULL THEN
    RAISE EXCEPTION 'Occupancy PIN not configured';
  END IF;
  IF p_pin IS DISTINCT FROM stored_pin THEN
    RAISE EXCEPTION 'Invalid PIN';
  END IF;

  n := trim(coalesce(p_name, ''));
  w := trim(coalesce(p_winner, ''));
  IF n = '' THEN
    RAISE EXCEPTION 'Name is required';
  END IF;
  IF w = '' THEN
    RAISE EXCEPTION 'Winner field is required';
  END IF;
  IF char_length(n) > 200 THEN
    RAISE EXCEPTION 'Name must be 200 characters or less';
  END IF;
  IF char_length(w) > 120 THEN
    RAISE EXCEPTION 'Winner must be 120 characters or less';
  END IF;
  IF p_participants IS NULL OR p_participants < 0 OR p_participants > 1000000 THEN
    RAISE EXCEPTION 'Participants must be between 0 and 1000000';
  END IF;
  IF p_progress IS NULL OR p_progress < 0 OR p_progress > 100 THEN
    RAISE EXCEPTION 'Progress must be between 0 and 100';
  END IF;

  UPDATE public.member_challenges SET
    name = n,
    participants = p_participants,
    winner = w,
    progress = p_progress,
    ended = COALESCE(p_ended, false)
  WHERE id = p_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Challenge not found';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_member_challenge(text, uuid, text, integer, text, integer, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_member_challenge(text, uuid, text, integer, text, integer, boolean) TO anon, authenticated;

COMMENT ON FUNCTION public.update_member_challenge(text, uuid, text, integer, text, integer, boolean) IS 'Updates one challenge row after validating occupancy_pin.';
