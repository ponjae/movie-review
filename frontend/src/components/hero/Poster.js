import { useState } from "react";
import "./poster.css";

// Poster image with a designed fallback when the URL is missing or broken.
const Poster = ({ src, title, className = "", loading = "lazy", decorative = false }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = src && failedSrc !== src;
  const initials = title
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className={`gold-poster ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={decorative ? "" : `Poster for ${title}`}
          loading={loading}
          decoding="async"
          width="400"
          height="600"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <div
          className="gold-poster-fallback"
          role={decorative ? undefined : "img"}
          aria-label={decorative ? undefined : `No poster available for ${title}`}
          aria-hidden={decorative ? "true" : undefined}
        >
          <span className="gold-poster-initials">{initials || "?"}</span>
          <span className="gold-poster-caption">No poster</span>
        </div>
      )}
    </div>
  );
};

export default Poster;
