export const siteMediaDefaults = {
  home_men_banner: {
    key: "home_men_banner",
    label: "Men's Collection",
    subtitle: "From $50",
    shop_category: "Sport",
    section: "home_collections",
    image_url: "/assets/Men2Colection.jpg",
    sort_order: 1,
  },
  home_women_banner: {
    key: "home_women_banner",
    label: "Women's Collection",
    subtitle: "New season",
    shop_category: "Lifestyle",
    section: "home_collections",
    image_url: "/assets/WomanCollection.jpg",
    sort_order: 2,
  },
  collection_men: {
    key: "collection_men",
    label: "Men's Collection",
    subtitle: "Sport & street silhouettes",
    shop_category: "Sport",
    section: "featured_collections",
    image_url: "/assets/Men2Colection.jpg",
    sort_order: 1,
  },
  collection_women: {
    key: "collection_women",
    label: "Women's Collection",
    subtitle: "Everyday comfort & style",
    shop_category: "Lifestyle",
    section: "featured_collections",
    image_url: "/assets/WomanCollection.jpg",
    sort_order: 2,
  },
  collection_running: {
    key: "collection_running",
    label: "Running",
    subtitle: "Lightweight performance",
    shop_category: "Running",
    section: "featured_collections",
    image_url: "/assets/Men2Colection.jpg",
    sort_order: 3,
  },
  collection_sneakers: {
    key: "collection_sneakers",
    label: "Sneakers",
    subtitle: "Classic canvas & court",
    shop_category: "Sneakers",
    section: "featured_collections",
    image_url: "/assets/WomanCollection.jpg",
    sort_order: 4,
  },
  featured_men_spotlight: {
    key: "featured_men_spotlight",
    label: "Men's Shoes",
    subtitle: "Sport & street silhouettes",
    shop_category: "Sport",
    badge: "New",
    section: "featured_spotlight",
    image_url: "/assets/MenCollection.jpg",
    sort_order: 1,
  },
  featured_women_spotlight: {
    key: "featured_women_spotlight",
    label: "Women's Shoes",
    subtitle: "Everyday comfort & style",
    shop_category: "Lifestyle",
    badge: "Hot",
    section: "featured_spotlight",
    image_url: "/assets/WomanCollection.jpg",
    sort_order: 2,
  },
  hero_slider_1: {
    key: "hero_slider_1",
    label: "Shoes Collection",
    subtitle: "Up to 30% off first order",
    badge: "Special Offer",
    shop_category: "All",
    section: "hero_slider",
    image_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=2200&q=90",
    sort_order: 1,
  },
  hero_slider_2: {
    key: "hero_slider_2",
    label: "Street Sneakers",
    subtitle: "Fresh pairs for every city route",
    badge: "New Season",
    shop_category: "Sneakers",
    section: "hero_slider",
    image_url: "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=2200&q=90",
    sort_order: 2,
  },
  hero_slider_3: {
    key: "hero_slider_3",
    label: "Sport Essentials",
    subtitle: "Performance comfort, everyday style",
    badge: "Run Light",
    shop_category: "Sport",
    section: "hero_slider",
    image_url: "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=2200&q=90",
    sort_order: 3,
  },
};

export const siteMediaSections = {
  hero_slider: "Hero Slider",
  home_collections: "Home Collections",
  featured_collections: "Featured Menu Collections",
  featured_spotlight: "Featured Spotlight",
};

const CATEGORY_COPY = {
  All: {
    title: "All Shoes",
    text: "Browse running, sneakers, sport, and lifestyle pairs.",
  },
  Running: {
    title: "Running Shoes",
    text: "Lightweight pairs built for speed and daily miles.",
  },
  Sneakers: {
    title: "Sneakers",
    text: "Classic canvas and court styles for everyday wear.",
  },
  Sport: {
    title: "Sport Shoes",
    text: "Training, court, and street-ready performance silhouettes.",
  },
  Lifestyle: {
    title: "Lifestyle Shoes",
    text: "Casual everyday comfort with clean modern design.",
  },
};

export function buildShopLink(item) {
  const category = item.shop_category || "All";
  const params = new URLSearchParams();
  if (category && category !== "All") {
    params.set("category", category);
  }
  if (item.label) {
    params.set("collection", item.label);
  }
  const query = params.toString();
  return query ? `/shop?${query}` : "/shop";
}

export function getShopPageMeta({ category = "All", collectionLabel, siteMediaList = [] }) {
  const matched = collectionLabel
    ? siteMediaList.find((item) => item.label === collectionLabel)
    : siteMediaList.find((item) => item.shop_category === category && category !== "All");

  if (collectionLabel || matched) {
    const title = collectionLabel || matched?.label || CATEGORY_COPY[category]?.title || `${category} Shoes`;
    const text = matched?.subtitle || CATEGORY_COPY[category]?.text || `Browse ${title.toLowerCase()}.`;
    return {
      title,
      text,
      breadcrumb: collectionLabel || matched?.label || category,
      imageKey: matched?.key,
    };
  }

  const fallback = CATEGORY_COPY[category] || CATEGORY_COPY.All;
  return {
    title: fallback.title,
    text: fallback.text,
    breadcrumb: category === "All" ? "Shop" : category,
    imageKey: null,
  };
}

export function getSiteMediaBySection(siteMediaList, section) {
  return siteMediaList
    .filter((item) => item.section === section)
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
}
