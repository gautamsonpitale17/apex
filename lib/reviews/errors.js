/**
 * Normalizes Supabase/PostgREST and generic errors into a user-facing string.
 * Safe to use in any project that throws similar error shapes.
 */
export function getErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (error == null) return fallback;
  if (typeof error === "string") {
    const s = error.trim();
    return s || fallback;
  }
  const msg = typeof error.message === "string" ? error.message.trim() : "";
  if (msg) return msg;
  const details = typeof error.details === "string" ? error.details.trim() : "";
  if (details) return details;
  return fallback;
}
