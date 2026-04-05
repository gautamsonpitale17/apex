import { useState } from "react";

const SIZE_MAP = {
  xs: "0.7rem",
  sm: "0.85rem",
  md: "1.1rem",
  lg: "1.2rem",
  xl: "1.5rem",
};

export function StarRating({ rating = 0, onRate, size = "md", className = "" }) {
  const [hover, setHover] = useState(0);
  const fontSize = SIZE_MAP[size] ?? SIZE_MAP.md;

  if (!onRate) {
    return (
      <div
        className={`flex gap-0 ${className}`}
        role="img"
        aria-label={`${rating} out of 5 stars`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <span
            key={star}
            style={{
              color: rating >= star ? "#f59e0b" : "#3f3f46",
              fontSize,
            }}
          >
            ★
          </span>
        ))}
      </div>
    );
  }

  const display = hover || rating;
  return (
    <div className={`flex gap-1 ${className}`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className="star-btn"
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onRate(star)}
        >
          <span
            style={{
              color: display >= star ? "#f59e0b" : "#3f3f46",
              fontSize,
            }}
          >
            ★
          </span>
        </button>
      ))}
    </div>
  );
}
