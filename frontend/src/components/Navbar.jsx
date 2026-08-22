import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Footprints, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { wishlistCount, cartCount } = useStore();

  return (
    <header className="navbar">
      <div className="container nav-container">
        <Link to="/" className="brand-logo">
          <div className="brand-icon">
            <Footprints size={22} />
          </div>
          <span>SOLE CRAFT</span>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/shop" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Collection
            </NavLink>
          </li>
          <li>
            <NavLink to="/wishlist" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Wishlist
            </NavLink>
          </li>
        </ul>

        <div className="nav-actions">
          <Link to="/wishlist" className="action-btn" aria-label="View Wishlist">
            <Heart size={20} />
            {wishlistCount > 0 && <span className="badge-count">{wishlistCount}</span>}
          </Link>
          <Link to="/cart" className="action-btn" aria-label="View Shopping Cart">
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
