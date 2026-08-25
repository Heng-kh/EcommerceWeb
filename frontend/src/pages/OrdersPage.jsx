import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { fetchOrders } from "../api/client";
import PageHero, { Breadcrumbs } from "../components/PageHero";

const STATUS_STEPS = ["pending", "processing", "shipped", "delivered"];

function MiniTracker({ status }) {
  const idx = STATUS_STEPS.indexOf(status);
  return (
    <div className="mini-tracker">
      {STATUS_STEPS.map((s, i) => (
        <div key={s} className={`mini-tracker-dot${i <= idx ? " done" : ""}${i === idx ? " active" : ""}`} title={s} />
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const { user } = useStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const token = localStorage.getItem("steavkicks_token");

    fetchOrders(token)
      .then((data) => {
        if (!cancelled && data) {
          setOrders(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load orders.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      <PageHero eyebrow="Account" title="My Orders" text="View and track your recent purchases." />
      <section className="section page-section">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Orders" }]} />

        {loading ? (
          <div className="orders-loading">Loading your orders...</div>
        ) : error ? (
          <div className="orders-error">{error}</div>
        ) : orders.length === 0 ? (
          <div className="empty-page">
            <h2>No orders yet</h2>
            <p>Your order history will appear here after checkout.</p>
            <Link to="/shop" className="solid-cta">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`} className="order-card order-card-link">
                <div className="order-card-header">
                  <div>
                    <span className="order-label">Order Number</span>
                    <strong className="order-value">{order.order_number}</strong>
                  </div>
                  <div>
                    <span className="order-label">Date</span>
                    <span className="order-value">{new Date(order.created_at).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="order-label">Total</span>
                    <span className="order-value">${order.total}</span>
                  </div>
                  <div>
                    <span className={`order-status status-${order.status}`}>
                      {order.status}
                    </span>
                    {order.status !== "cancelled" && <MiniTracker status={order.status} />}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

