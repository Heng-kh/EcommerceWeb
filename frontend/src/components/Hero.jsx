import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { getSiteMediaBySection } from "../data/siteMediaDefaults";

export default function Hero() {
  const { siteMediaList, getSiteMediaUrl } = useStore();
  const heroSlides = getSiteMediaBySection(siteMediaList, "hero_slider");
  
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (heroSlides.length === 0) return;
    const timer = window.setInterval(() => {
      setActiveSlide((index) => (index + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  if (heroSlides.length === 0) return null;

  const slide = heroSlides[activeSlide] || heroSlides[0];

  return (
    <section className="hero">
      {heroSlides.map((item, index) => (
        <img
          key={item.key}
          className={index === activeSlide ? "active" : ""}
          src={getSiteMediaUrl(item.key)}
          alt={`${item.label} campaign`}
        />
      ))}
      <div className="hero-copy">
        <p>{slide.badge || slide.subtitle}</p>
        <h1>{slide.label}</h1>
        <span>{slide.subtitle}</span>
        <Link className="outline-cta" to="/shop">Shop Now</Link>
      </div>
      <div className="slider-dots hero-dots" aria-label="Hero slides">
        {heroSlides.map((item, index) => (
          <button
            key={item.key}
            className={index === activeSlide ? "active" : ""}
            aria-label={`Show ${item.label} slide`}
            onClick={() => setActiveSlide(index)}
          />
        ))}
      </div>
    </section>
  );
}
