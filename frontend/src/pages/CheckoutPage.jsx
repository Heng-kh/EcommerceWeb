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
} from "lucide-react";
import { Breadcrumbs } from "../components/PageHero";
import { checkout, isApiEnabled, syncCart } from "../api/client";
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
  amountToFreeShipping,
  error,
  action,
}) {
  return (
    <aside className="checkout-panel checkout-summary-card">
      <div className="checkout-panel-head">
        <h2>Order summary</h2>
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
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState(null);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;
  const amountToFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotal, 0);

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
          amountToFreeShipping={amountToFreeShipping}
          error={step === 3 ? error : ""}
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
