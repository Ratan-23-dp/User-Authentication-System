const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";
const EXPIRES_KEY = "auth_expires_at";

export const getToken = () => localStorage.getItem(TOKEN_KEY);

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getTokenExpiresAt = () => {
  const value = localStorage.getItem(EXPIRES_KEY);
  return value ? Number(value) : null;
};

export const saveAuth = (token, user, expiresAt) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (expiresAt) {
    localStorage.setItem(EXPIRES_KEY, String(expiresAt));
  }
};

export const clearAuth = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(EXPIRES_KEY);
};

export const isAuthenticated = () => {
  const token = getToken();
  if (!token) return false;

  const expiresAt = getTokenExpiresAt();
  if (expiresAt && Date.now() >= expiresAt) {
    clearAuth();
    return false;
  }
  return true;
};

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.status = response.status;
    throw error;
  }

  return data;
}

export const registerUser = (payload) =>
  request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const loginUser = (payload) =>
  request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const fetchDashboard = () => request("/api/auth/me");

export const checkAdminAccess = () => request("/api/auth/admin");

export const logoutUser = async () => {
  try {
    await request("/api/auth/logout", { method: "POST" });
  } catch {
    // Clear local session even if server is unreachable
  } finally {
    clearAuth();
  }
};
