import { useState, useCallback, useMemo, memo } from "react";
import { motion } from "framer-motion";
import { TiltCard } from "./TiltCard.jsx";
import { StarRating } from "./StarRating.jsx";
import { ReviewModal } from "./ReviewModal.jsx";
import { Button } from "./Button.jsx";
import { addReview, getErrorMessage, getReviews } from "../../lib/api.js";
import { useToast } from "../context/ToastContext.jsx";
import { useReviewList } from "../hooks/useReviewList.js";

function mapTrainerRows(rows) {
  return rows.map((r) => ({
    name: r.name,
    text: r.review,
    rating: r.rating,
  }));
}

function TrainerCardComponent({ t }) {
  const [showReview, setShowReview] = useState(false);
  const [reviewerName, setReviewerName] = useState("");
  const [review, setReview] = useState("");
  const [userRating, setUserRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const addToast = useToast();

  const fetchRows = useCallback(
    () => getReviews({ type: "trainer", trainer_name: t.name }),
    [t.name]
  );

  const matchInsert = useCallback(
    (row) => row?.type === "trainer" && row?.trainer_name === t.name,
    [t.name]
  );

  const { items: reviews, loading: reviewsLoading, refresh: refreshReviews } = useReviewList({
    queryKey: t.name,
    fetchRows,
    mapRows: mapTrainerRows,
    channelName: `reviews-trainer-insert:${t.name}`,
    matchInsert,
  });

  const trainerRating = useMemo(() => {
    if (reviews.length === 0) return t.rating;
    return (
      Math.round((reviews.reduce((a, r) => a + r.rating, 0) / reviews.length) * 10) / 10
    );
  }, [reviews, t.rating]);

  const submitReview = useCallback(async () => {
    const name = reviewerName.trim();
    const text = review.trim();
    if (!name) {
      addToast("Please enter your name.", "error");
      return;
    }
    if (!text || !userRating) return;
    setSubmitting(true);
    try {
      await addReview({
        name,
        rating: userRating,
        review: text,
        type: "trainer",
        trainer_name: t.name,
      });
      setReviewerName("");
      setReview("");
      setUserRating(0);
      setShowReview(false);
      addToast(`Thanks! Your review for ${t.name} was posted.`, "success");
      await refreshReviews();
    } catch (e) {
      console.error(e);
      addToast(getErrorMessage(e, "Could not submit your review. Please try again."), "error");
    } finally {
      setSubmitting(false);
    }
  }, [reviewerName, review, userRating, t.name, refreshReviews, addToast]);

  const toggleReview = useCallback(() => setShowReview((s) => !s), []);

  const reviewModalProps = useMemo(
    () => ({
      reviewerName,
      setReviewerName,
      review,
      setReview,
      userRating,
      setUserRating,
      submitReview,
      submitting,
    }),
    [reviewerName, review, userRating, submitReview, submitting]
  );

  return (
    <TiltCard intensity={6} className="h-full">
      <motion.div
        whileHover={{y:-8}}
        transition={{type:"spring",stiffness:250,damping:20}}
        className="group relative rounded-3xl overflow-hidden border border-zinc-800 hover:border-red-600/50 bg-black h-full"
        style={{transformStyle:"preserve-3d"}}>
        <div className="relative h-72 overflow-hidden">
          <img src={t.img} alt={t.name} className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
        </div>
        <div className="p-6 relative">
          <div className="absolute -top-5 right-6 bg-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{t.exp}</div>
          <h3 className="text-xl font-black uppercase text-white mb-1 group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{t.name}</h3>
          <p className="text-red-500 text-xs font-bold uppercase tracking-widest mb-2">{t.role}</p>
          <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wide mb-3">{t.spec}</p>
          <div className="flex items-center gap-2 mb-4">
            <StarRating rating={trainerRating} />
            <span className="text-xs font-bold text-yellow-500">{trainerRating}</span>
            <span className="text-xs text-zinc-600">
              ({reviewsLoading ? "…" : reviews.length} reviews)
            </span>
          </div>
          <Button onClick={toggleReview}
            className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors">
            {showReview?"Close":"Write Review"} →
          </Button>
          {showReview && (
            <ReviewModal {...reviewModalProps} />
          )}
          {reviews.length>0 && (
            <div className="mt-3 space-y-2 max-h-28 overflow-y-auto">
              {reviews.slice(0,3).map((r,i)=>(
                <div key={i} className="bg-zinc-900/50 rounded-xl p-2">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-white">{r.name}</span>
                    <StarRating rating={r.rating} size="xs" />
                  </div>
                  <p className="text-[11px] text-zinc-400">{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </TiltCard>
  );
}

export const TrainerCard = memo(TrainerCardComponent);
