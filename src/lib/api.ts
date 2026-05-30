const ensureApiSuffix = (url: string) => {
  const trimmed = url.trim().replace(/\/+$/, "");
  if (!trimmed) return "/api";
  return /\/api$/i.test(trimmed) ? trimmed : `${trimmed}/api`;
};

export const getApiUrl = () => {
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  // Uncomment when Render API is live:
  // if (import.meta.env.VITE_RENDER_API_URL) return import.meta.env.VITE_RENDER_API_URL;

  if (import.meta.env.VITE_API_URL) return ensureApiSuffix(import.meta.env.VITE_API_URL);

  if (hostname === 'www.oncanvas.in' || hostname === 'oncanvas.in') {
    return '/api';
  }

  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    // Vite dev proxy (/api → localhost:5000) avoids CORS on any dev port (8080, 8081, …)
    if (import.meta.env.DEV) {
      return '/api';
    }
    return 'http://localhost:5000/api';
  }

  return '/api';
};

export const getAuthToken = () =>
  localStorage.getItem('canvas_token') || sessionStorage.getItem('canvas_token');

export const authFetch = async (path: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${getApiUrl()}${path}`, { ...options, headers });
  const text = await res.text();

  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      const snippet = text.replace(/<[^>]+>/g, '').trim().slice(0, 120);
      throw new Error(snippet || `Server error (${res.status})`);
    }
  }

  if (!res.ok) {
    throw new Error(
      (typeof data.message === 'string' && data.message) ||
        (typeof data.error === 'string' && data.error) ||
        `Request failed (${res.status})`
    );
  }

  return data;
};
