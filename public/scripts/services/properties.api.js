(function initPropertiesApi(global) {
  const { AppConfig } = global;

  function authHeader() {
    const token = global.AuthApi && typeof global.AuthApi.getToken === "function" ? global.AuthApi.getToken() : null;
    return token ? { Authorization: `Bearer ${token}` } : {};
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

  function errorFromBody(res, body, fallback) {
    if (body && body.error) return String(body.error);
    if (body && body.details && Array.isArray(body.details)) {
      const first = body.details[0];
      if (first && first.message) return String(first.message);
    }
    return fallback || `Error ${res.status}`;
  }

  async function list(queryParams) {
    const qs = new URLSearchParams(queryParams).toString();
    const url = `${AppConfig.apiBase}/properties?${qs}`;
    const res = await fetch(url, { credentials: "same-origin" });
    const body = await parseJsonResponse(res);
    if (!res.ok) {
      throw new Error(errorFromBody(res, body, "No se pudo cargar el listado"));
    }
    return body;
  }

  async function create(payload) {
    const res = await fetch(`${AppConfig.apiBase}/properties`, {
      method: "POST",
      credentials: "same-origin",
      headers: {
        "Content-Type": "application/json",
        ...authHeader(),
      },
      body: JSON.stringify(payload),
    });
    const body = await parseJsonResponse(res);
    if (!res.ok) {
      throw new Error(errorFromBody(res, body, "No se pudo publicar la propiedad"));
    }
    return body;
  }

  async function uploadPropertyImage(file) {
    const token = global.AuthApi && global.AuthApi.getToken();
    if (!token) {
      throw new Error("Debes iniciar sesion para subir imagenes");
    }
    const fd = new FormData();
    fd.append("image", file);
    const res = await fetch(`${AppConfig.apiBase}/upload/property-image`, {
      method: "POST",
      credentials: "same-origin",
      headers: { Authorization: `Bearer ${token}` },
      body: fd,
    });
    const body = await parseJsonResponse(res);
    if (!res.ok) {
      throw new Error(errorFromBody(res, body, "No se pudo subir la imagen"));
    }
    return body;
  }

  global.PropertiesApi = {
    list,
    create,
    uploadPropertyImage,
  };
})(window);
