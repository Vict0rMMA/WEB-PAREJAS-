window.AppFormat = {
  formatCOP(value) {
    const n =
      typeof value === "string" ? parseFloat(String(value).replace(/,/g, "")) : Number(value);
    if (Number.isNaN(n)) return String(value);
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0,
    }).format(n);
  },

  formatDate(iso) {
    try {
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(iso));
    } catch {
      return iso;
    }
  },

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  },

  placeholderImage(id) {
    return `https://picsum.photos/seed/property-${id}/520/340`;
  },

  propertyImage(property) {
    if (property && property.imageUrl) {
      return property.imageUrl;
    }
    return this.placeholderImage(property && property.id ? property.id : 1);
  },
};
