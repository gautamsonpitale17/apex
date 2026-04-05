-- Broadcast inserts (and other changes) on reviews for Realtime postgres_changes
ALTER PUBLICATION supabase_realtime ADD TABLE public.reviews;
