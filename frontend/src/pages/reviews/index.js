import { Fragment, useEffect, useRef, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import { Link, useLocation, useParams } from "react-router-dom";
import ReviewForm from "../../components/reviewForm";
import {
  createReview,
  getMovie,
  getSafeApiErrorMessage,
} from "../../api/client";

const getReviewKey = (review, index) => {
  const id = review?.id;
  if (typeof id === "string" || typeof id === "number") {
    return String(id);
  }
  if (id && typeof id === "object") {
    const value = id.$oid || id.hexString;
    if (value) {
      return String(value);
    }
    if (typeof id.toHexString === "function") {
      return id.toHexString();
    }
    try {
      return JSON.stringify(id);
    } catch {
      // Fall back to the stable list position for unusual serializer output.
    }
  }
  return `review-${index}`;
};

const Reviews = ({ user, onAuthenticationRequired }) => {
  const { movieId } = useParams();
  const location = useLocation();
  const revText = useRef(null);
  const activeMovieId = useRef(movieId);
  const [detail, setDetail] = useState({
    movieId: "",
    status: "loading",
    movie: null,
    reviews: [],
    error: "",
  });
  const [posting, setPosting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);

  activeMovieId.current = movieId;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setDetail({
      movieId,
      status: "loading",
      movie: null,
      reviews: [],
      error: "",
    });
    setReviewError("");
    setAuthRequired(false);
    setPosting(false);

    getMovie(movieId, controller.signal)
      .then((movie) => {
        if (!active) {
          return;
        }

        if (!movie) {
          setDetail({
            movieId,
            status: "missing",
            movie: null,
            reviews: [],
            error: "",
          });
          return;
        }

        setDetail({
          movieId,
          status: "ready",
          movie,
          reviews: Array.isArray(movie.reviewIds) ? movie.reviewIds : [],
          error: "",
        });
      })
      .catch((error) => {
        if (!active || error?.code === "ERR_CANCELED") {
          return;
        }

        setDetail({
          movieId,
          status: error?.response?.status === 404 ? "missing" : "error",
          movie: null,
          reviews: [],
          error: getSafeApiErrorMessage(
            error,
            "Unable to load this movie. Please try again.",
          ),
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [movieId]);

  const activeDetail =
    detail.movieId === movieId
      ? detail
      : { status: "loading", movie: null, reviews: [], error: "" };

  const handleReview = async (event) => {
    event.preventDefault();
    if (!user || posting) {
      return;
    }

    const reviewBody = revText.current?.value.trim() || "";
    if (!reviewBody) {
      setReviewError("Write a review before submitting.");
      return;
    }

    const submittedMovieId = movieId;
    const submittedUser = user;
    setPosting(true);
    setReviewError("");
    setAuthRequired(false);

    try {
      const review = await createReview({
        imdbId: submittedMovieId,
        reviewBody,
      });

      if (activeMovieId.current === submittedMovieId) {
        setDetail((current) =>
          current.movieId === submittedMovieId
            ? {
                ...current,
                reviews: [...current.reviews, review],
              }
            : current,
        );
        if (revText.current) {
          revText.current.value = "";
        }
      }
    } catch (error) {
      if (error?.response?.status === 401) {
        onAuthenticationRequired?.(submittedUser);
      }
      if (activeMovieId.current === submittedMovieId) {
        if (error?.response?.status === 401) {
          setAuthRequired(true);
        }
        setReviewError(
          getSafeApiErrorMessage(
            error,
            error?.response?.status === 401
              ? "Sign in to post your review."
              : "Unable to post your review. Please try again.",
          ),
        );
      }
    } finally {
      if (activeMovieId.current === submittedMovieId) {
        setPosting(false);
      }
    }
  };

  const loginLink = (
    <Link to="/login" state={{ from: location.pathname }}>
      Sign in to write a review
    </Link>
  );

  return (
    <Container>
      <Row>
        <Col>
          <h3>
            Reviews
            {activeDetail.movie?.title ? ` for ${activeDetail.movie.title}` : ""}
          </h3>
        </Col>
      </Row>

      {activeDetail.status === "loading" ? (
        <p role="status">Loading movie…</p>
      ) : null}
      {activeDetail.status === "missing" ? (
        <p role="alert">Movie not found.</p>
      ) : null}
      {activeDetail.status === "error" ? (
        <p role="alert">{activeDetail.error}</p>
      ) : null}

      {activeDetail.status === "ready" ? (
        <Row className="mt-2">
          <Col>
            {activeDetail.movie.poster ? (
              <img
                src={activeDetail.movie.poster}
                alt={activeDetail.movie.title || "Movie poster"}
              />
            ) : null}
          </Col>
          <Col>
            {user && !authRequired ? (
              <ReviewForm
                onSubmit={handleReview}
                revText={revText}
                label="Write a Review?"
                disabled={posting}
              />
            ) : (
              loginLink
            )}
            {reviewError ? <p role="alert">{reviewError}</p> : null}
            <hr />
            {activeDetail.reviews.length === 0 ? (
              <p>No reviews yet.</p>
            ) : (
              activeDetail.reviews.map((review, index) => (
                <Fragment key={getReviewKey(review, index)}>
                  <Row>
                    <Col>{review?.body || ""}</Col>
                  </Row>
                  <hr />
                </Fragment>
              ))
            )}
          </Col>
        </Row>
      ) : null}
    </Container>
  );
};

export default Reviews;
