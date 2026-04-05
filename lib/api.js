import { supabase } from "./supabaseClient.js";
import { createReviewsClient } from "./reviews/createReviewsClient.js";

export const { getReviews, addReview } = createReviewsClient(supabase);

export { createReviewsClient } from "./reviews/createReviewsClient.js";
export { getErrorMessage } from "./reviews/errors.js";
