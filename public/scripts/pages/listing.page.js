(function initListingPage(global) {
  const { AppConfig, AppDom, AppFormat, PropertiesApi } = global;

  const ICONS = {
    bed: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10v9M3 10h18M21 10v9M7 15h10M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/></svg>`,
    bath: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12h16M6 12V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v4M8 22v-4M16 22v-4"/></svg>`,
    area: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>`,
  };

  const state = {
    page: 1,
    limit: AppConfig.defaultPageSize || 10,
    location: "",
    minPrice: "",
    maxPrice: "",
    sort: "recent",
  };

  function deriveStats(id) {
    const beds = (id % 4) + 1;
    const baths = (id % 3) + 1;
    const m2 = 48 + (id % 130);
    return { beds, baths, m2 };
  }

  function renderEmpty() {
    return AppDom.el(`
      <div class="state-panel state-panel--empty" role="status">
        <div class="state-panel__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M8 11h6"/>
          </svg>
        </div>
        <h3 class="state-panel__title">Sin resultados</h3>
        <p class="state-panel__text">Prueba otra ubicación o amplía el rango de precio. También puedes limpiar filtros y volver a buscar.</p>
      </div>
    `);
  }

  function renderError(message) {
    const safe = AppFormat.escapeHtml(message || "No fue posible obtener los datos.");
    return AppDom.el(`
      <div class="state-panel state-panel--error" role="alert">
        <div class="state-panel__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>
          </svg>
        </div>
        <h3 class="state-panel__title">No pudimos cargar los inmuebles</h3>
        <p class="state-panel__text">Revisa la conexion, que el servidor este activo y que la base de datos este configurada. Si el problema continua, contacta al administrador.</p>
        <p class="state-panel__hint">${safe}</p>
      </div>
    `);
  }

  function renderCards(properties) {
    const list = document.getElementById("property-list");
    list.innerHTML = "";

    if (!properties.length) {
      list.appendChild(renderEmpty());
      return;
    }

    for (const p of properties) {
      const fallback = deriveStats(p.id);
      const beds = typeof p.bedrooms === "number" ? p.bedrooms : fallback.beds;
      const baths = typeof p.bathrooms === "number" ? p.bathrooms : fallback.baths;
      const m2 = typeof p.areaM2 === "number" ? p.areaM2 : fallback.m2;
      const available = p.available;
      const imgSrc = String(AppFormat.propertyImage(p)).replace(/[<>"']/g, "");
      const card = AppDom.el(`
      <article class="card" data-id="${p.id}">
        <div class="card__media">
          <img src="${imgSrc}" alt="" loading="lazy" width="520" height="340" />
          <div class="card__badges">
            ${available ? `<span class="badge badge--featured">Disponible</span>` : `<span class="badge badge--off">No disponible</span>`}
            <span class="badge badge--sale">Venta</span>
          </div>
        </div>
        <div class="card__body">
          <div class="card__agent">InmoMedellín · Medellín</div>
          <div class="card__price">${AppFormat.formatCOP(p.price)}</div>
          <h3 class="card__title">${AppFormat.escapeHtml(p.title)}</h3>
          <div class="card__meta"><strong>${AppFormat.escapeHtml(p.location)}</strong> · Medellín, Antioquia</div>
          <div class="card__features">
            <span class="card__feature">${ICONS.bed} ${beds} hab.</span>
            <span class="card__feature">${ICONS.bath} ${baths} baños</span>
            <span class="card__feature">${ICONS.area} ${m2} m²</span>
          </div>
          <p class="card__desc">Publicado el ${AppFormat.formatDate(p.createdAt)}. Ref. #${p.id}.</p>
          <div class="card__footer">
            <button type="button" class="btn-details" data-detail="${p.id}">Ver detalles</button>
            <span class="card__ref">Ref. ${p.id}</span>
          </div>
        </div>
      </article>
    `);
      list.appendChild(card);
    }

    list.querySelectorAll("[data-detail]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-detail");
        const row = properties.find((x) => String(x.id) === id);
        if (!row) return;
        window.alert(
          `${row.title}\n${AppFormat.formatCOP(row.price)}\n${row.location}\nRef. ${row.id}`
        );
      });
    });
  }

  function renderPagination(page, totalPages) {
    const nav = document.getElementById("pagination");
    nav.innerHTML = "";

    const prev = AppDom.el(`<button type="button" aria-label="Anterior">« Anterior</button>`);
    prev.disabled = page <= 1;
    prev.addEventListener("click", () => {
      state.page -= 1;
      load();
    });

    const next = AppDom.el(`<button type="button" aria-label="Siguiente">Siguiente »</button>`);
    next.disabled = page >= totalPages;
    next.addEventListener("click", () => {
      state.page += 1;
      load();
    });

    nav.appendChild(prev);
    nav.appendChild(AppDom.el(`<span>Página ${page} de ${totalPages || 1}</span>`));
    nav.appendChild(next);
  }

  async function load() {
    const list = document.getElementById("property-list");
    const summary = document.getElementById("result-summary");
    const loading = document.getElementById("loading");

    loading.hidden = false;
    list.innerHTML = "";

    const params = {
      page: String(state.page),
      limit: String(state.limit),
      sort: state.sort,
    };
    if (state.location) params.location = state.location;
    if (state.minPrice) params.minPrice = state.minPrice;
    if (state.maxPrice) params.maxPrice = state.maxPrice;

    try {
      const json = await PropertiesApi.list(params);
      const items = json.data || [];
      renderCards(items);

      const { page, limit, total, totalPages } = json.pagination || {};
      const from = total === 0 ? 0 : (page - 1) * limit + 1;
      const to = Math.min(page * limit, total);
      summary.innerHTML = `Mostrando <strong>${from} - ${to}</strong> de <strong>${total}</strong> resultado(s)`;
      renderPagination(page, totalPages);
    } catch (e) {
      list.appendChild(renderError(e.message));
      summary.textContent = "";
    } finally {
      loading.hidden = true;
    }
  }

  function bindFilters() {
    document.getElementById("filter-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.page = 1;
      state.location = document.getElementById("f-location").value.trim();
      state.minPrice = document.getElementById("f-min").value.trim();
      state.maxPrice = document.getElementById("f-max").value.trim();
      load();
    });

    document.getElementById("filter-reset").addEventListener("click", () => {
      document.getElementById("f-location").value = "";
      document.getElementById("f-min").value = "";
      document.getElementById("f-max").value = "";
      state.page = 1;
      state.location = "";
      state.minPrice = "";
      state.maxPrice = "";
      load();
    });

    document.getElementById("sort-select").addEventListener("change", (e) => {
      state.sort = e.target.value;
      state.page = 1;
      load();
    });
  }

  let filtersBound = false;

  global.ListingPage = {
    init() {
      if (!filtersBound) {
        bindFilters();
        filtersBound = true;
      }
      return load();
    },
  };
})(window);
