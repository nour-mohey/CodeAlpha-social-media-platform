const API = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getCurrentUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

function setSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = '/pages/login.html';
    return false;
  }
  return true;
}

function redirectIfAuthed() {
  if (getToken()) {
    window.location.href = '/pages/feed.html';
    return true;
  }
  return false;
}

async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    throw err;
  }
  return data;
}

function showError(elId, message) {
  const el = document.getElementById(elId);
  if (el) el.innerHTML = `<div class="error-msg">${message}</div>`;
}

function showSuccess(elId, message) {
  const el = document.getElementById(elId);
  if (el) el.innerHTML = `<div class="success-msg">${message}</div>`;
}

function setLoading(btn, loading, label = 'Loading...') {
  if (!btn) return;
  if (loading) {
    btn.dataset.originalText = btn.textContent;
    btn.textContent = label;
    btn.disabled = true;
  } else {
    btn.textContent = btn.dataset.originalText || btn.textContent;
    btn.disabled = false;
  }
}

function avatarHtml(user, size = 36) {
  const initial = (user.username || '?')[0].toUpperCase();
  if (user.avatar_url) {
    return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.35)}px"><img src="${user.avatar_url}" alt="${user.username}"></div>`;
  }
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.35)}px">${initial}</div>`;
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString();
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
