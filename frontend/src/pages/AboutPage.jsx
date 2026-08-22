import { Link } from "react-router-dom";
import PageHero, { Breadcrumbs } from "../components/PageHero";

const pageLinks = [
  { to: "/shop", title: "Shop", text: "Browse the full catalog with category filters." },
  { to: "/featured", title: "Featured", text: "See new and hot styles picked by the team." },
  { to: "/collection", title: "Collection", text: "Explore the sport shoes collection story." },
  { to: "/wishlist", title: "Wishlist", text: "Review saved pairs before you buy." },
  { to: "/contact", title: "Contact", text: "Reach the SteavKicks support team." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About"
        title="SteavKicks Shoes"
        text="A minimal ecommerce storefront built for clean shopping experiences."
        image="https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=2200&q=90"
      />
      <section className="section page-section about-page">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "About" }]} />
        <div className="about-copy">
          <h2>Designed like a boutique, built like a real store</h2>
          <p>
            SteavKicks is a shoes shop demo with a React storefront and Laravel API backend.
            The goal is a fast browsing flow: discover on the home page, filter in shop,
            open product detail pages, and save favorites to your wishlist.
          </p>
        </div>
        <div className="page-links-grid">
          {pageLinks.map((item) => (
            <Link key={item.to} to={item.to} className="page-link-card">
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
