import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ArrowRight, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import PageHero, { Breadcrumbs } from '../components/PageHero';

export default function CartPage() {
  const { cart, cartTotal, removeFromCart, updateCartQty } = useStore();

  const shipping = cartTotal > 150 || cartTotal === 0 ? 0 : 15;
  const grandTotal = cartTotal + shipping;

  return (
    <>
      <PageHero
        eyebrow="Order Summary"
        title="Your Shopping Bag"
        text="Review your selected footwear and proceed to checkout."
      />

      <div className="container" style={{ padding: '1rem 1.5rem 5rem' }}>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />

        {cart.length === 0 ? (
          <div className="empty-page">
            <h2>Your bag is empty</h2>
            <p>Looks like you haven't added any pairs yet.</p>
            <Link to="/shop" className="solid-cta">
              <ShoppingBag size={18} />
              <span>Explore Collection</span>
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Items List */}
            <div className="cart-items-list">
              {cart.map(item => (
                <div key={item.id} className="cart-item-card">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="cart-item-thumb"
                  />

                  <div className="cart-item-details">
                    <h3 className="cart-item-title">{item.product.name}</h3>
                    <p className="cart-item-meta">
                      {item.product.brand} • Size: US {item.size} • Color: {item.color}
                    </p>
                    <span className="cart-item-price">${item.product.price}</span>
                  </div>

                  <div className="qty-control">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateCartQty(item.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span style={{ minWidth: '20px', textAlign: 'center', fontSize: '0.9rem', fontWeight: 600 }}>
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => updateCartQty(item.id, item.quantity + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    style={{
                      color: 'var(--text-muted)',
                      padding: '0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      transition: 'color 0.2s ease'
                    }}
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Remove item"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="cart-summary">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.5rem' }}>
                Summary
              </h3>

              <div className="summary-row">
                <span>Subtotal</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>

              <div className="summary-row">
                <span>Estimated Shipping</span>
                <span>{shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}</span>
              </div>

              <div className="summary-row summary-total">
                <span>Total</span>
                <span style={{ color: 'var(--accent)' }}>${grandTotal.toFixed(2)}</span>
              </div>

              <button
                type="button"
                className="solid-cta"
                style={{ width: '100%', marginTop: '1.5rem' }}
                onClick={() => alert('Order Placed Successfully! Thank you for shopping with SOLE CRAFT.')}
              >
                <span>Checkout (${grandTotal.toFixed(2)})</span>
                <ArrowRight size={18} />
              </button>

              <div style={{
                marginTop: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                justifyContent: 'center'
              }}>
                <ShieldCheck size={16} />
                <span>Encrypted 256-Bit SSL Checkout</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
