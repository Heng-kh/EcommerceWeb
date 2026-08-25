import { useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { useAdmin } from "../context/AdminContext";

export default function BrandsPage() {
  const { brands, addBrand, editBrand, removeBrand } = useAdmin();
  const [form, setForm] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (form.id) {
        await editBrand(form.id, { name: form.name, logo_url: form.logo_url });
      } else {
        await addBrand({ name: form.name, logo_url: form.logo_url });
      }
      setForm(null);
    } catch (err) {
      // Error handled by context
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this brand?")) {
      await removeBrand(id);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Manage Brands</h1>
        <button type="button" className="btn btn-primary" onClick={() => setForm({ name: "", logo_url: "" })}>
          <Plus size={16} /> Add Brand
        </button>
      </div>

      {form && (
        <div className="admin-panel" style={{ marginBottom: "2rem" }}>
          <h2 style={{ marginBottom: "1rem" }}>{form.id ? "Edit Brand" : "New Brand"}</h2>
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Brand Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Logo URL (optional)</label>
              <input type="url" value={form.logo_url || ""} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : "Save Brand"}
              </button>
              <button type="button" className="btn btn-outline" onClick={() => setForm(null)} disabled={submitting}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Logo</th>
              <th>Name</th>
              <th>Slug</th>
              <th>Products</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((brand) => (
              <tr key={brand.id}>
                <td>#{brand.id}</td>
                <td>
                  {brand.logo_url ? <img src={brand.logo_url} alt="" style={{ width: 40, height: 40, objectFit: "contain" }} /> : <span style={{ color: "var(--muted)" }}>No logo</span>}
                </td>
                <td><strong>{brand.name}</strong></td>
                <td><code style={{ fontSize: "0.85em" }}>{brand.slug}</code></td>
                <td>{brand.products_count || 0}</td>
                <td className="text-right">
                  <div className="table-actions">
                    <button type="button" className="btn-icon" title="Edit" onClick={() => setForm({ id: brand.id, name: brand.name, logo_url: brand.logo_url })}>
                      <Edit2 size={16} />
                    </button>
                    <button type="button" className="btn-icon btn-icon-danger" title="Delete" onClick={() => handleDelete(brand.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {brands.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: "2rem" }}>No brands found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
