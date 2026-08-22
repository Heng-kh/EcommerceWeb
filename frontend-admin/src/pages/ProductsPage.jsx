import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Search, Trash2 } from "lucide-react";
import PageHeader from "../components/PageHeader";
import ProductFormModal from "../components/ProductFormModal";
import { useAdmin } from "../context/AdminContext";
import { PRODUCT_CATEGORIES } from "../data/constants";
import { formatCurrency } from "../utils/helpers";

export default function ProductsPage() {
  const { products, loading, message, error, editProduct, removeProduct, uploadProductImageFile } = useAdmin();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const filtered = useMemo(() => {
    return products.filter((product) => {
      const matchesQuery =
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.slug.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = category === "All" || product.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [products, query, category]);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      await editProduct(editingProduct.id, data);
      setEditingProduct(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    setDeletingId(product.id);
    try {
      await removeProduct(product.id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-page">
      <PageHeader
        eyebrow="Catalog"
        title="Products"
        description="Manage your shoe inventory, pricing, badges, and stock levels."
        actions={<Link to="/products/new" className="btn btn-primary">+ Add Shoe</Link>}
      />

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <section className="panel">
        <div className="toolbar">
          <label className="search-field">
            <Search size={18} />
            <input
              type="search"
              placeholder="Search products..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="All">All categories</option>
            {PRODUCT_CATEGORIES.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Badge</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="empty-cell">Loading products...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="empty-cell">No products found.</td></tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="product-cell">
                        <img src={product.image} alt={product.name} />
                        <div>
                          <strong>{product.name}</strong>
                          <span>{product.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>
                      <span className={Number(product.stock) <= 10 ? "stock-low" : ""}>
                        {product.stock}
                      </span>
                    </td>
                    <td>{product.badge ? <span className="tag">{product.badge}</span> : "—"}</td>
                    <td>{product.is_featured ? "Yes" : "No"}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="icon-btn" onClick={() => setEditingProduct(product)} aria-label="Edit">
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product.id}
                          aria-label="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ProductFormModal
        open={Boolean(editingProduct)}
        product={editingProduct}
        saving={saving}
        onClose={() => setEditingProduct(null)}
        onSubmit={handleSave}
        onUploadImage={uploadProductImageFile}
      />
    </div>
  );
}
