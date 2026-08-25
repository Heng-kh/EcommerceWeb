import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { products as localProducts } from "../data/products";
import { siteMediaDefaults } from "../data/siteMediaDefaults";
import { fetchProducts, fetchSiteMedia, isApiEnabled, fetchWishlist, addToWishlistApi, removeFromWishlistApi } from "../api/client";
import { mediaMapFromList, resolveMediaUrl } from "../utils/siteMedia";

const StoreContext = createContext(null);

function buildDefaultSiteMediaMap() {
  return { ...siteMediaDefaults };
}

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  });
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem("steavkicks_wishlist");
    return saved ? JSON.parse(saved) : [];
  });
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    const saved = localStorage.getItem("steavkicks_recently_viewed");
    return saved ? JSON.parse(saved) : [];
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("steavkicks_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState(localProducts);
  const [productsLoading, setProductsLoading] = useState(isApiEnabled());
  const [siteMediaMap, setSiteMediaMap] = useState(buildDefaultSiteMediaMap);

  const applySiteMedia = useCallback((items) => {
    if (!items?.length) return;
    setSiteMediaMap({
      ...buildDefaultSiteMediaMap(),
      ...mediaMapFromList(items),
    });
  }, []);

  const refreshSiteMedia = useCallback(async () => {
    if (!isApiEnabled()) return;

    try {
      const items = await fetchSiteMedia();
      applySiteMedia(items);
    } catch {
      setSiteMediaMap(buildDefaultSiteMediaMap());
    }
  }, [applySiteMedia]);

  useEffect(() => {
    if (!isApiEnabled()) return undefined;

    let cancelled = false;

    fetchProducts()
      .then((items) => {
        if (!cancelled && items?.length) {
          setProducts(items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProducts(localProducts);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setProductsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isApiEnabled()) return undefined;

    let cancelled = false;

    fetchSiteMedia()
      .then((items) => {
        if (!cancelled) {
          applySiteMedia(items);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSiteMediaMap(buildDefaultSiteMediaMap());
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applySiteMedia]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  };

  const addToCart = (product) => {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id);
      if (existing) {
        return items.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...items, { ...product, qty: 1 }];
    });
    setCartOpen(true);
  };

  const changeQty = (id, change) => {
    setCart((items) =>
      items
        .map((item) => (item.id === id ? { ...item, qty: item.qty + change } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem("steavkicks_cart_token");
  };

  useEffect(() => {
    localStorage.setItem("steavkicks_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem("steavkicks_recently_viewed", JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  const addRecentlyViewed = useCallback((id) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter(item => item !== id);
      return [id, ...filtered].slice(0, 8); // Keep last 8
    });
  }, []);

  useEffect(() => {
    if (!user || !isApiEnabled()) return;
    const token = localStorage.getItem("steavkicks_token");
    if (!token) return;

    let cancelled = false;
    fetchWishlist(token)
      .then((items) => {
        if (!cancelled && items) {
          const ids = items.map((item) => item.id);
          setWishlist(ids);
        }
      })
      .catch(() => {});

    return () => { cancelled = true; };
  }, [user]);

  const toggleWishlist = (id) => {
    setWishlist((items) => {
      const removing = items.includes(id);
      const next = removing ? items.filter((item) => item !== id) : [...items, id];

      if (user && isApiEnabled()) {
        const token = localStorage.getItem("steavkicks_token");
        if (token) {
          if (removing) {
            removeFromWishlistApi(token, id).catch(() => {});
          } else {
            addToWishlistApi(token, id).catch(() => {});
          }
        }
      }

      return next;
    });
  };

  const wishlistProducts = useMemo(
    () => products.filter((product) => wishlist.includes(product.id)),
    [products, wishlist]
  );

  const recentlyViewedProducts = useMemo(
    () => recentlyViewed.map(id => products.find(p => p.id === id)).filter(Boolean),
    [products, recentlyViewed]
  );

  const featuredProducts = useMemo(
    () => products.filter((product) => product.badge),
    [products]
  );

  const getProductBySlug = (slug) => products.find((product) => product.slug === slug);

  const getSiteMediaUrl = useCallback(
    (key) => {
      const item = siteMediaMap[key] ?? siteMediaDefaults[key];
      if (!item?.image_url) return "";
      const version = item.updated_at ? new Date(item.updated_at).getTime() : undefined;
      return resolveMediaUrl(item.image_url, version);
    },
    [siteMediaMap]
  );

  const siteMediaList = useMemo(
    () => Object.values(siteMediaMap).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)),
    [siteMediaMap]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const saveSession = (session) => {
    setUser(session.user);
    localStorage.setItem("steavkicks_user", JSON.stringify(session.user));
    localStorage.setItem("steavkicks_token", session.token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("steavkicks_user");
    localStorage.removeItem("steavkicks_token");
  };

  const value = {
    theme,
    toggleTheme,
    cart,
    cartCount,
    cartOpen,
    setCartOpen,
    addToCart,
    changeQty,
    clearCart,
    wishlist,
    wishlistCount: wishlist.length,
    wishlistProducts,
    toggleWishlist,
    recentlyViewedProducts,
    addRecentlyViewed,
    searchOpen,
    setSearchOpen,
    menuOpen,
    setMenuOpen,
    authOpen,
    setAuthOpen,
    authMode,
    setAuthMode,
    user,
    saveSession,
    logout,
    query,
    setQuery,
    products,
    productsLoading,
    featuredProducts,
    getProductBySlug,
    siteMediaMap,
    siteMediaList,
    getSiteMediaUrl,
    refreshSiteMedia,
    applySiteMedia,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return context;
}
