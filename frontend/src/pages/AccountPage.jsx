import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { User, Mail, Phone, Lock, Package, Heart, LogOut, Save } from "lucide-react";
import PageHero, { Breadcrumbs } from "../components/PageHero";
import ProductCard from "../components/ProductCard";
import { useStore } from "../context/StoreContext";
import { fetchOrders, fetchProfile, updateProfile, isApiEnabled } from "../api/client";

export default function AccountPage() {
  const { user, wishlistProducts, logout, saveSession } = useStore();
  const [tab, setTab] = useState("profile");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [passwordForm, setPasswordForm] = useState({ password: "", password_confirmation: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    const token = localStorage.getItem("steavkicks_token");
    if (!token || !isApiEnabled()) {
      setForm({ name: user.name || "", email: user.email || "", phone: "" });
      setLoading(false);
      return;
    }

    let cancelled = false;

    Promise.all([fetchProfile(token), fetchOrders(token)])
      .then(([profile, orderData]) => {
        if (cancelled) return;
        setForm({ name: profile.name || "", email: profile.email || "", phone: profile.phone || "" });
        setOrders(orderData || []);
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [user]);

  if (!user) return <Navigate to="/" replace />;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    const token = localStorage.getItem("steavkicks_token");
    if (!token || !isApiEnabled()) {
      setError("Backend API is not running.");
      setSaving(false);
      return;
    }
    try {
      const payload = { name: form.name, email: form.email, phone: form.phone || null };
      if (passwordForm.password) {
        payload.password = passwordForm.password;
        payload.password_confirmation = passwordForm.password_confirmation;
      }
      const result = await updateProfile(token, payload);
      saveSession({ user: result.data, token });
      setMessage("Profile updated successfully.");
      setPasswordForm({ password: "", password_confirmation: "" });
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { key: "profile", label: "Profile", icon: User },
    { key: "orders", label: "Orders", icon: Package },
    { key: "wishlist", label: "Wishlist", icon: Heart },
  ];

  return (
    <>
      <PageHero eyebrow="Account" title={`Hello, ${user.name?.split(" ")[0] || "there"}`} text="Manage your profile, orders, and wishlist." />
      <section className="section page-section account-page">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Account" }]} />

        <div className="account-layout">
          <nav className="account-sidebar">
            {tabs.map((t) => (
              <button key={t.key} type="button" className={`account-tab${tab === t.key ? " active" : ""}`} onClick={() => setTab(t.key)}>
                <t.icon size={18} />
                <span>{t.label}</span>
              </button>
            ))}
            <button type="button" className="account-tab account-tab-danger" onClick={logout}>
              <LogOut size={18} />
              <span>Log Out</span>
            </button>
          </nav>

          <div className="account-content">
            {tab === "profile" && (
              <form className="account-form" onSubmit={handleSaveProfile}>
                <h2>Edit Profile</h2>
                {message && <p className="auth-message">{message}</p>}
                {error && <p className="auth-error">{error}</p>}
                <label className="auth-field">
                  <span><User size={14} /> Full Name</span>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span><Mail size={14} /> Email</span>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </label>
                <label className="auth-field">
                  <span><Phone size={14} /> Phone</span>
                  <input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Optional" />
                </label>
                <hr />
                <h3>Change Password</h3>
                <label className="auth-field">
                  <span><Lock size={14} /> New Password</span>
                  <input type="password" value={passwordForm.password} onChange={(e) => setPasswordForm({ ...passwordForm, password: e.target.value })} placeholder="Leave blank to keep current" minLength={8} />
                </label>
                <label className="auth-field">
                  <span><Lock size={14} /> Confirm Password</span>
                  <input type="password" value={passwordForm.password_confirmation} onChange={(e) => setPasswordForm({ ...passwordForm, password_confirmation: e.target.value })} placeholder="Confirm new password" minLength={8} />
                </label>
                <button type="submit" className="solid-cta" disabled={saving}>
                  <Save size={16} />
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
                </button>
              </form>
            )}

            {tab === "orders" && (
              <div className="account-orders">
                <h2>Order History</h2>
                {loading ? (
                  <p className="checkout-lead">Loading orders...</p>
                ) : orders.length === 0 ? (
                  <div className="empty-page">
                    <h3>No orders yet</h3>
                    <p>Your order history will appear here after checkout.</p>
                    <Link to="/shop" className="solid-cta">Start Shopping</Link>
                  </div>
                ) : (
                  <div className="orders-list">
                    {orders.map((order) => (
                      <Link key={order.id} to={`/orders/${order.id}`} className="order-card order-card-link">
                        <div className="order-card-header">
                          <div><span className="order-label">Order</span><strong className="order-value">{order.order_number}</strong></div>
                          <div><span className="order-label">Date</span><span className="order-value">{new Date(order.created_at).toLocaleDateString()}</span></div>
                          <div><span className="order-label">Total</span><span className="order-value">${order.total}</span></div>
                          <div><span className={`order-status status-${order.status}`}>{order.status}</span></div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "wishlist" && (
              <div className="account-wishlist">
                <h2>My Wishlist</h2>
                {wishlistProducts.length === 0 ? (
                  <div className="empty-page">
                    <h3>No saved shoes yet</h3>
                    <p>Tap the heart on any product card to save it here.</p>
                    <Link to="/shop" className="solid-cta">Browse Shop</Link>
                  </div>
                ) : (
                  <div className="product-grid catalog-grid">
                    {wishlistProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
