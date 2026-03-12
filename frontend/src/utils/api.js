const API_BASE = '/api';

class ApiClient {
  constructor() {
    this.token = localStorage.getItem('verde_token');
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('verde_token', token);
    } else {
      localStorage.removeItem('verde_token');
    }
  }

  async request(path, options = {}) {
    const url = `${API_BASE}${path}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
      ...options.headers,
    };

    const res = await fetch(url, { ...options, headers });

    if (res.status === 401) {
      this.setToken(null);
      window.location.href = '/login';
      throw new Error('Session expired');
    }

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error?.message || 'Request failed');
    }

    return data;
  }

  get(path, params) {
    const query = params ? '?' + new URLSearchParams(params).toString() : '';
    return this.request(`${path}${query}`);
  }

  post(path, body) {
    return this.request(path, { method: 'POST', body: JSON.stringify(body) });
  }

  put(path, body) {
    return this.request(path, { method: 'PUT', body: JSON.stringify(body) });
  }

  delete(path) {
    return this.request(path, { method: 'DELETE' });
  }

  async uploadCSV(path, file) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}` },
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Upload failed');
    return data;
  }
}

export const api = new ApiClient();
