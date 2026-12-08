const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";
const TIMEOUT_MS = 10_000;

async function fetchWithTimeout(url: string, options?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new Error("La requête a expiré. Veuillez réessayer.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function request<T>(path: string, options?: RequestInit, isRetry = false): Promise<T> {
  const res = await fetchWithTimeout(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });

  if (res.status === 401 && !isRetry) {
    const { useAuthStore } = await import("@/store/auth");
    const store = useAuthStore.getState();
    if (store.refreshToken) {
      try {
        const refreshRes = await fetchWithTimeout(`${API_BASE}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: store.refreshToken }),
        });
        if (!refreshRes.ok) throw new Error("refresh_failed");
        const { accessToken, refreshToken: newRefresh } = await refreshRes.json();
        store.setToken(accessToken, newRefresh);
        const headers = { ...(options?.headers as Record<string, string>) };
        if (headers.Authorization) headers.Authorization = `Bearer ${accessToken}`;
        return request<T>(path, { ...options, headers }, true);
      } catch {
        store.logout();
        throw new Error("Session expirée. Veuillez vous reconnecter.");
      }
    }
    store.logout();
    throw new Error("Non authentifié.");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? `API error ${res.status}`);
  }
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as unknown as T;
  }
  return res.json();
}

function authHeader(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export const bannersApi = {
  list: () => request<{ data: unknown[] }>("/banners"),
};

export const categoriesApi = {
  list: () => request<{ data: unknown[] }>("/categories"),
  get: (slug: string) => request<unknown>(`/categories/${slug}`),
};

export const productsApi = {
  list: (params?: Record<string, string | number>) => {
    const qs = params
      ? "?" + new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString()
      : "";
    return request<{ data: unknown[]; meta: unknown }>(`/products${qs}`);
  },
  get: (slug: string) => request<unknown>(`/products/${slug}`),
  flashSales: () => request<{ data: unknown[] }>("/products/flash-sales"),
};

export const cartApi = {
  get: (token: string) =>
    request<unknown>("/cart", { headers: authHeader(token) }),
  add: (token: string, productId: string, quantity: number) =>
    request<unknown>("/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
      headers: authHeader(token),
    }),
  update: (token: string, productId: string, quantity: number) =>
    request<unknown>(`/cart/items/${productId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
      headers: authHeader(token),
    }),
  remove: (token: string, productId: string) =>
    request<unknown>(`/cart/items/${productId}`, {
      method: "DELETE",
      headers: authHeader(token),
    }),
  clear: (token: string) =>
    request<unknown>("/cart", { method: "DELETE", headers: authHeader(token) }),
};

interface AuthResponse {
  user: { id: string; name: string; email: string; phone?: string; role: string; addresses?: unknown[] };
  accessToken: string;
  refreshToken: string;
}

export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  loginWithGoogle: (accessToken: string) =>
    request<AuthResponse>("/auth/google", {
      method: "POST",
      body: JSON.stringify({ access_token: accessToken }),
    }),
  register: (data: { name: string; email: string; password: string; phone?: string }) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  me: (token: string) =>
    request<unknown>("/auth/me", { headers: authHeader(token) }),
  logout: (token: string) =>
    request<unknown>("/auth/logout", {
      method: "POST",
      headers: authHeader(token),
    }),
  refresh: (refreshToken: string) =>
    request<unknown>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    }),
  requestPasswordReset: (email: string) =>
    request<unknown>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  confirmPasswordReset: (token: string, password: string) =>
    request<unknown>("/auth/reset-password/confirm", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),
};

export const ordersApi = {
  list: (token: string, page = 1) =>
    request<{ data: unknown[]; meta: unknown }>(`/orders?page=${page}`, {
      headers: authHeader(token),
    }),
  get: (token: string, id: string) =>
    request<unknown>(`/orders/${id}`, { headers: authHeader(token) }),
  create: (token: string, data: { addressId: string; shippingMode: string; couponCode?: string; notes?: string }) =>
    request<unknown>("/orders", {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
};

export const usersApi = {
  me: (token: string) =>
    request<unknown>("/users/me", { headers: authHeader(token) }),
  update: (token: string, data: unknown) =>
    request<unknown>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  getAddresses: (token: string) =>
    request<{ data: unknown[] }>("/users/addresses", { headers: authHeader(token) }),
  createAddress: (token: string, data: unknown) =>
    request<unknown>("/users/addresses", {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  deleteAddress: (token: string, id: string) =>
    request<unknown>(`/users/addresses/${id}`, {
      method: "DELETE",
      headers: authHeader(token),
    }),
};

export const shippingApi = {
  zones: () => request<{ data: unknown[] }>("/shipping/zones"),
  estimate: (zone: string, mode: string, subtotal: number) =>
    request<unknown>(`/shipping/estimate?zone=${zone}&mode=${mode}&subtotal=${subtotal}`),
};

export const couponsApi = {
  validate: (token: string, code: string, subtotal: number) =>
    request<unknown>("/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code, subtotal }),
      headers: authHeader(token),
    }),
};

export const vendorsApi = {
  register: (token: string, data: unknown) =>
    request<unknown>("/vendors/register", {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  me: (token: string) =>
    request<unknown>("/vendors/me", { headers: authHeader(token) }),
  updateMe: (token: string, data: unknown) =>
    request<unknown>("/vendors/me", {
      method: "PATCH",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  stats: (token: string) =>
    request<unknown>("/vendors/me/stats", { headers: authHeader(token) }),
};

export const reviewsApi = {
  byProduct: (productId: string) =>
    request<{ data: unknown[] }>(`/reviews/product/${productId}`),
  create: (token: string, data: { productId: string; rating: number; comment: string }) =>
    request<unknown>("/reviews", {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
};

export const adminApi = {
  stats: (token: string) =>
    request<unknown>("/admin/stats", { headers: authHeader(token) }),

  pendingProducts: (token: string) =>
    request<{ data: unknown[] }>("/admin/products/pending", { headers: authHeader(token) }),
  updateProductStatus: (token: string, id: string, status: string, reason?: string) =>
    request<unknown>(`/admin/products/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, reason }),
      headers: authHeader(token),
    }),

  getUsers: (token: string, page = 1) =>
    request<{ data: unknown[]; meta: unknown }>(`/admin/users?page=${page}`, { headers: authHeader(token) }),
  toggleUser: (token: string, id: string) =>
    request<unknown>(`/admin/users/${id}/toggle`, { method: "PATCH", headers: authHeader(token) }),
  updateUser: (token: string, id: string, data: { name?: string; email?: string; phone?: string; role?: string }) =>
    request<unknown>(`/admin/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  deleteUser: (token: string, id: string) =>
    request<unknown>(`/admin/users/${id}`, { method: "DELETE", headers: authHeader(token) }),
  resetUserPassword: (token: string, id: string, password: string) =>
    request<unknown>(`/admin/users/${id}/password`, {
      method: "PATCH",
      body: JSON.stringify({ password }),
      headers: authHeader(token),
    }),

  getVendors: (token: string) =>
    request<{ data: unknown[] }>("/admin/vendors", { headers: authHeader(token) }),
  updateVendorStatus: (token: string, id: string, status: string) =>
    request<unknown>(`/admin/vendors/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      headers: authHeader(token),
    }),

  getCategories: () =>
    request<{ data: unknown[] }>("/categories"),
  createCategory: (token: string, data: { name: string; slug: string; icon: string }) =>
    request<unknown>("/categories", {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  updateCategory: (token: string, id: string, data: { name: string; slug: string; icon: string }) =>
    request<unknown>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  deleteCategory: (token: string, id: string) =>
    request<unknown>(`/categories/${id}`, { method: "DELETE", headers: authHeader(token) }),

  getAllSubcategories: (token: string) =>
    request<{ data: unknown[] }>("/admin/subcategories", { headers: authHeader(token) }),
  getSubcategories: (token: string, parentId: string) =>
    request<{ data: unknown[] }>(`/admin/categories/${parentId}/subcategories`, { headers: authHeader(token) }),
  createSubcategory: (token: string, parentId: string, data: { name: string; slug: string; icon: string }) =>
    request<unknown>(`/categories/${parentId}/subcategories`, {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  updateSubcategory: (token: string, id: string, data: { name: string; slug: string; icon: string }) =>
    request<unknown>(`/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  deleteSubcategory: (token: string, id: string) =>
    request<unknown>(`/categories/${id}`, { method: "DELETE", headers: authHeader(token) }),

  getBanners: (token: string) =>
    request<{ data: unknown[] }>("/banners/all", { headers: authHeader(token) }),
  createBanner: (token: string, data: unknown) =>
    request<unknown>("/banners", {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  updateBanner: (token: string, id: string, data: unknown) =>
    request<unknown>(`/banners/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  deleteBanner: (token: string, id: string) =>
    request<unknown>(`/banners/${id}`, { method: "DELETE", headers: authHeader(token) }),

  getOrders: (token: string, page = 1, limit = 20, extraParams = "") =>
    request<{ data: unknown[]; meta: unknown }>(
      `/admin/orders?page=${page}&limit=${limit}${extraParams}`,
      { headers: authHeader(token) }
    ),
  updateOrderStatus: (token: string, id: string, status: string) =>
    request<unknown>(`/admin/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
      headers: authHeader(token),
    }),

  getNewsletterSubscribers: (token: string, page = 1, limit = 20) =>
    request<{ data: unknown[]; meta: unknown }>(
      `/admin/newsletter?page=${page}&limit=${limit}`,
      { headers: authHeader(token) }
    ),

  getShippingZones: (token: string) =>
    request<{ data: unknown[] }>("/admin/shipping", { headers: authHeader(token) }),
  createShippingZone: (token: string, data: unknown) =>
    request<unknown>("/admin/shipping", {
      method: "POST",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  updateShippingZone: (token: string, id: string, data: unknown) =>
    request<unknown>(`/admin/shipping/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: authHeader(token),
    }),
  deleteShippingZone: (token: string, id: string) =>
    request<unknown>(`/admin/shipping/${id}`, { method: "DELETE", headers: authHeader(token) }),
};

export const contactApi = {
  send: async (data: { nom: string; email: string; sujet: string; message: string }) => {
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: data.nom, email: data.email, subject: data.sujet, message: data.message }),
    });
    if (!res.ok) throw new Error("Erreur envoi");
    return res.json();
  },
};

export const newsletterApi = {
  subscribe: (email: string) =>
    request<{ message: string }>("/newsletter/subscribe", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
};

export async function uploadFile(token: string, file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error ?? "Erreur upload");
  }
  return res.json();
}
