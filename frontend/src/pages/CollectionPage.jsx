import { Link } from "react-router-dom";
import PageHero, { Breadcrumbs } from "../components/PageHero";
import { CategoryPills } from "../components/CatalogFilters";

export default function CollectionPage() {
  return (
    <>
      <PageHero
        eyebrow="Collection"
        title="Sport Shoes"
        text="Light, clean, and ready for daily movement."
        image="https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=2200&q=90"
      />
      <section className="section page-section collection-page">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Collection" }]} />
        <div className="collection-page-grid">
          <img src="/assets/collection-closeup.jpg" alt="White sneakers closeup" />
          <div>
            <h2>Built for movement, styled for the street</h2>
            <p>
              The SteavKicks collection blends performance materials with minimal design.
              From cushioned runners to leather sport shoes, each pair is chosen for
              comfort on long days and clean looks with any outfit.
            </p>
            <CategoryPills />
            <Link to="/shop" className="solid-cta">Shop Collection</Link>
          </div>
          <img src="/assets/collection-model.jpg" alt="Lifestyle sneakers campaign" />
        </div>
      </section>
    </>
  );
}
