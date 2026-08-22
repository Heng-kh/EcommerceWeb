import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { Breadcrumbs } from "../components/PageHero";
import ProductCard from "../components/ProductCard";
import ProductGallery from "../components/ProductGallery";
import { useStore } from "../context/StoreContext";
import { fetchProduct, isApiEnabled } from "../api/client";

export default function ProductPage() {
  const { slug } = useParams();
  const { products, getProductBySlug, addToCart, toggleWishlist, wishlist } = useStore();
  const [product, setProduct] = useState(() => getProductBySlug(slug));
  const [loading, setLoading] = useState(isApiEnabled() && !getProductBySlug(slug));

  useEffect(() => {
    const local = getProductBySlug(slug);
    if (local) {
      setProduct(local);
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
        if (!cancelled) setProduct(item);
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
  const saved = wishlist.includes(product.id);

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
            <strong className="product-price">${product.price.toFixed(2)}</strong>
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
    </>
  );
}
