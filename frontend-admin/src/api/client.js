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
