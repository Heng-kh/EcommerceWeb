export const categoryGalleryPool = {
  Running: [
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=900&q=88",
  ],
  Sneakers: [
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=900&q=88",
  ],
  Sport: [
    "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?auto=format&fit=crop&w=900&q=88",
  ],
  Lifestyle: [
    "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=900&q=88",
    "https://images.unsplash.com/photo-1460353581641-37baddab0fa0?auto=format&fit=crop&w=900&q=88",
  ],
};

export function getProductGallery(product) {
  const saved = (product.gallery ?? []).filter(Boolean);

  if (saved.length >= 2) {
    return [...new Set(saved)].slice(0, 3);
  }

  if (saved.length === 1) {
    return [...new Set([product.image, saved[0]])].slice(0, 3);
  }

  const pool = categoryGalleryPool[product.category] ?? categoryGalleryPool.Sneakers;
  return [...new Set([product.image, ...pool])].slice(0, 3);
}
