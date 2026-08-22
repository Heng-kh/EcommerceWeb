import ImageUrlField from "./ImageUrlField";
import { resolveMediaUrl } from "../utils/helpers";

const SLOT_LABELS = [
  "Main image (product card + gallery)",
  "Second angle",
  "Third angle",
];

export function buildProductImagePayload(gallery = []) {
  const images = gallery.map((url) => url?.trim()).filter(Boolean).slice(0, 3);
  return {
    image: images[0] || "",
    gallery: images,
  };
}

export function galleryFromProduct(product) {
  if (!product) return ["", "", ""];

  const saved = Array.isArray(product.gallery) ? product.gallery.filter(Boolean) : [];
  const images = saved.length >= 2
    ? [...new Set(saved)]
    : [...new Set([product.image, ...saved].filter(Boolean))];

  const slots = images.slice(0, 3);
  while (slots.length < 3) slots.push("");

  return slots;
}

export default function ProductGalleryFields({ values, onChange, onUpload }) {
  const previewImages = values.filter(Boolean);

  const updateSlot = (index, url) => {
    const next = [...values];
    next[index] = url;
    onChange(next);
  };

  return (
    <div className="product-gallery-fields">
      <div className="product-gallery-fields-head">
        <strong>Product Images (up to 3)</strong>
        <p>These show on the product page as the large photo and thumbnail row, like the storefront gallery.</p>
      </div>

      <div className="product-gallery-fields-grid">
        {SLOT_LABELS.map((slotLabel, index) => (
          <ImageUrlField
            key={index}
            name={`gallery_${index}`}
            label={`Image ${index + 1} — ${slotLabel}`}
            value={values[index] || ""}
            onChange={(url) => updateSlot(index, url)}
            required={index === 0}
            onUpload={onUpload}
            compact
          />
        ))}
      </div>

      {previewImages.length > 0 && (
        <div className="product-gallery-admin-preview" aria-label="Gallery preview">
          {previewImages.map((image, index) => (
            <img key={`${image}-${index}`} src={resolveMediaUrl(image)} alt={`Preview ${index + 1}`} />
          ))}
        </div>
      )}
    </div>
  );
}
