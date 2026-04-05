-- Reviews table
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review text NOT NULL,
  type text NOT NULL CHECK (type IN ('trainer', 'testimonial')),
  trainer_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.reviews IS 'User-submitted reviews (trainer or testimonial).';

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Public read (anon + authenticated)
CREATE POLICY "reviews_select_public"
ON public.reviews
FOR SELECT
TO anon, authenticated
USING (true);

-- Public insert (anon + authenticated)
CREATE POLICY "reviews_insert_public"
ON public.reviews
FOR INSERT
TO anon, authenticated
WITH CHECK (true);
