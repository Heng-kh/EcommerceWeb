import { useEffect, useState } from "react";
import { X } from "lucide-react";
import ProductGalleryFields, { buildProductImagePayload, galleryFromProduct } from "./ProductGalleryFields";
import { PRODUCT_BADGES, PRODUCT_CATEGORIES } from "../data/constants";

const initialForm = {
  name: "",
  price: "",
  category: "Running",
  badge: "",
  description: "",
  stock: "50",
  is_featured: false,
  sale_price: "",
  sale_end_date: "",
};

export default function ProductFormModal({ open, product, saving, onClose, onSubmit, onUploadImage }) {
  const [gallery, setGallery] = useState(["", "", ""]);

  useEffect(() => {
    if (!open) return;
    setGallery(galleryFromProduct(product));
  }, [open, product]);

  if (!open) return null;

  const form = product
    ? {
        name: product.name || "",
        price: String(product.price ?? ""),
        category: product.category || "Running",
        badge: product.badge || "",
        description: product.description || "",
        stock: String(product.stock ?? "50"),
        is_featured: Boolean(product.is_featured),
        sale_price: product.sale_price ? String(product.sale_price) : "",
        sale_end_date: product.sale_end_date ? product.sale_end_date.split("T")[0] : "",
      }
    : initialForm;

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const images = buildProductImagePayload(gallery);

    if (!images.image) return;

    onSubmit({
      name: formData.get("name"),
      price: Number(formData.get("price")),
      category: formData.get("category"),
      image: images.image,
      gallery: images.gallery,
      badge: formData.get("badge") || null,
      description: formData.get("description") || null,
      stock: Number(formData.get("stock")),
      is_featured: formData.get("is_featured") === "on",
      sale_price: formData.get("sale_price") ? Number(formData.get("sale_price")) : null,
      sale_end_date: formData.get("sale_end_date") || null,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-card-wide" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p>{product ? "Edit Product" : "Add Product"}</p>
            <h2>{product ? product.name : "New Shoe"}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="span-2">
              Product Name
              <input name="name" defaultValue={form.name} placeholder="Air Runner Pro" required />
            </label>

            <label>
              Price (USD)
              <input name="price" type="number" min="1" defaultValue={form.price} required />
            </label>

            <label>
              Sale Price (Optional)
              <input name="sale_price" type="number" min="1" defaultValue={form.sale_price} />
            </label>

            <label>
              Sale End Date (Optional)
              <input name="sale_end_date" type="date" defaultValue={form.sale_end_date} />
            </label>

            <label>
              Stock
              <input name="stock" type="number" min="0" defaultValue={form.stock} required />
            </label>

            <label>
              Category
              <select name="category" defaultValue={form.category}>
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              Badge
              <select name="badge" defaultValue={form.badge}>
                {PRODUCT_BADGES.map((badge) => (
                  <option key={badge || "none"} value={badge}>{badge || "None"}</option>
                ))}
              </select>
            </label>

            <div className="span-2">
              <ProductGalleryFields
                values={gallery}
                onChange={setGallery}
                onUpload={onUploadImage}
              />
            </div>

            <label className="span-2">
              Description
              <textarea
                name="description"
                rows={4}
                defaultValue={form.description}
                placeholder="Short product description for the product page."
              />
            </label>

            <label className="checkbox-field span-2">
              <input name="is_featured" type="checkbox" defaultChecked={form.is_featured} />
              <span>Mark as featured product</span>
            </label>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : product ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
