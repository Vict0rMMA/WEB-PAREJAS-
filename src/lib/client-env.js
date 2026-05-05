/**
 * Normaliza la base pública de la API para el navegador (misma app: /api/v1).
 * Opcional: PUBLIC_API_BASE en .env si despliegas el front aparte y sirves este script desde el backend.
 */
function normalizeApiBase(raw) {
  const fallback = "/api/v1";
  if (raw == null || String(raw).trim() === "") return fallback;
  let s = String(raw).trim();
  if (/^https?:\/\//i.test(s)) {
    s = s.replace(/\/+$/, "");
    return s || fallback;
  }
  if (!s.startsWith("/")) s = `/${s}`;
  s = s.replace(/\/+$/, "");
  return s || fallback;
}

function getPublicApiBase() {
  return normalizeApiBase(process.env.PUBLIC_API_BASE);
}

function sendClientEnvScript(req, res) {
  const apiBase = getPublicApiBase();
  res.setHeader("Content-Type", "application/javascript; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.send(
    `window.__CLIENT_CONFIG__=${JSON.stringify({ apiBase })};\n`
  );
}

module.exports = {
  getPublicApiBase,
  sendClientEnvScript,
};
