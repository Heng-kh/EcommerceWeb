import { Link } from "react-router-dom";
import { Minus, Plus, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, changeQty } = useStore();
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <aside className={`cart-drawer ${cartOpen ? "open" : ""}`} aria-hidden={!cartOpen}>
      <div className="drawer-header">
        <h2>Your Cart</h2>
        <button className="icon-button" aria-label="Close cart" onClick={() => setCartOpen(false)}>
          <X size={24} />
        </button>
      </div>
      <div className="drawer-items">
        {cart.length === 0 && <p className="empty-cart">Your cart is ready for a fresh pair.</p>}
        {cart.map((item) => (
          <article className="cart-item" key={item.id}>
            <img src={item.image} alt={item.name} />
            <div>
              <h3>{item.name}</h3>
              <span>${item.price.toFixed(2)}</span>
              <div className="qty-control">
                <button aria-label="Decrease quantity" onClick={() => changeQty(item.id, -1)}>
                  <Minus size={16} />
                </button>
                <strong>{item.qty}</strong>
                <button aria-label="Increase quantity" onClick={() => changeQty(item.id, 1)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="drawer-footer">
        <div>
          <span>Subtotal</span>
          <strong>${total.toFixed(2)}</strong>
        </div>
        <Link to="/checkout" className="solid-cta" onClick={() => setCartOpen(false)}>
          Checkout
        </Link>
      </div>
    </aside>
  );
}
