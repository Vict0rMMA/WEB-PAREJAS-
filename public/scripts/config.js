(function initAppConfig(global) {
  const fromServer = global.__CLIENT_CONFIG__;
  const apiBase =
    fromServer && typeof fromServer.apiBase === "string" && fromServer.apiBase.trim()
      ? fromServer.apiBase.trim()
      : "/api/v1";

  global.AppConfig = {
    apiBase: apiBase.replace(/\/+$/, "") || "/api/v1",
    defaultPageSize: 10,
  };
})(window);
