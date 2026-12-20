/* NOVA — shop page: search, category filter, price sorting */
(function () {
  "use strict";

  var state = { q: "", category: "all", sort: "featured" };

  function validCategory(id) {
    return id === "all" || window.NOVA_CATEGORIES.some(function (c) { return c.id === id; });
  }

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = window.NOVA_PRODUCTS.filter(function (p) {
      var inCat = state.category === "all" || p.category === state.category;
      var inSearch = !q || p.name.toLowerCase().indexOf(q) !== -1 || p.category.indexOf(q) !== -1;
      return inCat && inSearch;
    });
    if (state.sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === "high") list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === "rating") list.sort(function (a, b) { return b.rating - a.rating; });
    return list;
  }

  function renderChips() {
    var chips = document.getElementById("chips");
    var all = [{ id: "all", name: "All" }].concat(window.NOVA_CATEGORIES);
    chips.innerHTML = all.map(function (c) {
      return '<button type="button" class="chip' + (state.category === c.id ? " active" : "") +
        '" data-cat="' + c.id + '" aria-pressed="' + (state.category === c.id) + '">' + c.name + "</button>";
    }).join("");
  }

  function renderProducts() {
    var grid = document.getElementById("product-grid");
    var info = document.getElementById("result-info");
    var list = filtered();
    info.textContent = "Showing " + list.length + " of " + window.NOVA_PRODUCTS.length + " products";
    if (!list.length) {
      grid.innerHTML = '<div class="empty"><span class="ico">🔎</span><h3>No products found</h3>' +
        "<p>Try a different search term or category.</p>" +
        '<button class="btn btn-primary" type="button" id="reset-filters">Clear filters</button></div>';
      return;
    }
    grid.innerHTML = list.map(function (p, i) { return window.NOVA.productCard(p, i); }).join("");
  }

  function syncUrl() {
    if (!window.history || !history.replaceState) return;
    var params = new URLSearchParams();
    if (state.category !== "all") params.set("category", state.category);
    if (state.q) params.set("q", state.q);
    var qs = params.toString();
    try { history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "")); } catch (e) { /* file:// restrictions */ }
  }

  function update() {
    renderChips();
    renderProducts();
    syncUrl();
  }

  function init() {
    var grid = document.getElementById("product-grid");
    if (!grid) return;

    var params = new URLSearchParams(location.search);
    var cat = params.get("category");
    if (cat && validCategory(cat)) state.category = cat;
    var q = params.get("q");
    if (q) state.q = q;

    var search = document.getElementById("search");
    var sort = document.getElementById("sort");
    search.value = state.q;

    var timer;
    search.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(function () { state.q = search.value; update(); }, 150);
    });
    sort.addEventListener("change", function () { state.sort = sort.value; update(); });

    document.getElementById("chips").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]");
      if (!b) return;
      state.category = b.getAttribute("data-cat");
      update();
    });

    grid.addEventListener("click", function (e) {
      if (e.target.closest("#reset-filters")) {
        state.q = ""; state.category = "all"; state.sort = "featured";
        search.value = ""; sort.value = "featured";
        update();
      }
    });

    update();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
