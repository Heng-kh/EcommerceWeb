import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getProductGallery } from "../utils/productGallery";

export default function ProductGallery({ product }) {
  const images = getProductGallery(product);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex] ?? product.image;

  const goTo = (direction) => {
    setActiveIndex((index) => (index + direction + images.length) % images.length);
  };

  return (
    <div className="product-gallery">
      <div className="product-gallery-main">
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <img src={activeImage} alt={`${product.name} view ${activeIndex + 1}`} />
        {images.length > 1 && (
          <>
            <button
              type="button"
              className="gallery-arrow prev"
              aria-label="Previous image"
              onClick={() => goTo(-1)}
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              className="gallery-arrow next"
              aria-label="Next image"
              onClick={() => goTo(1)}
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="product-gallery-thumbs" aria-label="Product image previews">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              className={index === activeIndex ? "active" : ""}
              aria-label={`Show image ${index + 1}`}
              onClick={() => setActiveIndex(index)}
            >
              <img src={image} alt="" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
