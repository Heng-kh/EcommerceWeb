const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";

export function isApiEnabled() {
  return Boolean(API_BASE_URL);
}

function authHeaders(token, json = true) {
  const headers = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";
  return headers;
}

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const firstError = payload?.errors
      ? Object.values(payload.errors).flat()[0]
      : null;
    throw new Error(firstError || payload?.message || `Request failed (${response.status})`);
  }

  return payload;
}

export async function loginAdmin({ email, password }) {
  const response = await fetch(`${API_BASE_URL}/auth/admin/login`, {
    method: "POST",
    headers: authHeaders(null),
    body: JSON.stringify({ email, password }),
  });

  return parseResponse(response);
}

export async function fetchProducts() {
  const response = await fetch(`${API_BASE_URL}/products`, {
    headers: authHeaders(null, false),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

export async function fetchAdminProducts(token) {
  const response = await fetch(`${API_BASE_URL}/admin/products`, {
    headers: authHeaders(token, false),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

export async function uploadProductImage(token, file) {
  const body = new FormData();
  body.append("image", file);

  const response = await fetch(`${API_BASE_URL}/admin/products/upload-image`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.message || `Upload failed (${response.status})`);
  }

  return payload.data;
}

export async function createProduct(token, data) {
  const response = await fetch(`${API_BASE_URL}/admin/products`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

export async function updateProduct(token, id, data) {
  const response = await fetch(`${API_BASE_URL}/admin/products/${id}`, {
    method: "PUT",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

export async function deleteProduct(token, id) {
  const response = await fetch(`${API_BASE_URL}/admin/products/${id}`, {
    method: "DELETE",
    headers: authHeaders(token, false),
  });
  return parseResponse(response);
}

export async function fetchAdminOrders(token) {
  const response = await fetch(`${API_BASE_URL}/admin/orders`, {
    headers: authHeaders(token, false),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

export async function updateOrderStatus(token, id, status) {
  const response = await fetch(`${API_BASE_URL}/admin/orders/${id}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

export async function fetchAdminSiteMedia(token) {
  const response = await fetch(`${API_BASE_URL}/admin/site-media`, {
    headers: authHeaders(token, false),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

export async function uploadSiteMediaImage({ token, key, file }) {
  const body = new FormData();
  body.append("image", file);

  const response = await fetch(`${API_BASE_URL}/admin/site-media/${key}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.message || `Upload failed (${response.status})`);
  }

  return payload.data;
}

export async function updateSiteMediaMeta(token, key, data) {
  const response = await fetch(`${API_BASE_URL}/admin/site-media/${key}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(data),
  });
  const payload = await parseResponse(response);
  return payload.data;
}

// ── Brands ──
export async function fetchBrands(token) {
  const response = await fetch(`${API_BASE_URL}/admin/brands`, { headers: authHeaders(token, false) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function createBrand(token, data) {
  const response = await fetch(`${API_BASE_URL}/admin/brands`, { method: "POST", headers: authHeaders(token), body: JSON.stringify(data) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function updateBrand(token, id, data) {
  const response = await fetch(`${API_BASE_URL}/admin/brands/${id}`, { method: "PUT", headers: authHeaders(token), body: JSON.stringify(data) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function deleteBrand(token, id) {
  return parseResponse(await fetch(`${API_BASE_URL}/admin/brands/${id}`, { method: "DELETE", headers: authHeaders(token, false) }));
}

// ── Categories ──
export async function fetchCategories(token) {
  const response = await fetch(`${API_BASE_URL}/admin/categories`, { headers: authHeaders(token, false) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function createCategory(token, data) {
  const response = await fetch(`${API_BASE_URL}/admin/categories`, { method: "POST", headers: authHeaders(token), body: JSON.stringify(data) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function updateCategory(token, id, data) {
  const response = await fetch(`${API_BASE_URL}/admin/categories/${id}`, { method: "PUT", headers: authHeaders(token), body: JSON.stringify(data) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function deleteCategory(token, id) {
  return parseResponse(await fetch(`${API_BASE_URL}/admin/categories/${id}`, { method: "DELETE", headers: authHeaders(token, false) }));
}

// ── Customers ──
export async function fetchCustomers(token) {
  const response = await fetch(`${API_BASE_URL}/admin/customers`, { headers: authHeaders(token, false) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function deleteCustomer(token, id) {
  return parseResponse(await fetch(`${API_BASE_URL}/admin/customers/${id}`, { method: "DELETE", headers: authHeaders(token, false) }));
}

// ── Reviews ──
export async function fetchAdminReviews(token) {
  const response = await fetch(`${API_BASE_URL}/admin/reviews`, { headers: authHeaders(token, false) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function deleteReview(token, id) {
  return parseResponse(await fetch(`${API_BASE_URL}/admin/reviews/${id}`, { method: "DELETE", headers: authHeaders(token, false) }));
}


// -- Coupons --
export async function fetchAdminCoupons(token) {
  const response = await fetch(`${API_BASE_URL}/admin/coupons`, { headers: authHeaders(token, false) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function createCoupon(token, data) {
  const response = await fetch(`${API_BASE_URL}/admin/coupons`, { method: "POST", headers: authHeaders(token), body: JSON.stringify(data) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function updateCoupon(token, id, data) {
  const response = await fetch(`${API_BASE_URL}/admin/coupons/${id}`, { method: "PUT", headers: authHeaders(token), body: JSON.stringify(data) });
  const payload = await parseResponse(response);
  return payload.data;
}
export async function deleteCoupon(token, id) {
  return parseResponse(await fetch(`${API_BASE_URL}/admin/coupons/${id}`, { method: "DELETE", headers: authHeaders(token, false) }));
}
