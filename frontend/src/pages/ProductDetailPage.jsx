import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingBag, Check, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Breadcrumbs } from '../components/PageHero';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { products, isWishlisted, toggleWishlist, addToCart } = useStore();

  const product = products.find(p => p.id === id);

  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);
  const [addedNotice, setAddedNotice] = useState(false);

  if (!product) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h2>Product not found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '1rem 0 2rem' }}>
          The shoe you are looking for does not exist or has been removed.
        </p>
        <Link to="/shop" className="solid-cta">Return to Shop</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const activeSize = selectedSize || (product.sizes ? product.sizes[0] : 9);
  const activeColor = selectedColor || (product.colors ? product.colors[0] : 'Default');

  const handleAddToCart = () => {
    addToCart(product.id, activeSize, activeColor, 1);
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 2500);
  };

  return (
    <div className="container" style={{ padding: '1.5rem 1.5rem 5rem' }}>
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Shop', to: '/shop' },
          { label: product.name }
        ]}
      />

      <div className="product-detail-grid">
        {/* Gallery */}
        <div className="detail-gallery">
          <img src={product.image} alt={product.name} className="detail-img" />
        </div>

        {/* Info */}
        <div className="detail-info">
          <span className="card-brand">{product.brand} • {product.category}</span>
          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-price-row">
            <span className="detail-price">${product.price}</span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="card-original-price" style={{ fontSize: '1.1rem' }}>
                ${product.originalPrice}
              </span>
            )}
          </div>

          <p className="detail-desc">{product.description}</p>

          {/* Color Selector */}
          {product.colors && (
            <div className="selector-group">
              <span className="selector-label">Color: {activeColor}</span>
              <div className="options-row">
                {product.colors.map(color => (
                  <button
                    key={color}
                    type="button"
                    className={`option-chip ${activeColor === color ? 'selected' : ''}`}
                    onClick={() => setSelectedColor(color)}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {product.sizes && (
            <div className="selector-group">
              <span className="selector-label">Select US Men's Size: {activeSize}</span>
              <div className="options-row">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    type="button"
                    className={`option-chip ${activeSize === size ? 'selected' : ''}`}
                    onClick={() => setSelectedSize(size)}
                  >
                    US {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="detail-actions">
            <button
              type="button"
              className="solid-cta"
              style={{ flex: 1 }}
              onClick={handleAddToCart}
            >
              {addedNotice ? <Check size={18} /> : <ShoppingBag size={18} />}
              <span>{addedNotice ? 'Added to Cart!' : 'Add to Bag'}</span>
            </button>

            <button
              type="button"
              className={`action-btn ${wishlisted ? 'active' : ''}`}
              style={{ width: '52px', height: '52px', borderRadius: 'var(--radius-md)' }}
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
            >
              <Heart size={22} fill={wishlisted ? "#ef4444" : "none"} />
            </button>
          </div>

          {/* Value props */}
          <div style={{
            marginTop: '2.5rem',
            paddingTop: '2rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'grid',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <Truck size={18} style={{ color: 'var(--accent)' }} />
              <span>Complimentary insured shipping on orders over $150</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <RotateCcw size={18} style={{ color: 'var(--accent)' }} />
              <span>Free 30-day returns and contactless size exchanges</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <ShieldCheck size={18} style={{ color: 'var(--accent)' }} />
              <span>Guaranteed authentic brand verification</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
