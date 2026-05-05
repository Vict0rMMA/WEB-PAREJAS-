document.addEventListener("DOMContentLoaded", () => {
  const loginModal = document.getElementById("modal-login");
  const publishModal = document.getElementById("modal-publish");
  const btnLogin = document.getElementById("btn-login");
  const btnLogout = document.getElementById("btn-logout");
  const btnPublish = document.getElementById("btn-publish");
  const sessionLabel = document.getElementById("session-label");
  const formLogin = document.getElementById("form-login");
  const loginError = document.getElementById("login-error");
  const formPublish = document.getElementById("form-publish");
  const publishError = document.getElementById("publish-error");
  const pubImage = document.getElementById("pub-image");
  const pubPreviewWrap = document.getElementById("pub-preview-wrap");
  const pubPreview = document.getElementById("pub-preview");
  const pubSubmit = document.getElementById("pub-submit");

  let previewObjectUrl = null;

  function isLoggedIn() {
    return Boolean(window.AuthApi && window.AuthApi.getToken && window.AuthApi.getToken());
  }

  function updateSessionUi() {
    const on = isLoggedIn();
    if (sessionLabel) sessionLabel.hidden = !on;
    if (btnLogin) btnLogin.hidden = on;
    if (btnLogout) btnLogout.hidden = !on;
  }

  function openModal(modal) {
    if (!modal) return;
    modal.hidden = false;
    document.documentElement.classList.add("modal-open");
  }

  function closeModals() {
    [loginModal, publishModal].forEach((m) => {
      if (m) m.hidden = true;
    });
    document.documentElement.classList.remove("modal-open");
  }

  function setError(el, message) {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.textContent = message;
    el.hidden = false;
  }

  document.querySelectorAll("[data-modal-close]").forEach((node) => {
    node.addEventListener("click", () => closeModals());
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModals();
  });

  if (btnLogin) {
    btnLogin.addEventListener("click", () => {
      setError(loginError, "");
      openModal(loginModal);
      const email = document.getElementById("login-email");
      if (email) email.focus();
    });
  }

  if (btnLogout && window.AuthApi) {
    btnLogout.addEventListener("click", () => {
      window.AuthApi.clearSession();
      updateSessionUi();
    });
  }

  if (formLogin && window.AuthApi) {
    formLogin.addEventListener("submit", async (e) => {
      e.preventDefault();
      setError(loginError, "");
      const email = document.getElementById("login-email")?.value?.trim();
      const password = document.getElementById("login-password")?.value ?? "";
      if (!email || !password) {
        setError(loginError, "Completa correo y contraseña.");
        return;
      }
      try {
        await window.AuthApi.login(email, password);
        updateSessionUi();
        closeModals();
        formLogin.reset();
      } catch (err) {
        setError(loginError, err.message || "Credenciales incorrectas.");
      }
    });
  }

  function clearPublishPreview() {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
    if (pubPreview) pubPreview.removeAttribute("src");
    if (pubPreviewWrap) pubPreviewWrap.hidden = true;
    if (pubImage) pubImage.value = "";
  }

  if (pubImage) {
    pubImage.addEventListener("change", () => {
      const file = pubImage.files && pubImage.files[0];
      clearPublishPreview();
      if (!file || !pubPreview || !pubPreviewWrap) return;
      previewObjectUrl = URL.createObjectURL(file);
      pubPreview.src = previewObjectUrl;
      pubPreviewWrap.hidden = false;
    });
  }

  if (btnPublish) {
    btnPublish.addEventListener("click", () => {
      if (!isLoggedIn()) {
        openModal(loginModal);
        setError(loginError, "Inicia sesión para publicar una propiedad.");
        return;
      }
      setError(publishError, "");
      openModal(publishModal);
    });
  }

  if (formPublish && window.PropertiesApi) {
    formPublish.addEventListener("submit", async (e) => {
      e.preventDefault();
      setError(publishError, "");
      const title = document.getElementById("pub-title")?.value?.trim();
      const priceRaw = document.getElementById("pub-price")?.value;
      const location = document.getElementById("pub-location")?.value?.trim();
      const beds = Number(document.getElementById("pub-beds")?.value);
      const baths = Number(document.getElementById("pub-baths")?.value);
      const area = Number(document.getElementById("pub-area")?.value);
      const available = Boolean(document.getElementById("pub-available")?.checked);
      const file = pubImage && pubImage.files && pubImage.files[0];

      if (!title || !location) {
        setError(publishError, "Título y ubicación son obligatorios.");
        return;
      }
      const price = Number(priceRaw);
      if (!Number.isFinite(price) || price <= 0) {
        setError(publishError, "Indica un precio válido en COP.");
        return;
      }

      pubSubmit.disabled = true;
      try {
        let imageUrl;
        if (file) {
          const up = await window.PropertiesApi.uploadPropertyImage(file);
          if (!up || !up.url) throw new Error("La subida no devolvió una URL.");
          imageUrl = up.url;
        }

        const payload = {
          title,
          price,
          location,
          available,
          bedrooms: Number.isFinite(beds) ? beds : undefined,
          bathrooms: Number.isFinite(baths) ? baths : undefined,
          areaM2: Number.isFinite(area) ? area : undefined,
        };
        if (imageUrl) payload.imageUrl = imageUrl;

        await window.PropertiesApi.create(payload);
        clearPublishPreview();
        formPublish.reset();
        const avail = document.getElementById("pub-available");
        if (avail) avail.checked = true;
        closeModals();
        if (typeof window.ListingPage !== "undefined" && window.ListingPage.init) {
          await window.ListingPage.init();
        }
      } catch (err) {
        setError(publishError, err.message || "No se pudo guardar.");
      } finally {
        pubSubmit.disabled = false;
      }
    });
  }

  updateSessionUi();

  if (typeof window.ListingPage !== "undefined" && window.ListingPage.init) {
    window.ListingPage.init();
  }
});
