export const featuredMegaMenu = {
  collections: [
    {
      label: "Men's Collection",
      to: "/shop?category=Sport",
      text: "Sport & street silhouettes",
    },
    {
      label: "Women's Collection",
      to: "/shop?category=Lifestyle",
      text: "Everyday comfort & style",
    },
    {
      label: "Running",
      to: "/shop?category=Running",
      text: "Lightweight performance",
    },
    {
      label: "Sneakers",
      to: "/shop?category=Sneakers",
      text: "Classic canvas & court",
    },
  ],
  highlights: [
    { label: "All Featured", to: "/featured", text: "Editor's picks" },
    { label: "Sport Shoes", to: "/shop?category=Sport", text: "Training & court" },
    { label: "Lifestyle", to: "/shop?category=Lifestyle", text: "Casual everyday" },
    { label: "Full Shop", to: "/shop", text: "Browse everything" },
  ],
  spotlight: [
    {
      label: "Men's Shoes",
      to: "/shop?category=Sport",
      mediaKey: "featured_men_spotlight",
      badge: "New",
    },
    {
      label: "Women's Shoes",
      to: "/shop?category=Lifestyle",
      mediaKey: "featured_women_spotlight",
      badge: "Hot",
    },
  ],
};
