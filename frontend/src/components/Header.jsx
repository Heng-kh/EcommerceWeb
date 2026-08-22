import { Link, NavLink, useLocation } from "react-router-dom";
import { Heart, Menu, Moon, Search, ShoppingBag, Sun, UserRound } from "lucide-react";
import { useStore } from "../context/StoreContext";
import {
  FeaturedMegaMenuPanel,
  FeaturedMegaMenuTrigger,
  useFeaturedMegaMenu,
} from "./FeaturedMegaMenu";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop", hot: true },
  { to: "/about", label: "Pages" },
  { to: "/blog", label: "Blogs" },
];

export default function Header() {
  const {
    theme,
    toggleTheme,
    cartCount,
    wishlistCount,
    setSearchOpen,
    setCartOpen,
    setMenuOpen,
    setAuthOpen,
  } = useStore();
  const location = useLocation();
  const featuredActive = location.pathname.startsWith("/featured");
  const featuredMega = useFeaturedMegaMenu();

  const openAuth = () => {
    setCartOpen(false);
    setSearchOpen(false);
    setMenuOpen(false);
    setAuthOpen(true);
  };

  return (
    <header className="site-header">
      <button className="icon-button mobile-only" aria-label="Open navigation" onClick={() => setMenuOpen(true)}>
        <Menu size={24} />
      </button>
      <Link to="/" className="brand" aria-label="SteavKicks home">
        <span className="brand-mark">K</span>
        <span>SteavKicks</span>
      </Link>
      <nav className="nav-links" aria-label="Primary navigation">
        {navItems.slice(0, 2).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => (isActive ? "active" : "") + (item.hot ? " hot-link" : "")}
          >
            {item.label}
            {item.hot && <span>Hot</span>}
          </NavLink>
        ))}
        <FeaturedMegaMenuTrigger isActive={featuredActive} {...featuredMega} />
        {navItems.slice(2).map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => (isActive ? "active" : "") + (item.hot ? " hot-link" : "")}
          >
            {item.label}
            {item.hot && <span>Hot</span>}
          </NavLink>
        ))}
      </nav>
      <div className="header-actions">
        <button
          className="icon-button theme-toggle"
          aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
          onClick={toggleTheme}
        >
          {theme === "light" ? <Moon size={27} /> : <Sun size={27} />}
        </button>
        <button className="icon-button" aria-label="Search products" onClick={() => setSearchOpen(true)}>
          <Search size={27} />
        </button>
        <button className="icon-button" aria-label="Account" onClick={openAuth}>
          <UserRound size={27} />
        </button>
        <Link to="/wishlist" className="icon-button counter" aria-label="Wishlist">
          <Heart size={27} />
          {wishlistCount > 0 && <span>{wishlistCount}</span>}
        </Link>
        <button className="icon-button counter" aria-label="Shopping cart" onClick={() => setCartOpen(true)}>
          <ShoppingBag size={27} />
          {cartCount > 0 && <span>{cartCount}</span>}
        </button>
      </div>
      <FeaturedMegaMenuPanel {...featuredMega} />
    </header>
  );
}
