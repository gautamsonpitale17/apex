import { memo } from "react";
import { motion } from "framer-motion";
import { StarRating } from "./StarRating.jsx";
import { Button } from "./Button.jsx";

const NAME_MAX = 100;
const REVIEW_MAX = 2000;

export const ReviewModal = memo(function ReviewModal({
  reviewerName,
  setReviewerName,
  review,
  setReview,
  userRating,
  setUserRating,
  submitReview,
  variant = "inline",
  submitting = false,
}) {
  const nameInputClass =
    "w-full mt-2 bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors";

  if (variant === "card") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-4"
      >
        <div>
          <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">
            Your Rating
          </label>
          <div className="mt-2">
            <StarRating rating={userRating} onRate={setUserRating} size="xl" />
          </div>
        </div>
        <div>
          <label htmlFor="review-modal-name" className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">
            Your Name
          </label>
          <input
            id="review-modal-name"
            type="text"
            value={reviewerName}
            onChange={(e) => setReviewerName(e.target.value)}
            maxLength={NAME_MAX}
            autoComplete="name"
            placeholder="How you want to appear"
            required
            className={nameInputClass}
          />
        </div>
        <div>
          <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">
            Your Review
          </label>
          <textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={3}
            maxLength={REVIEW_MAX}
            placeholder="Share your APEX experience..."
            className="w-full mt-2 bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none resize-none transition-colors"
          />
        </div>
        <button
          type="button"
          onClick={submitReview}
          disabled={submitting}
          className="w-full bg-red-600 hover:bg-red-500 disabled:hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors"
        >
          {submitting ? "Submitting…" : "Submit Review"}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      className="mt-3 space-y-2"
    >
      <div className="flex items-center gap-2">
        <span className="text-xs text-zinc-500">Your rating:</span>
        <StarRating rating={userRating} onRate={setUserRating} />
      </div>
      <div>
        <label htmlFor="review-modal-name-inline" className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">
          Your Name
        </label>
        <input
          id="review-modal-name-inline"
          type="text"
          value={reviewerName}
          onChange={(e) => setReviewerName(e.target.value)}
          maxLength={NAME_MAX}
          autoComplete="name"
          placeholder="Display name"
          required
          className="w-full mt-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-red-600 transition-colors"
        />
      </div>
      <textarea
        value={review}
        onChange={(e) => setReview(e.target.value)}
        placeholder="Share your experience..."
        rows={2}
        maxLength={REVIEW_MAX}
        className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none resize-none focus:border-red-600 transition-colors"
      />
      <Button
        onClick={submitReview}
        disabled={submitting}
        className="w-full bg-red-600 hover:bg-red-500 disabled:hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors"
      >
        {submitting ? "Submitting…" : "Submit"}
      </Button>
    </motion.div>
  );
});
