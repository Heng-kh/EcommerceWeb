import { Link } from "react-router-dom";
import { BadgePercent, PackageCheck, Star, Truck } from "lucide-react";
import { testimonials } from "../data/products";
import { buildShopLink } from "../data/siteMediaDefaults";
import SectionTitle from "./SectionTitle";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";
import { useStore } from "../context/StoreContext";

export function ProductShowcase() {
  const { products, siteMediaList, getSiteMediaUrl } = useStore();
  const arrivals = products.slice(0, 4);
  const trending = products.slice(4, 7);

  const menBanner = siteMediaList.find((item) => item.key === "home_men_banner");
  const womenBanner = siteMediaList.find((item) => item.key === "home_women_banner");

  return (
    <>
      <section className="section product-section">
        <Reveal>
          <SectionTitle>New Arrivals</SectionTitle>
        </Reveal>
        <div className="product-grid arrivals-grid">
          {arrivals.map((product, index) => (
            <Reveal key={product.id} className="reveal-grid-item" delay={index * 110}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
        <Reveal delay={480}>
          <div className="section-cta-row">
            <Link to="/shop" className="solid-cta">View All Shop</Link>
          </div>
        </Reveal>
      </section>

      <section className="section category-banners" aria-label="Shop by category">
        <Reveal>
          <SectionTitle>Collections</SectionTitle>
        </Reveal>
        <div className="category-banner-grid">
          <Reveal className="reveal-grid-item" delay={0}>
            <Link to={buildShopLink(menBanner || { shop_category: "Sport", label: "Men's Collection" })} className="category-banner">
              <img src={getSiteMediaUrl("home_men_banner")} alt="Men's shoes collection" />
              <div className="category-banner-copy">
                <span>{menBanner?.subtitle || "From $50"}</span>
                <strong>{menBanner?.label || "Men's Shoes"}</strong>
                <em>View collection</em>
              </div>
            </Link>
          </Reveal>
          <Reveal className="reveal-grid-item" delay={140}>
            <Link to={buildShopLink(womenBanner || { shop_category: "Lifestyle", label: "Women's Collection" })} className="category-banner">
              <img src={getSiteMediaUrl("home_women_banner")} alt="Women's shoes collection" />
              <div className="category-banner-copy">
                <span>{womenBanner?.subtitle || "New season"}</span>
                <strong>{womenBanner?.label || "Women's Shoes"}</strong>
                <em>View collection</em>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="section product-section">
        <Reveal>
          <SectionTitle>Trending</SectionTitle>
        </Reveal>
        <div className="product-grid trending-grid">
          {trending.map((product, index) => (
            <Reveal key={product.id} className="reveal-grid-item" delay={index * 110}>
              <ProductCard product={product} compact={index !== 2} />
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}

export function CollectionStory() {
  return (
    <section className="collection-story">
      <Reveal className="reveal-grid-item" delay={0}>
        <div className="collection-image left">
          <img src="/assets/collection-closeup.jpg" alt="White sneakers closeup" />
        </div>
      </Reveal>
      <Reveal className="reveal-grid-item" delay={120}>
        <div className="collection-copy">
          <p>Shoes Collection</p>
          <h2>Sport Shoes</h2>
          <span>
            Light, clean, and ready for daily movement. Browse running soles,
            canvas classics, and leather sport shoes built for modern outfits.
          </span>
          <Link to="/collection">Explore Collection</Link>
        </div>
      </Reveal>
      <Reveal className="reveal-grid-item" delay={240}>
        <div className="collection-image right">
          <img src="/assets/collection-model.jpg" alt="Lifestyle sneakers campaign" />
        </div>
      </Reveal>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="section testimonials">
      <Reveal>
        <SectionTitle>Testimonials</SectionTitle>
      </Reveal>
      <div className="testimonial-grid">
        {testimonials.map((item, index) => (
          <Reveal key={item.name} className="reveal-grid-item" delay={index * 120}>
            <article className="testimonial-card">
              <img src={item.avatar} alt={item.name} />
              <div className="stars" aria-label="5 star rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={15} fill="currentColor" />
                ))}
              </div>
              <p>{item.quote}</p>
              <strong>{item.name}</strong>
              <span>{item.role}</span>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function ServiceStrip() {
  const items = [
    { icon: Truck, title: "Free Shipping", text: "Orders over $120" },
    { icon: PackageCheck, title: "Easy Returns", text: "30 day exchange" },
    { icon: BadgePercent, title: "Member Deals", text: "Extra launch coupons" },
  ];

  return (
    <section className="service-strip" aria-label="Store services">
      {items.map((item, index) => {
        const Icon = item.icon;
        return (
          <Reveal key={item.title} className="reveal-grid-item" delay={index * 100}>
            <div>
              <Icon size={30} />
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </div>
          </Reveal>
        );
      })}
    </section>
  );
}
