import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, ShoppingBag, Star, Send } from "lucide-react";
import { Breadcrumbs } from "../components/PageHero";
import ProductCard from "../components/ProductCard";
import ProductGallery from "../components/ProductGallery";
import { useStore } from "../context/StoreContext";
import { fetchProduct, fetchProductReviews, submitReview, isApiEnabled } from "../api/client";

function Stars({ rating, size = 16, interactive = false, onChange }) {
  return (
    <div className="stars-row" role={interactive ? "radiogroup" : "img"} aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={`star-btn${star <= rating ? " filled" : ""}`}
          onClick={() => interactive && onChange?.(star)}
          disabled={!interactive}
          aria-label={`${star} star`}
        >
          <Star size={size} fill={star <= rating ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const { products, getProductBySlug, addToCart, toggleWishlist, wishlist, user, addRecentlyViewed, recentlyViewedProducts } = useStore();
  const [product, setProduct] = useState(() => getProductBySlug(slug));
  const [loading, setLoading] = useState(isApiEnabled() && !getProductBySlug(slug));
  const [reviews, setReviews] = useState([]);
  const [reviewMeta, setReviewMeta] = useState({ average_rating: 0, total: 0 });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  useEffect(() => {
    const local = getProductBySlug(slug);
    if (local) {
      setProduct(local);
      addRecentlyViewed(local.id);
      setLoading(false);
      return undefined;
    }

    if (!isApiEnabled()) {
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);

    fetchProduct(slug)
      .then((item) => {
        if (!cancelled) {
          setProduct(item);
          addRecentlyViewed(item.id);
        }
      })
      .catch(() => {
        if (!cancelled) setProduct(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, getProductBySlug]);

  useEffect(() => {
    if (!isApiEnabled() || !slug) return;

    let cancelled = false;
    fetchProductReviews(slug)
      .then((result) => {
        if (!cancelled && result) {
          setReviews(result.data || []);
          setReviewMeta(result.meta || { average_rating: 0, total: 0 });
        }
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [slug]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user || !product) return;

    setReviewSubmitting(true);
    setReviewMessage("");
    setReviewError("");

    try {
      const token = localStorage.getItem("steavkicks_token");
      const result = await submitReview(token, product.id, {
        rating: reviewForm.rating,
        comment: reviewForm.comment || null,
      });
      setReviews((prev) => [result.data, ...prev]);
      setReviewMeta((prev) => ({
        total: prev.total + 1,
        average_rating: ((prev.average_rating * prev.total) + reviewForm.rating) / (prev.total + 1),
      }));
      setReviewForm({ rating: 5, comment: "" });
      setReviewMessage("Review submitted successfully!");
    } catch (err) {
      setReviewError(err.message || "Failed to submit review.");
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return <p className="api-status page-section">Loading product...</p>;
  }

  if (!product) {
    return (
      <section className="section page-section empty-page">
        <h1>Product not found</h1>
        <Link to="/shop" className="solid-cta">Back to Shop</Link>
      </section>
    );
  }

  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const recentlyViewed = recentlyViewedProducts.filter(item => item.id !== product.id).slice(0, 4);
  const saved = wishlist.includes(product.id);
  const hasReviewed = reviews.some((r) => r.user_name === user?.name);

  const calculateTimeLeft = () => {
    if (!product.sale_end_date) return null;
    const difference = new Date(product.sale_end_date) - new Date();
    if (difference <= 0) return null;

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    if (!product?.sale_end_date) return;
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, [product]);

  return (
    <>
      <section className="section product-detail page-section">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/" },
            { label: "Shop", to: "/shop" },
            { label: product.name },
          ]}
        />
        <div className="product-detail-grid">
          <ProductGallery product={product} />
          <div className="product-detail-copy">
            <p>{product.category}</p>
            <h1>{product.name}</h1>
            <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              {product.sale_price ? (
                <>
                  <strong className="product-price">${product.sale_price.toFixed(2)}</strong>
                  <strong className="product-price" style={{ textDecoration: "line-through", color: "var(--text-light)", fontSize: "1.25rem" }}>${product.price.toFixed(2)}</strong>
                </>
              ) : (
                <strong className="product-price">${product.price.toFixed(2)}</strong>
              )}
            </div>
            {timeLeft && (
              <div className="flash-sale-banner" style={{ background: "var(--primary-color)", color: "white", padding: "0.5rem 1rem", borderRadius: "8px", display: "inline-flex", gap: "1rem", marginTop: "1rem", alignItems: "center" }}>
                <strong>Flash Sale Ends In:</strong>
                <span style={{ fontFamily: "monospace", fontSize: "1.2rem" }}>
                  {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
                </span>
              </div>
            )}
            {reviewMeta.total > 0 && (
              <div className="product-rating-summary">
                <Stars rating={Math.round(reviewMeta.average_rating)} size={16} />
                <span>{reviewMeta.average_rating.toFixed(1)} ({reviewMeta.total} {reviewMeta.total === 1 ? "review" : "reviews"})</span>
              </div>
            )}
            {product.stock !== undefined && product.stock <= 5 && product.stock > 0 && (
              <div style={{ color: "#d97706", fontWeight: "600", marginTop: "0.5rem" }}>
                Only {product.stock} left in stock - order soon.
              </div>
            )}
            {product.stock === 0 && (
              <div style={{ color: "#dc2626", fontWeight: "600", marginTop: "0.5rem" }}>
                Out of Stock
              </div>
            )}
            <p className="product-description">
              Comfort-first footwear designed for daily wear. Lightweight build, clean lines,
              and versatile styling for street and sport looks.
            </p>
            <div className="product-detail-actions">
              <button type="button" className="solid-cta product-add-btn" onClick={() => addToCart(product)}>
                <ShoppingBag size={18} />
                Add to Cart
              </button>
              <button
                type="button"
                className={`wishlist-btn ${saved ? "active" : ""}`}
                aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
                onClick={() => toggleWishlist(product.id)}
              >
                <Heart size={20} fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
            <ul className="product-meta">
              <li>Free shipping over $120</li>
              <li>30-day exchange policy</li>
              <li>Ships in 2–4 business days</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section page-section reviews-section">
        <div className="catalog-heading">
          <div>
            <p>Customer Feedback</p>
            <h2>Reviews {reviewMeta.total > 0 ? `(${reviewMeta.total})` : ""}</h2>
          </div>
        </div>

        {user && !hasReviewed && isApiEnabled() && (
          <form className="review-form" onSubmit={handleSubmitReview}>
            <h3>Write a Review</h3>
            <div className="review-form-rating">
              <span>Your Rating:</span>
              <Stars rating={reviewForm.rating} size={22} interactive onChange={(r) => setReviewForm((f) => ({ ...f, rating: r }))} />
            </div>
            <textarea
              placeholder="Share your experience with this product..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
              rows={3}
              maxLength={1000}
            />
            <button type="submit" className="solid-cta" disabled={reviewSubmitting}>
              <Send size={16} />
              <span>{reviewSubmitting ? "Submitting..." : "Submit Review"}</span>
            </button>
            {reviewMessage && <p className="auth-message">{reviewMessage}</p>}
            {reviewError && <p className="auth-error">{reviewError}</p>}
          </form>
        )}

        {!user && isApiEnabled() && (
          <p className="review-login-prompt">
            <Link to="#" onClick={(e) => { e.preventDefault(); document.querySelector('[aria-label="Account"]')?.click(); }}>Log in</Link> to write a review.
          </p>
        )}

        {reviews.length === 0 ? (
          <p className="review-empty">No reviews yet. Be the first to share your thoughts!</p>
        ) : (
          <div className="review-list">
            {reviews.map((review) => (
              <article key={review.id} className="review-card">
                <div className="review-card-head">
                  <div>
                    <strong>{review.user_name}</strong>
                    <span>{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  <Stars rating={review.rating} size={14} />
                </div>
                {review.comment && <p>{review.comment}</p>}
              </article>
            ))}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="section page-section">
          <div className="catalog-heading">
            <div>
              <p>You may also like</p>
              <h2>Related Products</h2>
            </div>
          </div>
          <div className="product-grid catalog-grid">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {recentlyViewed.length > 0 && (
        <section className="section page-section">
          <div className="catalog-heading">
            <div>
              <p>Your history</p>
              <h2>Recently Viewed</h2>
            </div>
          </div>
          <div className="product-grid catalog-grid">
            {recentlyViewed.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

