import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import PageHero, { Breadcrumbs } from "../components/PageHero";
import { useStore } from "../context/StoreContext";

export default function FeaturedPage() {
  const { featuredProducts } = useStore();

  return (
    <>
      <PageHero
        eyebrow="Featured"
        title="New & Hot Picks"
        text="Hand-picked styles with launch badges and standout silhouettes."
        image="https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=2200&q=90"
      />
      <section className="section catalog page-section">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Featured" }]} />
        <div className="catalog-heading">
          <div>
            <p>Editor's Choice</p>
            <h2>{featuredProducts.length} Featured Products</h2>
          </div>
          <Link to="/shop" className="outline-cta">View Full Shop</Link>
        </div>
        <div className="product-grid catalog-grid">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
