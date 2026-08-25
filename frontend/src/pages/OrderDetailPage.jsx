import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Package, Truck, CheckCircle2, Clock, CreditCard, MapPin, ArrowLeft } from "lucide-react";
import { Breadcrumbs } from "../components/PageHero";
import { useStore } from "../context/StoreContext";
import { fetchOrderDetail, isApiEnabled } from "../api/client";

const TRACKING_STEPS = [
  { key: "pending", label: "Order Placed", icon: Package },
  { key: "processing", label: "Processing", icon: Clock },
  { key: "shipped", label: "Shipped", icon: Truck },
  { key: "delivered", label: "Delivered", icon: CheckCircle2 },
];

const STATUS_INDEX = { pending: 0, processing: 1, shipped: 2, delivered: 3, cancelled: -1 };

function formatMoney(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function TrackingTimeline({ status }) {
  const currentIdx = STATUS_INDEX[status] ?? 0;
  const isCancelled = status === "cancelled";

  return (
    <div className="tracking-timeline">
      {TRACKING_STEPS.map((step, idx) => {
        const StepIcon = step.icon;
        const isDone = !isCancelled && idx <= currentIdx;
        const isActive = !isCancelled && idx === currentIdx;

        return (
          <div key={step.key} className={`tracking-step${isDone ? " done" : ""}${isActive ? " active" : ""}`}>
            <div className="tracking-step-dot">
              <StepIcon size={18} />
            </div>
            <span className="tracking-step-label">{step.label}</span>
            {idx < TRACKING_STEPS.length - 1 && <div className="tracking-step-line" />}
          </div>
        );
      })}
      {isCancelled && (
        <div className="tracking-cancelled">
          <span>Order Cancelled</span>
        </div>
      )}
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const { user } = useStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !isApiEnabled()) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const token = localStorage.getItem("steavkicks_token");

    fetchOrderDetail(token, id)
      .then((data) => {
        if (!cancelled) setOrder(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Failed to load order.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [user, id]);

  if (!user) return <Navigate to="/" replace />;

  if (loading) {
    return (
      <section className="section page-section">
        <div className="container" style={{ textAlign: "center", padding: "4rem 1.5rem" }}>
          <p>Loading order details...</p>
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="section page-section">
        <div className="container" style={{ textAlign: "center", padding: "4rem 1.5rem" }}>
          <h2>Order not found</h2>
          <p style={{ color: "var(--text-secondary)", margin: "1rem 0" }}>{error || "This order does not exist."}</p>
          <Link to="/orders" className="solid-cta">Back to Orders</Link>
        </div>
      </section>
    );
  }

  const paymentLabels = { cod: "Cash on Delivery", credit_card: "Credit Card", paypal: "PayPal", bank_transfer: "Bank Transfer" };

  return (
    <section className="section page-section order-detail-page">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Orders", to: "/orders" }, { label: order.order_number }]} />

      <div className="order-detail-top">
        <Link to="/orders" className="outline-cta" style={{ gap: "0.4rem" }}>
          <ArrowLeft size={16} /> Back to Orders
        </Link>
        <div>
          <h1>Order {order.order_number}</h1>
          <p className="checkout-lead">Placed on {new Date(order.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>
      </div>

      <div className="order-detail-tracking-card">
        <h2>Order Tracking</h2>
        <TrackingTimeline status={order.status} />
        {order.tracking_number && (
          <p className="tracking-number">Tracking Number: <strong>{order.tracking_number}</strong></p>
        )}
      </div>

      <div className="order-detail-grid">
        <div className="order-detail-items">
          <div className="checkout-panel">
            <div className="checkout-panel-head"><h2>Items</h2></div>
            <div className="checkout-line-list">
              {order.items?.map((item) => (
                <article className="checkout-line-item" key={item.id}>
                  <div className="checkout-line-media">
                    {item.image && <img src={item.image} alt={item.product_name} />}
                  </div>
                  <div className="checkout-line-copy">
                    <div className="checkout-line-top">
                      <h3>{item.product_name}</h3>
                      <strong className="checkout-line-total">{formatMoney(item.price * item.qty)}</strong>
                    </div>
                    <span className="checkout-line-unit">{formatMoney(item.price)} × {item.qty}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        <div className="order-detail-sidebar">
          <div className="checkout-panel checkout-summary-card">
            <div className="checkout-panel-head"><h2>Summary</h2></div>
            <div className="checkout-summary-rows">
              <div className="checkout-summary-row checkout-summary-total">
                <span>Total</span>
                <strong>{formatMoney(order.total)}</strong>
              </div>
            </div>
          </div>

          <div className="checkout-panel" style={{ marginTop: "1rem" }}>
            <div className="checkout-panel-head"><h2><MapPin size={16} /> Delivery</h2></div>
            <div style={{ padding: "0 1.5rem 1.5rem", fontSize: "0.92rem", lineHeight: 1.7 }}>
              <strong>{order.customer_name}</strong><br />
              {order.address && <>{order.address}<br /></>}
              {(order.city || order.zip) && <>{[order.city, order.zip].filter(Boolean).join(", ")}<br /></>}
              {order.customer_email}<br />
              {order.phone && <>{order.phone}<br /></>}
            </div>
          </div>

          <div className="checkout-panel" style={{ marginTop: "1rem" }}>
            <div className="checkout-panel-head"><h2><CreditCard size={16} /> Payment</h2></div>
            <div style={{ padding: "0 1.5rem 1.5rem", fontSize: "0.92rem" }}>
              <strong>{paymentLabels[order.payment_method] || order.payment_method || "Not specified"}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
