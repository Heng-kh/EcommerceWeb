import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import PageHero, { Breadcrumbs } from "../components/PageHero";
import { useStore } from "../context/StoreContext";

export default function WishlistPage() {
  const { wishlistProducts } = useStore();

  return (
    <>
      <PageHero
        eyebrow="Saved"
        title="Your Wishlist"
        text="Keep track of pairs you want to try next."
      />
      <section className="section catalog page-section">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Wishlist" }]} />
        {wishlistProducts.length === 0 ? (
          <div className="empty-page">
            <h2>No saved shoes yet</h2>
            <p>Tap the heart on any product card to add it here.</p>
            <Link to="/shop" className="solid-cta">Browse Shop</Link>
          </div>
        ) : (
          <div className="product-grid catalog-grid">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
