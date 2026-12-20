/* NOVA — shared logic: storage, cart, layout, helpers, transitions.
   Loaded on every page after data.js. */
(function () {
  "use strict";

  var CFG = window.NOVA_CONFIG;
  var PRODUCTS = window.NOVA_PRODUCTS || [];
  var CART_KEY = "nova_cart";
  var COUPON_KEY = "nova_coupon";
  var ORDER_KEY = "nova_last_order";
  var ORDERS_KEY = "nova_orders";

  /* ---------- safe storage ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }
  function remove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  /* ---------- helpers ---------- */
  function money(n) {
    return CFG.currency + Number(n).toLocaleString("en-IN");
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function getProduct(id) {
    id = Number(id);
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  // <img> src + onerror chain: real photo -> illustration -> placeholder
  function imgAttrs(p) {
    var fb = p.fallback || "assets/products/placeholder.svg";
    return 'src="' + p.image + '" onerror="this.onerror=function(){this.onerror=null;this.src=\'assets/products/placeholder.svg\'};this.src=\'' + fb + '\'"';
  }
  function stars(r) {
    var full = Math.round(r);
    return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
  }

  /* ---------- toast ---------- */
  function toast(message, type) {
    var wrap = document.getElementById("toast-wrap");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "toast-wrap";
      wrap.className = "toast-wrap";
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    var el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " error" : "");
    el.textContent = message;
    wrap.appendChild(el);
    setTimeout(function () {
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 320);
    }, 2400);
  }

  /* ---------- cart ---------- */
  var Cart = {
    // returns [{id, qty}] with unknown products / bad data removed
    items: function () {
      var raw = read(CART_KEY, []);
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (i) {
        return i && getProduct(i.id) && Number(i.qty) > 0;
      }).map(function (i) {
        return { id: Number(i.id), qty: Math.min(CFG.maxQty, Math.floor(Number(i.qty))) };
      });
    },
    save: function (items) {
      write(CART_KEY, items);
      if (!items.length) remove(COUPON_KEY); // an empty cart should not keep a coupon
      Cart.updateBadge();
      document.dispatchEvent(new CustomEvent("nova:cart"));
    },
    add: function (id, qty) {
      var p = getProduct(id);
      if (!p) { toast("Product not found", "error"); return false; }
      qty = qty || 1;
      var items = Cart.items();
      var found = items.filter(function (i) { return i.id === p.id; })[0];
      if (found) {
        if (found.qty + qty > CFG.maxQty) {
          toast("Maximum " + CFG.maxQty + " units per product", "error");
          return false;
        }
        found.qty += qty;
      } else {
        items.push({ id: p.id, qty: qty });
      }
      Cart.save(items);
      toast("Added “" + p.name + "” to cart");
      return true;
    },
    setQty: function (id, qty) {
      var items = Cart.items();
      qty = Math.max(1, Math.min(CFG.maxQty, qty));
      items.forEach(function (i) { if (i.id === Number(id)) i.qty = qty; });
      Cart.save(items);
    },
    remove: function (id) {
      Cart.save(Cart.items().filter(function (i) { return i.id !== Number(id); }));
    },
    clear: function () {
      Cart.save([]);
      remove(COUPON_KEY);
    },
    count: function () {
      return Cart.items().reduce(function (n, i) { return n + i.qty; }, 0);
    },
    updateBadge: function (animate) {
      var n = Cart.count();
      document.querySelectorAll(".cart-count").forEach(function (b) {
        b.textContent = n;
        b.style.display = n ? "grid" : "none";
        if (animate !== false) {
          b.classList.remove("bump");
          void b.offsetWidth;
          b.classList.add("bump");
        }
      });
    },
    // coupon
    coupon: function () {
      var c = read(COUPON_KEY, null);
      return c && CFG.coupons[c.code] ? c : null;
    },
    applyCoupon: function (code) {
      code = String(code || "").trim().toUpperCase();
      if (!code) return { ok: false, msg: "Enter a coupon code." };
      if (!CFG.coupons[code]) return { ok: false, msg: "Invalid coupon code." };
      write(COUPON_KEY, { code: code, percent: CFG.coupons[code] });
      return { ok: true, msg: code + " applied — " + CFG.coupons[code] + "% off!" };
    },
    removeCoupon: function () { remove(COUPON_KEY); },
    totals: function () {
      var items = Cart.items();
      var subtotal = items.reduce(function (s, i) { return s + getProduct(i.id).price * i.qty; }, 0);
      var c = Cart.coupon();
      var discount = c ? Math.round(subtotal * c.percent / 100) : 0;
      var after = subtotal - discount;
      var delivery = items.length === 0 ? 0 : (after >= CFG.freeDeliveryAbove ? 0 : CFG.deliveryCharge);
      return {
        items: items, subtotal: subtotal, discount: discount, coupon: c,
        delivery: delivery, total: after + delivery,
        toFree: Math.max(0, CFG.freeDeliveryAbove - after)
      };
    }
  };

  /* ---------- orders ---------- */
  var Orders = {
    newId: function () {
      var d = new Date();
      var stamp = String(d.getFullYear()).slice(2) + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2);
      var rand = Math.random().toString(36).slice(2, 7).toUpperCase();
      return "NOVA-" + stamp + "-" + rand;
    },
    save: function (order) {
      write(ORDER_KEY, order);
      var all = read(ORDERS_KEY, []);
      if (!Array.isArray(all)) all = [];
      all.push(order);
      write(ORDERS_KEY, all);
    },
    last: function () { return read(ORDER_KEY, null); }
  };

  /* ---------- product card (shared by home + shop) ---------- */
  function productCard(p, index) {
    var cat = (window.NOVA_CATEGORIES.filter(function (c) { return c.id === p.category; })[0] || {}).name || "";
    return '<article class="product-card" style="animation-delay:' + ((index || 0) * 60) + 'ms">' +
      '<div class="product-media">' +
      (p.tag ? '<span class="tag">' + escapeHtml(p.tag) + "</span>" : "") +
      '<img ' + imgAttrs(p) + ' alt="' + escapeHtml(p.name) + '" loading="lazy" width="600" height="600">' +
      "</div>" +
      '<div class="product-body">' +
      '<span class="product-cat">' + escapeHtml(cat) + "</span>" +
      "<h3>" + escapeHtml(p.name) + "</h3>" +
      '<div class="rating" aria-label="Rated ' + p.rating + ' out of 5">' + stars(p.rating) + "<small>" + p.rating + " (" + p.reviews + ")</small></div>" +
      '<div class="product-foot">' +
      '<div class="price">' + money(p.price) + (p.oldPrice ? "<s>" + money(p.oldPrice) + "</s>" : "") + "</div>" +
      '<button class="btn btn-primary btn-sm" type="button" data-add="' + p.id + '">Add to Cart</button>' +
      "</div></div></article>";
  }

  /* ---------- layout (navbar + footer) ---------- */
  var NAV = [
    { href: "index.html", label: "Home" },
    { href: "shop.html", label: "Shop" },
    { href: "cart.html", label: "Cart" }
  ];

  function renderLayout() {
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    var header = document.getElementById("site-header");
    var footer = document.getElementById("site-footer");

    if (!document.querySelector(".bg-anim")) {
      var bg = document.createElement("div");
      bg.className = "bg-anim";
      bg.setAttribute("aria-hidden", "true");
      bg.innerHTML = "<span></span><span></span><span></span>";
      document.body.insertBefore(bg, document.body.firstChild);
    }

    if (header) {
      header.innerHTML =
        '<nav class="navbar" aria-label="Main navigation"><div class="container">' +
        '<a href="index.html" class="logo" aria-label="NOVA home"><span class="logo-mark">N</span>NOVA</a>' +
        '<ul class="nav-links" id="nav-links">' +
        NAV.map(function (n) {
          return '<li><a href="' + n.href + '"' + (page === n.href ? ' class="active" aria-current="page"' : "") + ">" + n.label + "</a></li>";
        }).join("") +
        "</ul>" +
        '<div class="nav-actions">' +
        '<a href="cart.html" class="cart-link" aria-label="Open cart">🛒<span class="cart-count" style="display:none">0</span></a>' +
        '<button class="menu-toggle" id="menu-toggle" type="button" aria-label="Toggle menu" aria-expanded="false" aria-controls="nav-links">☰</button>' +
        "</div></div></nav>";
    }

    if (footer) {
      footer.innerHTML =
        '<footer class="footer"><div class="container">' +
        '<div class="footer-grid">' +
        '<div><a href="index.html" class="logo"><span class="logo-mark">N</span>NOVA</a>' +
        '<p style="margin-top:14px;max-width:290px">Modern essentials, delivered fast. Shop curated products across tech, fashion and home.</p>' +
        '<div class="socials">' +
        '<a href="https://www.instagram.com/" target="_blank" rel="noopener" aria-label="Instagram">IG</a>' +
        '<a href="https://twitter.com/" target="_blank" rel="noopener" aria-label="Twitter / X">X</a>' +
        '<a href="https://www.facebook.com/" target="_blank" rel="noopener" aria-label="Facebook">FB</a>' +
        '<a href="https://www.linkedin.com/" target="_blank" rel="noopener" aria-label="LinkedIn">IN</a>' +
        "</div></div>" +
        '<div><h4>Explore</h4><ul><li><a href="index.html">Home</a></li><li><a href="shop.html">Shop</a></li><li><a href="cart.html">Cart</a></li><li><a href="checkout.html">Checkout</a></li></ul></div>' +
        '<div><h4>Categories</h4><ul>' +
        window.NOVA_CATEGORIES.map(function (c) {
          return '<li><a href="shop.html?category=' + c.id + '">' + c.name + "</a></li>";
        }).join("") +
        "</ul></div>" +
        '<div><h4>Contact</h4><ul>' +
        '<li>📍 Mumbai, Maharashtra, India</li>' +
        '<li>📞 <a href="tel:+919876543210">+91 98765 43210</a></li>' +
        '<li>✉️ <a href="mailto:support@nova-store.example">support@nova-store.example</a></li>' +
        "</ul></div></div>" +
        '<div class="footer-bottom">© ' + new Date().getFullYear() + " NOVA. A student portfolio project — no real orders are processed.</div>" +
        "</div></footer>";
    }
  }

  function setupMenu() {
    var btn = document.getElementById("menu-toggle");
    var links = document.getElementById("nav-links");
    if (!btn || !links) return;
    function close() {
      links.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "☰";
    }
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "✕" : "☰";
    });
    links.addEventListener("click", function (e) { if (e.target.tagName === "A") close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 860) close(); });
  }

  /* ---------- smooth page transitions ---------- */
  function setupTransitions() {
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(mailto:|tel:|https?:)/i.test(href)) return;
      e.preventDefault();
      document.body.classList.add("leaving");
      setTimeout(function () { window.location.href = href; }, 240);
    });
    // coming back via the browser's back button should not stay faded out
    window.addEventListener("pageshow", function () { document.body.classList.remove("leaving"); });
  }

  /* ---------- scroll reveal ---------- */
  function setupReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- global Add-to-Cart handler (event delegation) ---------- */
  function setupAddButtons() {
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("[data-add]");
      if (!btn) return;
      Cart.add(btn.getAttribute("data-add"), 1);
    });
  }

  function init() {
    renderLayout();
    setupMenu();
    setupTransitions();
    setupAddButtons();
    setupReveal();
    Cart.updateBadge(false);
  }

  window.NOVA = {
    Cart: Cart, Orders: Orders, getProduct: getProduct, money: money,
    escapeHtml: escapeHtml, imgAttrs: imgAttrs, toast: toast, productCard: productCard, stars: stars,
    setupReveal: setupReveal
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
