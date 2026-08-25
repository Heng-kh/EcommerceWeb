export const siteMediaSections = {
  hero_slider: "Hero Slider",
  home_collections: "Home Page Banners",
  featured_collections: "Featured Menu Collections",
  featured_spotlight: "Featured Spotlight Cards",
};

export const SHOP_CATEGORIES = ["Running", "Sneakers", "Sport", "Lifestyle"];

export function groupMediaBySection(items = []) {
  return items.reduce((groups, item) => {
    const section = item.section || "other";
    if (!groups[section]) groups[section] = [];
    groups[section].push(item);
    return groups;
  }, {});
}

const STORE_URL = import.meta.env.VITE_STORE_URL?.replace(/\/$/, "") || "http://127.0.0.1:5173";
const API_ORIGIN = import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, "") || "http://127.0.0.1:8000";

export function resolveMediaUrl(url, version) {
  if (!url) return "";

  let resolved = url;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    resolved = url;
  } else if (url.startsWith("/storage/")) {
    resolved = `${API_ORIGIN}${url}`;
  } else if (url.startsWith("/")) {
    resolved = `${STORE_URL}${url}`;
  }

  if (!version) return resolved;

  const separator = resolved.includes("?") ? "&" : "?";
  return `${resolved}${separator}v=${version}`;
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}
