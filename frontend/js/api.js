/**
 * api.js — thin wrapper around the REST API
 * All functions return { data, error }
 */

const BASE = '/api';

async function request(method, url, body = null) {
  try {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(BASE + url, opts);
    const json = await res.json().catch(() => null);

    if (!res.ok) {
      const msg = json?.error || (json?.errors ? json.errors.join('\n') : `HTTP ${res.status}`);
      return { data: null, error: msg, errors: json?.errors || null };
    }
    return { data: json, error: null };
  } catch (err) {
    return { data: null, error: 'Network error — is the server running?' };
  }
}

const API = {
  getExpenses: (params = {}) => {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null))
    ).toString();
    return request('GET', `/expenses${qs ? '?' + qs : ''}`);
  },
  getSummary: (month) => request('GET', `/expenses/summary${month ? `?month=${month}` : ''}`),
  createExpense: (data) => request('POST', '/expenses', data),
  updateExpense: (id, data) => request('PUT', `/expenses/${id}`, data),
  deleteExpense: (id) => request('DELETE', `/expenses/${id}`),
  clearAllExpenses: () => request('DELETE', '/expenses'),
};

window.API = API;
