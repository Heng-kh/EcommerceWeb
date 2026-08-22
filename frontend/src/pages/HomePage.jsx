import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import Reveal from "../components/Reveal";
import {
  CollectionStory,
  ProductShowcase,
  ServiceStrip,
  Testimonials,
} from "../components/HomeSections";
import { useStore } from "../context/StoreContext";

export default function HomePage() {
  const { productsLoading } = useStore();

  return (
    <>
      {productsLoading && <p className="api-status">Loading products from API...</p>}
      <Hero />
      <ProductShowcase />
      <section className="section home-featured-link">
        <Reveal>
          <div className="home-banner">
            <div>
              <p>Curated Picks</p>
              <h2>Featured styles with New & Hot badges</h2>
            </div>
            <Link to="/featured" className="outline-cta">Browse Featured</Link>
          </div>
        </Reveal>
      </section>
      <CollectionStory />
      <ServiceStrip />
      <Testimonials />
    </>
  );
}
