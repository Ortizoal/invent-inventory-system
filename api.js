const API_BASE = 'http://localhost:8000/backend/api.php';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw payload || { error: 'Request failed' };
  }
  return payload;
}

export const authApi = {
  login: (username, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

export const categoriesApi = {
  list: () => request('/categories', { method: 'GET' }),
  create: (data) => request('/categories', { method: 'POST', body: JSON.stringify(data) }),
};

export const suppliersApi = {
  list: () => request('/suppliers', { method: 'GET' }),
  create: (data) => request('/suppliers', { method: 'POST', body: JSON.stringify(data) }),
};

export const productsApi = {
  list: () => request('/products', { method: 'GET' }),
  create: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
};

export const salesApi = {
  list: () => request('/sales', { method: 'GET' }),
  create: (data) => request('/sales', { method: 'POST', body: JSON.stringify(data) }),
};

export const reportsApi = {
  daily: () => request('/reports', { method: 'GET' }),
};
