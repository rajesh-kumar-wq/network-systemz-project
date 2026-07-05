const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";

export const authStorage = {
  get() {
    try {
      return JSON.parse(localStorage.getItem("fandom_auth")) || null;
    } catch {
      return null;
    }
  },
  set(data) {
    localStorage.setItem("fandom_auth", JSON.stringify(data));
  },
  clear() {
    localStorage.removeItem("fandom_auth");
  },
};

async function request(path, options = {}) {
  const auth = authStorage.get();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (auth?.access) headers.Authorization = `Bearer ${auth.access}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.detail || Object.values(data).flat?.()[0] || "Request failed",
    );
  }
  return data;
}

export const api = {
  register(payload) {
    return request("/auth/register/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  login(payload) {
    return request("/auth/login/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  requestPasswordOtp(email) {
    return request("/auth/password/otp/request/", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
  resetPasswordWithOtp(payload) {
    return request("/auth/password/otp/reset/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  me() {
    return request("/auth/me/");
  },
  getProducts(params = {}) {
    const query = new URLSearchParams(params);
    const suffix = query.toString() ? `?${query}` : "";
    return request(`/products/${suffix}`);
  },
  getProduct(id) {
    return request(`/products/${id}/`);
  },
  createOrder(payload) {
    return request("/orders/create/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  verifyPayment(payload) {
    return request("/payments/verify/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getOrders() {
    return request("/orders/");
  },
  applyVendor(payload) {
    return request("/vendor/apply/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  vendorDashboard() {
    return request("/vendor/dashboard/");
  },
  vendorProfile() {
    return request("/vendor/profile/");
  },
  vendorProducts() {
    return request("/vendor/products/");
  },
  createVendorProduct(payload) {
    return request("/vendor/products/", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  updateVendorProduct(id, payload) {
    return request(`/vendor/products/${id}/`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },
  deleteVendorProduct(id) {
    return request(`/vendor/products/${id}/`, { method: "DELETE" });
  },
  vendorOrders() {
    return request("/vendor/orders/");
  },
};
