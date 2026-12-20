/* NOVA — home page: renders categories and featured products */
(function () {
  "use strict";

  function render() {
    var catGrid = document.getElementById("category-grid");
    var featGrid = document.getElementById("featured-grid");
    if (!catGrid || !featGrid) return;

    var counts = {};
    window.NOVA_PRODUCTS.forEach(function (p) { counts[p.category] = (counts[p.category] || 0) + 1; });

    catGrid.innerHTML = window.NOVA_CATEGORIES.map(function (c) {
      return '<a class="cat-card reveal" href="shop.html?category=' + c.id + '">' +
        '<span class="ico">' + c.icon + "</span><h3>" + c.name + "</h3>" +
        "<p>" + c.blurb + " · " + (counts[c.id] || 0) + " items</p></a>";
    }).join("");

    var featured = window.NOVA_PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 6);
    featGrid.innerHTML = featured.map(function (p, i) { return window.NOVA.productCard(p, i); }).join("");

    window.NOVA.setupReveal();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
