import { useEffect, useState } from "react";
import { Plus, Trash2, Edit } from "lucide-react";
import { fetchAdminCoupons, createCoupon, updateCoupon, deleteCoupon } from "../api/client";
import { useAdmin } from "../context/AdminContext";

function CouponFormModal({ open, coupon, saving, onClose, onSubmit }) {
  if (!open) return null;

  const form = coupon
    ? { ...coupon, valid_from: coupon.valid_from ? coupon.valid_from.split("T")[0] : "", valid_until: coupon.valid_until ? coupon.valid_until.split("T")[0] : "" }
    : { code: "", type: "percent", value: "", valid_from: "", valid_until: "", usage_limit: "" };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit({
      code: formData.get("code").toUpperCase(),
      type: formData.get("type"),
      value: Number(formData.get("value")),
      valid_from: formData.get("valid_from") || null,
      valid_until: formData.get("valid_until") || null,
      usage_limit: formData.get("usage_limit") ? Number(formData.get("usage_limit")) : null,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p>{coupon ? "Edit Coupon" : "Add Coupon"}</p>
            <h2>{coupon ? coupon.code : "New Code"}</h2>
          </div>
        </div>

        <form className="product-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="span-2">
              Code
              <input name="code" defaultValue={form.code} placeholder="SUMMER20" required style={{ textTransform: "uppercase" }} />
            </label>
            <label>
              Type
              <select name="type" defaultValue={form.type}>
                <option value="percent">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
            </label>
            <label>
              Value
              <input name="value" type="number" min="1" defaultValue={form.value} required />
            </label>
            <label>
              Valid From
              <input name="valid_from" type="date" defaultValue={form.valid_from} />
            </label>
            <label>
              Valid Until
              <input name="valid_until" type="date" defaultValue={form.valid_until} />
            </label>
            <label className="span-2">
              Usage Limit (Optional)
              <input name="usage_limit" type="number" min="1" defaultValue={form.usage_limit} placeholder="e.g. 100" />
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Coupon"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CouponsPage() {
  const { token } = useAdmin();
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetchAdminCoupons(token)
      .then((data) => setCoupons(data))
      .catch(() => alert("Failed to fetch coupons"))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSave = async (data) => {
    setSaving(true);
    try {
      if (editing) {
        const updated = await updateCoupon(token, editing.id, data);
        setCoupons(coupons.map((c) => (c.id === editing.id ? updated : c)));
      } else {
        const created = await createCoupon(token, data);
        setCoupons([created, ...coupons]);
      }
      setEditing(null);
      setIsAdding(false);
    } catch (err) {
      alert("Error saving coupon.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this coupon?")) return;
    try {
      await deleteCoupon(token, id);
      setCoupons(coupons.filter((c) => c.id !== id));
    } catch {
      alert("Error deleting coupon.");
    }
  };

  if (loading) return <p className="admin-status">Loading coupons...</p>;

  return (
    <div>
      <div className="admin-page-head">
        <div>
          <h1>Coupons</h1>
          <p>Manage discount codes</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setIsAdding(true)}>
          <Plus size={16} /> New Coupon
        </button>
      </div>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Valid Dates</th>
              <th>Usage</th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td><strong>{coupon.code}</strong></td>
                <td>{coupon.type === "percent" ? `${coupon.value}%` : `$${coupon.value}`}</td>
                <td>
                  {coupon.valid_from ? new Date(coupon.valid_from).toLocaleDateString() : 'Forever'} - {coupon.valid_until ? new Date(coupon.valid_until).toLocaleDateString() : 'Forever'}
                </td>
                <td>{coupon.used_count} / {coupon.usage_limit || '∞'}</td>
                <td className="align-right">
                  <div className="table-actions">
                    <button type="button" onClick={() => setEditing(coupon)} aria-label="Edit">
                      <Edit size={16} />
                    </button>
                    <button type="button" onClick={() => handleDelete(coupon.id)} aria-label="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {coupons.length === 0 && (
              <tr><td colSpan="5" className="align-center" style={{ padding: "2rem" }}>No coupons found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <CouponFormModal
        open={isAdding || !!editing}
        coupon={editing}
        saving={saving}
        onClose={() => { setIsAdding(false); setEditing(null); }}
        onSubmit={handleSave}
      />
    </div>
  );
}
