const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

// ─── PRODUCTS ────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? "?" + new URLSearchParams(params).toString() : "";
    return request(`/products${qs}`);
  },
  get: (slug: string) => request(`/products/${slug}`),
  flashSales: () => request("/flash-sales"),
  search: (q: string) => request(`/search?q=${encodeURIComponent(q)}`),
};

// ─── CART ────────────────────────────────────────────────────────
export const cartApi = {
  get: (token: string) =>
    request("/cart", { headers: { Authorization: `Bearer ${token}` } }),
  add: (token: string, productId: string, qty: number) =>
    request("/cart/add", {
      method: "POST",
      body: JSON.stringify({ productId, qty }),
      headers: { Authorization: `Bearer ${token}` },
    }),
  remove: (token: string, itemId: string) =>
    request(`/cart/${itemId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }),
};

// ─── AUTH ────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
  me: (token: string) =>
    request("/users/me", { headers: { Authorization: `Bearer ${token}` } }),
};

// ─── ORDERS ─────────────────────────────────────────────────────
export const ordersApi = {
  create: (token: string, data: unknown) =>
    request("/orders", { method: "POST", body: JSON.stringify(data), headers: { Authorization: `Bearer ${token}` } }),
  get: (token: string, id: string) =>
    request(`/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
  list: (token: string) =>
    request("/orders", { headers: { Authorization: `Bearer ${token}` } }),
  tracking: (token: string, id: string) =>
    request(`/orders/${id}/tracking`, { headers: { Authorization: `Bearer ${token}` } }),
};

// ─── COUPONS ─────────────────────────────────────────────────────
export const couponsApi = {
  validate: (code: string, cartTotal: number) =>
    request("/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code, cartTotal }),
    }),
};

