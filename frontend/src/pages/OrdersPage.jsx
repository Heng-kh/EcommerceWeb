import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { fetchOrders } from "../api/client";

export default function OrdersPage() {
  const { user, getSiteMediaUrl } = useStore();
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
    // If not logged in, they shouldn't be here, but we can redirect to home or show a message
    return <Navigate to="/" replace />;
  }

  return (
    <div className="page orders-page">
      <div className="container">
        <header className="page-header">
          <h1>My Orders</h1>
          <p>View and track your recent purchases.</p>
        </header>

        {loading ? (
          <div className="orders-loading">Loading your orders...</div>
        ) : error ? (
          <div className="orders-error">{error}</div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <p>You haven't placed any orders yet.</p>
            <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order.id} className="order-card">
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
                  </div>
                </div>

                <div className="order-items">
                  {order.items?.map((item) => (
                    <div key={item.id} className="order-item">
                      <div className="order-item-details">
                        <h4>{item.product_name}</h4>
                        <p className="order-item-meta">
                          Qty: {item.qty} &times; ${item.price}
                        </p>
                      </div>
                      <div className="order-item-total">
                        ${item.qty * item.price}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
