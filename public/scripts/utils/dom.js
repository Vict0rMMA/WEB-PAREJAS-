window.AppDom = {
  el(html) {
    const template = document.createElement("template");
    template.innerHTML = html.trim();
    const node = template.content.firstElementChild;
    if (!node) throw new Error("AppDom.el: HTML inválido");
    return node;
  },
};
