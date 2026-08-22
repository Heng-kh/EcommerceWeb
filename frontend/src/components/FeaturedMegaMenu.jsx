import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { buildShopLink, getSiteMediaBySection } from "../data/siteMediaDefaults";
import { useStore } from "../context/StoreContext";

const CLOSE_DELAY_MS = 200;

const highlightLinks = [
  { label: "All Featured", to: "/featured", text: "Editor's picks" },
  { label: "Full Shop", to: "/shop", text: "Browse everything" },
];

export function useFeaturedMegaMenu() {
  const [open, setOpen] = useState(false);
  const closeTimerRef = useRef(null);

  const openMenu = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(true);
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
      closeTimerRef.current = null;
    }, CLOSE_DELAY_MS);
  }, []);

  const closeNow = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpen(false);
  }, []);

  return { open, openMenu, scheduleClose, closeNow };
}

export function FeaturedMegaMenuTrigger({ isActive, open, openMenu, scheduleClose }) {
  return (
    <div
      className={`nav-dropdown${open ? " is-open" : ""}`}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <Link
        to="/featured"
        className={`nav-dropdown-trigger${isActive ? " active" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        Featured
        <ChevronDown size={16} className="nav-dropdown-chevron" aria-hidden="true" />
      </Link>
    </div>
  );
}

export function FeaturedMegaMenuPanel({ open, openMenu, scheduleClose, closeNow }) {
  const { siteMediaList, getSiteMediaUrl } = useStore();
  const collections = getSiteMediaBySection(siteMediaList, "featured_collections");
  const spotlight = getSiteMediaBySection(siteMediaList, "featured_spotlight");

  return (
    <div
      className={`nav-mega${open ? " is-open" : ""}`}
      role="region"
      aria-label="Featured collections"
      aria-hidden={!open}
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <div className="nav-mega-inner">
        <div className="nav-mega-col">
          <p className="nav-mega-label">Collections</p>
          <ul className="nav-mega-list">
            {collections.map((item) => (
              <li key={item.key}>
                <Link to={buildShopLink(item)} className="nav-mega-link" onClick={closeNow}>
                  {item.image_url && (
                    <img
                      className="nav-mega-link-thumb"
                      src={getSiteMediaUrl(item.key)}
                      alt=""
                    />
                  )}
                  <span className="nav-mega-link-copy">
                    <strong>{item.label}</strong>
                    <em>{item.subtitle}</em>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="nav-mega-col">
          <p className="nav-mega-label">Shop More</p>
          <ul className="nav-mega-list nav-mega-list-compact">
            {highlightLinks.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="nav-mega-link nav-mega-link-inline" onClick={closeNow}>
                  <strong>{item.label}</strong>
                  <span>{item.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="nav-mega-col nav-mega-spotlight">
          <p className="nav-mega-label">Spotlight</p>
          <div className="nav-mega-cards">
            {spotlight.map((item) => (
              <Link
                key={item.key}
                to={buildShopLink(item)}
                className="nav-mega-card"
                onClick={closeNow}
              >
                <img src={getSiteMediaUrl(item.key)} alt="" />
                {item.badge && <span className="nav-mega-card-badge">{item.badge}</span>}
                <span className="nav-mega-card-label">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
