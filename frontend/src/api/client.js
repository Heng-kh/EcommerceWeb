const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";

function normalizeProduct(product) {
  return {
    id: product.id,
    name: product.name,
    price: Number(product.price),
    category: product.category,
    image: product.image,
    badge: product.badge ?? undefined,
    slug: product.slug,
    gallery: Array.isArray(product.gallery) ? product.gallery : undefined,
    sale_price: product.sale_price ? Number(product.sale_price) : undefined,
    sale_end_date: product.sale_end_date,
    stock: product.stock,
  };
}

export function isApiEnabled() {
  return Boolean(API_BASE_URL);
}

export async function fetchProducts({ category, q, featured } = {}) {
  if (!API_BASE_URL) {
    return null;
  }

  const params = new URLSearchParams();
  if (category && category !== "All") params.set("category", category);
  if (q) params.set("q", q);
  if (featured) params.set("featured", "1");

  const query = params.toString();
  const response = await fetch(`${API_BASE_URL}/products${query ? `?${query}` : ""}`);

  if (!response.ok) {
    throw new Error(`Failed to load products (${response.status})`);
  }

  const payload = await response.json();
  return payload.data.map(normalizeProduct);
}

export async function fetchProduct(slug) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/products/${slug}`);

  if (!response.ok) {
    throw new Error(`Failed to load product (${response.status})`);
  }

  const payload = await response.json();
  return normalizeProduct(payload.data);
}

export async function syncCart({ token, items }) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/cart`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ token, items }),
  });

  if (!response.ok) {
    throw new Error(`Failed to sync cart (${response.status})`);
  }

  return response.json();
}

export async function validateCoupon(code) {
  if (!API_BASE_URL) return null;
  const response = await fetch(`${API_BASE_URL}/coupons/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ code }),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Invalid coupon");
  }
  return response.json();
}

export async function checkout({ token, customerName, customerEmail, phone, address, city, zip, payment_method, couponCode }) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/checkout`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      token,
      customer_name: customerName,
      customer_email: customerEmail,
      phone: phone || undefined,
      address: address || undefined,
      city: city || undefined,
      zip: zip || undefined,
      payment_method: payment_method || "cod",
      coupon_code: couponCode || undefined,
    }),
  });

  if (!response.ok) {
    throw new Error(`Checkout failed (${response.status})`);
  }

  return response.json();
}

async function parseAuthResponse(response) {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      payload?.message ||
      payload?.errors?.email?.[0] ||
      payload?.errors?.password?.[0] ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return payload;
}

export async function registerCustomer({ name, email, password, passwordConfirmation }) {
  if (!API_BASE_URL) {
    throw new Error("API is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    }),
  });

  return parseAuthResponse(response);
}

export async function loginCustomer({ email, password }) {
  if (!API_BASE_URL) {
    throw new Error("API is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email, password }),
  });

  return parseAuthResponse(response);
}

export async function fetchSiteMedia() {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/site-media`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Failed to load site media (${response.status})`);
  }

  const payload = await response.json();
  return payload.data;
}

export async function fetchOrders(token) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/orders`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load orders (${response.status})`);
  }

  const payload = await response.json();
  return payload.data;
}

export async function fetchOrderDetail(token, orderId) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/orders/${orderId}`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load order (${response.status})`);
  }

  const payload = await response.json();
  return payload.data;
}

export async function fetchWishlist(token) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/wishlist`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load wishlist (${response.status})`);
  }

  const payload = await response.json();
  return payload.data;
}

export async function addToWishlistApi(token, productId) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/wishlist`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ product_id: productId }),
  });

  if (!response.ok) {
    throw new Error(`Failed to add to wishlist (${response.status})`);
  }

  return response.json();
}

export async function removeFromWishlistApi(token, productId) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/wishlist/${productId}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to remove from wishlist (${response.status})`);
  }

  return response.json();
}

export async function fetchProfile(token) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/me`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load profile (${response.status})`);
  }

  const payload = await response.json();
  return payload.data;
}

export async function updateProfile(token, data) {
  if (!API_BASE_URL) {
    throw new Error("API is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/me`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  return parseAuthResponse(response);
}

export async function fetchProductReviews(slug) {
  if (!API_BASE_URL) {
    return null;
  }

  const response = await fetch(`${API_BASE_URL}/products/${slug}/reviews`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Failed to load reviews (${response.status})`);
  }

  return response.json();
}

export async function submitReview(token, productId, { rating, comment }) {
  if (!API_BASE_URL) {
    throw new Error("API is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ rating, comment }),
  });

  return parseAuthResponse(response);
}

