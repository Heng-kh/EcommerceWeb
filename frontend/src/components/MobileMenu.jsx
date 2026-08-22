import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ChevronDown, X } from "lucide-react";
import { buildShopLink, getSiteMediaBySection } from "../data/siteMediaDefaults";
import { useStore } from "../context/StoreContext";

const navItems = [
  { to: "/", label: "Home", end: true },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/blog", label: "Blog" },
  { to: "/collection", label: "Collection" },
  { to: "/wishlist", label: "Wishlist" },
  { to: "/contact", label: "Contact" },
];

export default function MobileMenu() {
  const { menuOpen, setMenuOpen, siteMediaList } = useStore();
  const [featuredOpen, setFeaturedOpen] = useState(false);
  const collections = getSiteMediaBySection(siteMediaList, "featured_collections");

  const closeMenu = () => {
    setMenuOpen(false);
    setFeaturedOpen(false);
  };

  return (
    <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>
      <button className="icon-button" aria-label="Close navigation" onClick={closeMenu}>
        <X size={25} />
      </button>
      {navItems.slice(0, 2).map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={closeMenu}
        >
          {item.label}
        </NavLink>
      ))}

      <div className="mobile-menu-group">
        <button
          type="button"
          className={`mobile-menu-toggle${featuredOpen ? " open" : ""}`}
          aria-expanded={featuredOpen}
          onClick={() => setFeaturedOpen((open) => !open)}
        >
          Featured
          <ChevronDown size={18} />
        </button>
        {featuredOpen && (
          <div className="mobile-menu-sub">
            <NavLink to="/featured" onClick={closeMenu}>All Featured</NavLink>
            {collections.map((item) => (
              <Link key={item.key} to={buildShopLink(item)} onClick={closeMenu}>
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {navItems.slice(2).map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={closeMenu}
        >
          {item.label}
        </NavLink>
      ))}
    </div>
  );
}
