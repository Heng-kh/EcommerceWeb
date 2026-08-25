import { Link } from "react-router-dom";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function ProductCard({ product, compact = false }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const saved = wishlist.includes(product.id);

  return (
    <article className={`product-card ${compact ? "compact" : ""}`}>
      <div className="product-media">
        {product.sale_price && <span className="product-badge" style={{ background: "var(--primary-color)", color: "white" }}>Sale</span>}
        {!product.sale_price && product.badge && <span className="product-badge">{product.badge}</span>}
        <Link to={`/product/${product.slug}`}>
          <img src={product.image} alt={product.name} />
        </Link>
        <div className="product-actions">
          <button aria-label={`Add ${product.name} to cart`} onClick={() => addToCart(product)}>
            <ShoppingBag size={22} />
          </button>
          <Link to={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
            <Search size={23} />
          </Link>
          <button
            aria-label={`Save ${product.name}`}
            className={saved ? "active" : ""}
            onClick={() => toggleWishlist(product.id)}
          >
            <Heart size={23} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
      </div>
      <Link to={`/product/${product.slug}`}>
        <h3>{product.name}</h3>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {product.sale_price ? (
            <>
              <p>${product.sale_price.toFixed(2)}</p>
              <p style={{ textDecoration: "line-through", color: "var(--text-light)" }}>${product.price.toFixed(2)}</p>
            </>
          ) : (
            <p>${product.price.toFixed(2)}</p>
          )}
        </div>
      </Link>
    </article>
  );
}
