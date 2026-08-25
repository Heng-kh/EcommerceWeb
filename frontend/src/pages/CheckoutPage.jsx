import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Tag,
} from "lucide-react";
import { Breadcrumbs } from "../components/PageHero";
import { checkout, isApiEnabled, syncCart, validateCoupon } from "../api/client";
import { useStore } from "../context/StoreContext";

const FREE_SHIPPING_THRESHOLD = 120;
const SHIPPING_COST = 12;

const STEPS = [
  { id: 1, label: "Your Bag", hint: "Review items" },
  { id: 2, label: "Delivery", hint: "Shipping details" },
  { id: 3, label: "Review", hint: "Confirm order" },
];

function formatMoney(amount) {
  return `$${amount.toFixed(2)}`;
}

function CheckoutSteps({ currentStep, completedThrough = 0 }) {
  return (
    <ol className="checkout-steps-big" aria-label="Checkout progress">
      {STEPS.map((step, index) => {
        const isDone = step.id < currentStep || step.id <= completedThrough;
        const isActive = step.id === currentStep;

        return (
          <li
            key={step.id}
            className={`checkout-step${isDone ? " done" : ""}${isActive ? " active" : ""}`}
          >
            <div className="checkout-step-marker">
              {isDone && !isActive ? <CheckCircle2 size={18} /> : <span>{step.id}</span>}
            </div>
            <div className="checkout-step-copy">
              <strong>{step.label}</strong>
              <span>{step.hint}</span>
            </div>
            {index < STEPS.length - 1 && <em className="checkout-step-line" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}

function CartLineItems({ cart, changeQty }) {
  return (
    <div className="checkout-line-list">
      {cart.map((item) => (
        <article className="checkout-line-item" key={item.id}>
          <div className="checkout-line-media">
            <img src={item.image} alt={item.name} />
          </div>
          <div className="checkout-line-copy">
            <div className="checkout-line-top">
              <div>
                <p className="checkout-line-category">{item.category}</p>
                <h3>{item.name}</h3>
              </div>
              <strong className="checkout-line-total">{formatMoney(item.price * item.qty)}</strong>
            </div>
            <div className="checkout-line-bottom">
              <span className="checkout-line-unit">{formatMoney(item.price)} each</span>
              <div className="qty-control checkout-qty-control">
                <button type="button" aria-label="Decrease quantity" onClick={() => changeQty(item.id, -1)}>
                  <Minus size={16} />
                </button>
                <strong>{item.qty}</strong>
                <button type="button" aria-label="Increase quantity" onClick={() => changeQty(item.id, 1)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function OrderSummaryAside({
  subtotal,
  shipping,
  total,
  discountAmount,
  amountToFreeShipping,
  error,
  action,
  couponCode,
  setCouponCode,
  applyCoupon,
  couponError,
  couponSuccess,
  checkingCoupon,
}) {
  return (
    <aside className="checkout-panel checkout-summary-card">
      <div className="checkout-panel-head">
        <h2>Order summary</h2>
      </div>

      <div className="checkout-coupon-section" style={{ padding: "1.5rem", borderBottom: "1px solid var(--border-color)" }}>
        <h3 style={{ fontSize: "0.875rem", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <Tag size={16} /> Promo Code
        </h3>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="text"
            placeholder="Enter code"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && applyCoupon()}
            style={{ flex: 1, padding: "0.5rem", border: "1px solid var(--border-color)", borderRadius: "4px" }}
            disabled={checkingCoupon || couponSuccess}
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={applyCoupon}
            disabled={checkingCoupon || !couponCode || couponSuccess}
            style={{ padding: "0.5rem 1rem", borderRadius: "4px", background: "var(--surface-color)", border: "1px solid var(--border-color)" }}
          >
            {checkingCoupon ? "Checking..." : couponSuccess ? "Applied" : "Apply"}
          </button>
        </div>
        {couponError && <p style={{ color: "#dc2626", fontSize: "0.875rem", marginTop: "0.5rem" }}>{couponError}</p>}
        {couponSuccess && <p style={{ color: "var(--primary-color)", fontSize: "0.875rem", marginTop: "0.5rem" }}>Coupon applied successfully!</p>}
      </div>

      {amountToFreeShipping > 0 ? (
        <div className="checkout-shipping-note">
          <Truck size={16} />
          <span>
            Add <strong>{formatMoney(amountToFreeShipping)}</strong> more for free shipping
          </span>
        </div>
      ) : (
        <div className="checkout-shipping-note is-free">
          <Truck size={16} />
          <span>You unlocked <strong>free shipping</strong></span>
        </div>
      )}

      <div className="checkout-summary-rows">
        <div className="checkout-summary-row">
          <span>Subtotal</span>
          <strong>{formatMoney(subtotal)}</strong>
        </div>
        {discountAmount > 0 && (
          <div className="checkout-summary-row" style={{ color: "var(--primary-color)" }}>
            <span>Discount</span>
            <strong>-{formatMoney(discountAmount)}</strong>
          </div>
        )}
        <div className="checkout-summary-row">
          <span>Shipping</span>
          <strong>{shipping === 0 ? "Free" : formatMoney(shipping)}</strong>
        </div>
        <div className="checkout-summary-row checkout-summary-total">
          <span>Total</span>
          <strong>{formatMoney(total)}</strong>
        </div>
      </div>

      {error && <p className="checkout-error">{error}</p>}
      {action}

      <ul className="checkout-trust-list">
        <li><ShieldCheck size={16} /> 30-day exchange policy</li>
        <li><Truck size={16} /> Ships in 2–4 business days</li>
        <li><Lock size={16} /> Secure encrypted checkout</li>
      </ul>
    </aside>
  );
}

export default function CheckoutPage() {
  const { cart, cartCount, changeQty, clearCart, user } = useStore();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    zip: "",
    payment_method: "cod",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState(null);

  const [couponCode, setCouponCode] = useState("");
  const [couponData, setCouponData] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const applyCoupon = async () => {
    if (!couponCode) return;
    setCheckingCoupon(true);
    setCouponError("");
    try {
      const res = await validateCoupon(couponCode);
      setCouponData(res.data);
    } catch (err) {
      setCouponError(err.message || "Invalid coupon");
      setCouponData(null);
    } finally {
      setCheckingCoupon(false);
    }
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => {
      const price = item.sale_price ?? item.price;
      return sum + price * item.qty;
    }, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (!couponData) return 0;
    if (couponData.type === "percent") {
      return (subtotal * couponData.value) / 100;
    }
    return couponData.value;
  }, [couponData, subtotal]);

  const subtotalAfterDiscount = Math.max(0, subtotal - discountAmount);
  const shipping = subtotalAfterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotalAfterDiscount + shipping;
  const amountToFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotalAfterDiscount, 0);

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const validateDelivery = () => {
    if (!form.name.trim() || !form.email.trim() || !form.address.trim() || !form.city.trim() || !form.zip.trim()) {
      setError("Please complete all required delivery fields.");
      return false;
    }
    setError("");
    return true;
  };

  const goToStep = (nextStep) => {
    setError("");
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePlaceOrder = async () => {
    setSubmitting(true);
    setError("");

    try {
      if (isApiEnabled()) {
        let token = localStorage.getItem("steavkicks_cart_token");
        const synced = await syncCart({
          token,
          items: cart.map((item) => ({ product_id: item.id, qty: item.qty })),
        });
        token = synced.token;
        localStorage.setItem("steavkicks_cart_token", token);

        const result = await checkout({
          token,
          customerName: form.name.trim(),
          customerEmail: form.email.trim(),
          phone: form.phone.trim() || undefined,
          address: form.address.trim() || undefined,
          city: form.city.trim() || undefined,
          zip: form.zip.trim() || undefined,
          payment_method: form.payment_method,
          couponCode: couponData ? couponData.code : undefined,
        });
        setOrderResult(result.order);
      } else {
        setOrderResult({
          order_number: `KW-${Date.now().toString().slice(-8)}`,
          total,
          customer_name: form.name.trim(),
          customer_email: form.email.trim(),
          status: "pending",
        });
      }

      clearCart();
    } catch (err) {
      setError(err.message || "Unable to place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderResult) {
    return (
      <section className="section page-section checkout-page checkout-success-page">
        <CheckoutSteps currentStep={4} completedThrough={3} />
        <div className="checkout-success-card">
          <div className="checkout-success-icon">
            <CheckCircle2 size={34} />
          </div>
          <p className="checkout-eyebrow">Step 3 complete</p>
          <h1>Thank you, {orderResult.customer_name?.split(" ")[0] || "there"}.</h1>
          <p className="checkout-success-copy">
            Your order <strong>{orderResult.order_number}</strong> has been received.
            A confirmation will be sent to <strong>{orderResult.customer_email}</strong>.
          </p>
          <div className="checkout-success-meta">
            <div>
              <span>Total paid</span>
              <strong>{formatMoney(Number(orderResult.total || total))}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong className="checkout-status-pill">{orderResult.status || "pending"}</strong>
            </div>
          </div>
          <div className="checkout-success-actions">
            <Link to="/shop" className="solid-cta">Continue Shopping</Link>
            <Link to="/" className="outline-cta">Back to Home</Link>
          </div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="section page-section checkout-page checkout-empty-page">
        <div className="checkout-empty-card">
          <h1>Your bag is empty</h1>
          <p>Add a pair you like, then come back to finish checkout.</p>
          <Link to="/shop" className="solid-cta">Shop Shoes</Link>
        </div>
      </section>
    );
  }

  const stepTitle = {
    1: "Review your bag",
    2: "Delivery information",
    3: "Review & place order",
  }[step];

  const stepLead = {
    1: `${cartCount} ${cartCount === 1 ? "item" : "items"} ready for checkout`,
    2: "Where should we send your order?",
    3: "Check everything looks right before you pay",
  }[step];

  return (
    <section className="section page-section checkout-page">
      <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, { label: "Checkout" }]} />

      <CheckoutSteps currentStep={step} />

      <div className="checkout-top">
        <div>
          <p className="checkout-eyebrow">Step {step} of 3</p>
          <h1>{stepTitle}</h1>
          <p className="checkout-lead">{stepLead}</p>
        </div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          {step === 1 && (
            <div className="checkout-panel">
              <div className="checkout-panel-head">
                <h2><ShoppingBag size={18} /> Items in your bag</h2>
                <Link to="/shop" className="checkout-edit-link">Continue shopping</Link>
              </div>
              <CartLineItems cart={cart} changeQty={changeQty} />
            </div>
          )}

          {step === 2 && (
            <form
              className="checkout-panel"
              onSubmit={(event) => {
                event.preventDefault();
                if (validateDelivery()) goToStep(3);
              }}
            >
              <div className="checkout-panel-head">
                <h2><Truck size={18} /> Delivery details</h2>
                <span><Lock size={15} /> Secure</span>
              </div>

              <div className="checkout-form-grid">
                <label className="span-2">
                  Full name
                  <input type="text" value={form.name} onChange={updateField("name")} placeholder="Alex Johnson" required />
                </label>
                <label>
                  Email
                  <input type="email" value={form.email} onChange={updateField("email")} placeholder="you@email.com" required />
                </label>
                <label>
                  Phone
                  <input type="tel" value={form.phone} onChange={updateField("phone")} placeholder="Optional" />
                </label>
                <label className="span-2">
                  Street address
                  <input type="text" value={form.address} onChange={updateField("address")} placeholder="123 Fashion Ave" required />
                </label>
                <label>
                  City
                  <input type="text" value={form.city} onChange={updateField("city")} placeholder="New York" required />
                </label>
                <label>
                  ZIP code
                  <input type="text" value={form.zip} onChange={updateField("zip")} placeholder="10001" required />
                </label>
              </div>

              <div className="checkout-payment-section">
                <h3 style={{ marginBottom: "0.75rem", fontSize: "1rem" }}>Payment Method</h3>
                <div className="checkout-payment-grid">
                  {[
                    { value: "cod", label: "Cash on Delivery", desc: "Pay when you receive" },
                    { value: "khqr", label: "KHQR", desc: "Scan to pay with local banking apps" },
                  ].map((method) => (
                    <label key={method.value} className={`checkout-payment-option${form.payment_method === method.value ? " selected" : ""}`}>
                      <input type="radio" name="payment_method" value={method.value} checked={form.payment_method === method.value} onChange={updateField("payment_method")} />
                      <div>
                        <strong>{method.label}</strong>
                        <span>{method.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {error && <p className="checkout-error">{error}</p>}

              <div className="checkout-step-actions">
                <button type="button" className="outline-cta" onClick={() => goToStep(1)}>
                  <ChevronLeft size={18} />
                  Back to bag
                </button>
                <button type="submit" className="solid-cta">
                  Continue to review
                  <ChevronRight size={18} />
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <div className="checkout-panel">
              <div className="checkout-panel-head">
                <h2>Final review</h2>
              </div>

              <div className="checkout-review-block">
                <div className="checkout-review-head">
                  <h3>Delivery to</h3>
                  <button type="button" className="checkout-edit-link" onClick={() => goToStep(2)}>Edit</button>
                </div>
                <p>
                  <strong>{form.name}</strong><br />
                  {form.address}<br />
                  {form.city}, {form.zip}<br />
                  {form.email}{form.phone ? ` · ${form.phone}` : ""}
                </p>
              </div>

              <div className="checkout-review-block">
                <div className="checkout-review-head">
                  <h3>Payment</h3>
                  <button type="button" className="checkout-edit-link" onClick={() => goToStep(2)}>Edit</button>
                </div>
                <p>
                  <strong>
                    {{ cod: "Cash on Delivery", khqr: "KHQR" }[form.payment_method] || form.payment_method}
                  </strong>
                </p>
              </div>

              <div className="checkout-review-block">
                <div className="checkout-review-head">
                  <h3>Items</h3>
                  <button type="button" className="checkout-edit-link" onClick={() => goToStep(1)}>Edit</button>
                </div>
                <CartLineItems cart={cart} changeQty={changeQty} />
              </div>

              <div className="checkout-step-actions">
                <button type="button" className="outline-cta" onClick={() => goToStep(2)}>
                  <ChevronLeft size={18} />
                  Back to delivery
                </button>
                <button
                  type="button"
                  className="solid-cta"
                  disabled={submitting}
                  onClick={handlePlaceOrder}
                >
                  {submitting ? "Placing order..." : "Place order"}
                </button>
              </div>
            </div>
          )}
        </div>

        <OrderSummaryAside
          subtotal={subtotal}
          shipping={shipping}
          total={total}
          discountAmount={discountAmount}
          amountToFreeShipping={amountToFreeShipping}
          error={step === 3 ? error : ""}
          couponCode={couponCode}
          setCouponCode={setCouponCode}
          applyCoupon={applyCoupon}
          couponError={couponError}
          couponSuccess={!!couponData}
          checkingCoupon={checkingCoupon}
          action={
            step === 1 ? (
              <button type="button" className="solid-cta checkout-place-btn" onClick={() => goToStep(2)}>
                Continue to delivery
              </button>
            ) : step === 2 ? (
              <button
                type="button"
                className="solid-cta checkout-place-btn"
                onClick={() => validateDelivery() && goToStep(3)}
              >
                Continue to review
              </button>
            ) : (
              <button
                type="button"
                className="solid-cta checkout-place-btn"
                disabled={submitting}
                onClick={handlePlaceOrder}
              >
                {submitting ? "Placing order..." : "Place order"}
              </button>
            )
          }
        />
      </div>
    </section>
  );
}
