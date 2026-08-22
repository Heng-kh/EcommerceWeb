import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { heroSlides } from "../data/products";

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const slide = heroSlides[activeSlide];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((index) => (index + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="hero">
      {heroSlides.map((item, index) => (
        <img
          key={item.title}
          className={index === activeSlide ? "active" : ""}
          src={item.image}
          alt={`${item.title} campaign`}
        />
      ))}
      <div className="hero-copy">
        <p>{slide.eyebrow}</p>
        <h1>{slide.title}</h1>
        <span>{slide.subtitle}</span>
        <Link className="outline-cta" to="/shop">Shop Now</Link>
      </div>
      <div className="slider-dots hero-dots" aria-label="Hero slides">
        {heroSlides.map((item, index) => (
          <button
            key={item.title}
            className={index === activeSlide ? "active" : ""}
            aria-label={`Show ${item.title} slide`}
            onClick={() => setActiveSlide(index)}
          />
        ))}
      </div>
    </section>
  );
}
