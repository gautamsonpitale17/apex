import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Reveal } from "../components/Reveal.jsx";
import { SectionLabel } from "../components/SectionLabel.jsx";
import { StarRating } from "../components/StarRating.jsx";
import { ReviewModal } from "../components/ReviewModal.jsx";
import { addReview, getErrorMessage, getReviews } from "../../lib/api.js";
import { useToast } from "../context/ToastContext.jsx";
import { useReviewList } from "../hooks/useReviewList.js";

function mapRows(rows) {
  return rows.map((r) => ({
    name: r.name,
    role: "Member",
    text: r.review,
    rating: r.rating,
  }));
}

const TESTIMONIAL_QUERY_KEY = "testimonial";

export function TestimonialsSection() {
  const [cur, setCur] = useState(0);
  const [reviewerName, setReviewerName] = useState("");
  const [userReview, setUserReview] = useState("");
  const [userRating, setUserRating] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const addToast = useToast();

  const fetchRows = useCallback(() => getReviews({ type: "testimonial" }), []);

  const { items: reviews, loading: reviewsLoading, refresh: refreshReviews } = useReviewList({
    queryKey: TESTIMONIAL_QUERY_KEY,
    fetchRows,
    mapRows,
    channelName: "reviews-testimonials-insert",
    postgresFilter: "type=eq.testimonial",
  });

  useEffect(() => {
    if (reviews.length === 0) return;
    const i = setInterval(() => setCur((p) => (p + 1) % reviews.length), 3000);
    return () => clearInterval(i);
  }, [reviews.length]);

  useEffect(() => {
    if (cur >= reviews.length) setCur(0);
  }, [reviews.length, cur]);

  const submit = useCallback(async () => {
    const name = reviewerName.trim();
    const text = userReview.trim();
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
        type: "testimonial",
        trainer_name: null,
      });
      setReviewerName("");
      setUserReview("");
      setUserRating(0);
      setShowForm(false);
      addToast("Thanks! Your review was posted.", "success");
      await refreshReviews();
    } catch (e) {
      console.error(e);
      addToast(getErrorMessage(e, "Could not submit your review. Please try again."), "error");
    } finally {
      setSubmitting(false);
    }
  }, [reviewerName, userReview, userRating, refreshReviews, addToast]);

  const toggleForm = useCallback(() => setShowForm((s) => !s), []);

  const reviewModalProps = useMemo(
    () => ({
      variant: "card",
      reviewerName,
      setReviewerName,
      review: userReview,
      setReview: setUserReview,
      userRating,
      setUserRating,
      submitReview: submit,
      submitting,
    }),
    [reviewerName, userReview, userRating, submit, submitting]
  );

  return (
    <section className="py-24 md:py-32 bg-black">
      <div className="max-w-4xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal>
            <SectionLabel>Social Proof</SectionLabel>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{ fontFamily: "'Oswald', sans-serif" }}>
              MEMBER <span className="text-red-600">REVIEWS</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="flex items-center justify-center gap-3 mt-4">
              <StarRating rating={5} size="xl" />
              <span className="text-2xl font-black text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
                5.0
              </span>
              <span className="text-zinc-500 text-sm">
                ({reviewsLoading ? "…" : reviews.length} reviews)
              </span>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.2}>
          <div className="relative overflow-hidden">
            {reviews.length > 0 && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={cur}
                  initial={{ opacity: 0, x: 80 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -80 }}
                  transition={{ duration: 0.5 }}
                  className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 md:p-10"
                >
                  <div className="mb-4">
                    <StarRating rating={reviews[cur].rating} size="lg" />
                  </div>
                  <p className="text-zinc-300 text-lg leading-relaxed mb-6 italic">"{reviews[cur].text}"</p>
                  <div>
                    <div className="font-black uppercase text-white" style={{ fontFamily: "'Barlow Condensed', sans-serif" }}>
                      {reviews[cur].name}
                    </div>
                    <div className="text-xs text-red-500 font-bold uppercase tracking-widest">{reviews[cur].role}</div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
          {reviews.length > 0 && (
            <div className="flex justify-center gap-2 mt-6">
              {reviews.map((_, i) => (
                <button key={i} onClick={() => setCur(i)} className={`w-2 h-2 rounded-full transition-all ${i === cur ? "bg-red-600 w-8" : "bg-zinc-700"}`} />
              ))}
            </div>
          )}
          <div className="text-center mt-8">
            <button
              onClick={toggleForm}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-red-600 text-white px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all"
            >
              + Write a Review
            </button>
          </div>
          {showForm && <ReviewModal {...reviewModalProps} />}
        </Reveal>
      </div>
    </section>
  );
}
