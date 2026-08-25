import { useState } from "react";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { useAdmin } from "../context/AdminContext";

export default function CategoriesPage() {
  const { categories, addCategory, editCategory, removeCategory } = useAdmin();
  const [form, setForm] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (form.id) {
        await editCategory(form.id, { name: form.name });
      } else {
        await addCategory({ name: form.name });
      }
      setForm(null);
    } catch (err) {
      // Error handled by context
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this category?")) {
      await removeCategory(id);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Manage Categories</h1>
        <button type="button" className="btn btn-primary" onClick={() => setForm({ name: "" })}>
          <Plus size={16} /> Add Category
        </button>
      </div>

      {form && (
        <div className="admin-panel" style={{ marginBottom: "2rem" }}>
          <h2 style={{ marginBottom: "1rem" }}>{form.id ? "Edit Category" : "New Category"}</h2>
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Category Name *</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : "Save Category"}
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
              <th>Name</th>
              <th>Slug</th>
              <th>Products</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td>#{cat.id}</td>
                <td><strong>{cat.name}</strong></td>
                <td><code style={{ fontSize: "0.85em" }}>{cat.slug}</code></td>
                <td>{cat.products_count || 0}</td>
                <td className="text-right">
                  <div className="table-actions">
                    <button type="button" className="btn-icon" title="Edit" onClick={() => setForm({ id: cat.id, name: cat.name })}>
                      <Edit2 size={16} />
                    </button>
                    <button type="button" className="btn-icon btn-icon-danger" title="Delete" onClick={() => handleDelete(cat.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: "2rem" }}>No categories found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
