import { getErrorMessage } from "./errors.js";

/**
 * Factory: pass any Supabase client (browser, server, or from another app).
 * Returns review helpers that throw on failure so callers can handle errors uniformly.
 */
export function createReviewsClient(supabase) {
  if (!supabase?.from) {
    throw new Error("createReviewsClient: invalid Supabase client");
  }

  return {
    async addReview(data) {
      const { data: row, error } = await supabase
        .from("reviews")
        .insert({
          name: data.name,
          rating: data.rating,
          review: data.review,
          type: data.type,
          trainer_name: data.trainer_name ?? null,
        })
        .select()
        .single();

      if (error) {
        const err = new Error(getErrorMessage(error, "Could not save your review."));
        err.cause = error;
        throw err;
      }
      return row;
    },

    async getReviews({ type, trainer_name } = {}) {
      let query = supabase
        .from("reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (type) {
        query = query.eq("type", type);
      }

      if (trainer_name !== undefined) {
        if (trainer_name === null) {
          query = query.is("trainer_name", null);
        } else {
          query = query.eq("trainer_name", trainer_name);
        }
      }

      const { data, error } = await query;
      if (error) {
        const err = new Error(getErrorMessage(error, "Could not load reviews."));
        err.cause = error;
        throw err;
      }
      return data ?? [];
    },
  };
}
