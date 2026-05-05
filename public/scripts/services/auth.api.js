(function initAuthApi(global) {
  const { AppConfig } = global;

  const STORAGE_KEY = "inmomedellin_token";

  function getToken() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function setToken(token) {
    try {
      if (token) localStorage.setItem(STORAGE_KEY, token);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  function clearSession() {
    setToken(null);
  }

  async function parseJsonResponse(res) {
    const text = await res.text();
    if (!text) return {};
    try {
      return JSON.parse(text);
    } catch {
      return { raw: text };
    }
  }

  async function login(email, password) {
    const res = await fetch(`${AppConfig.apiBase}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      credentials: "same-origin",
    });
    const body = await parseJsonResponse(res);
    if (!res.ok) {
      const msg = body && body.error ? String(body.error) : "No se pudo iniciar sesion";
      throw new Error(msg);
    }
    if (body.token) setToken(body.token);
    return body;
  }

  global.AuthApi = {
    getToken,
    setToken,
    clearSession,
    login,
  };
})(window);
