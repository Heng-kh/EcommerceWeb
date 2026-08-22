import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import ProductGalleryFields, { buildProductImagePayload } from "../components/ProductGalleryFields";
import { useAdmin } from "../context/AdminContext";
import { PRODUCT_BADGES, PRODUCT_CATEGORIES } from "../data/constants";

export default function AddProductPage() {
  const navigate = useNavigate();
  const { addProduct, uploadProductImageFile, error } = useAdmin();
  const [saving, setSaving] = useState(false);
  const [gallery, setGallery] = useState(["", "", ""]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const images = buildProductImagePayload(gallery);

    if (!images.image) {
      return;
    }

    setSaving(true);
    try {
      await addProduct({
        name: formData.get("name"),
        price: Number(formData.get("price")),
        category: formData.get("category"),
        image: images.image,
        gallery: images.gallery,
        badge: formData.get("badge") || null,
        description: formData.get("description") || null,
        stock: Number(formData.get("stock")),
        is_featured: formData.get("is_featured") === "on",
      });
      navigate("/products");
    } catch {
      // error handled in context
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Catalog"
        title="Add New Shoe"
        description="Create a new product for the storefront. It will appear in the shop immediately."
        actions={<Link to="/products" className="btn btn-ghost">Back to products</Link>}
      />

      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel form-panel">
        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="span-2">
              Product Name
              <input name="name" placeholder="Urban Runner X" required />
            </label>
            <label>
              Price (USD)
              <input name="price" type="number" min="1" defaultValue="99" required />
            </label>
            <label>
              Stock Quantity
              <input name="stock" type="number" min="0" defaultValue="50" required />
            </label>
            <label>
              Category
              <select name="category" defaultValue="Running">
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>
            <label>
              Badge
              <select name="badge" defaultValue="">
                {PRODUCT_BADGES.map((badge) => (
                  <option key={badge || "none"} value={badge}>{badge || "None"}</option>
                ))}
              </select>
            </label>
            <div className="span-2">
              <ProductGalleryFields
                values={gallery}
                onChange={setGallery}
                onUpload={uploadProductImageFile}
              />
            </div>
            <label className="span-2">
              Description
              <textarea name="description" rows={5} placeholder="Describe materials, fit, and use case." />
            </label>
            <label className="checkbox-field span-2">
              <input name="is_featured" type="checkbox" />
              <span>Show in featured section (New & Hot picks)</span>
            </label>
          </div>

          <div className="form-actions">
            <Link to="/products" className="btn btn-ghost">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Creating..." : "Create Product"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
