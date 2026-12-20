/* NOVA — cart page: quantities, removal, coupon, totals */
(function () {
  "use strict";

  var N = function () { return window.NOVA; };
  var couponMsg = { text: "", ok: false };

  function itemHtml(item, i) {
    var p = N().getProduct(item.id);
    var max = window.NOVA_CONFIG.maxQty;
    return '<div class="cart-item" data-id="' + p.id + '" style="animation-delay:' + (i * 60) + 'ms">' +
      '<img ' + N().imgAttrs(p) + ' alt="' + N().escapeHtml(p.name) + '" width="96" height="96">' +
      "<div><h3>" + N().escapeHtml(p.name) + "</h3>" +
      '<p class="unit">' + N().money(p.price) + " each</p>" +
      '<div class="qty" role="group" aria-label="Quantity for ' + N().escapeHtml(p.name) + '">' +
      '<button type="button" data-dec="' + p.id + '" aria-label="Decrease quantity"' + (item.qty <= 1 ? " disabled" : "") + ">−</button>" +
      "<span aria-live=\"polite\">" + item.qty + "</span>" +
      '<button type="button" data-inc="' + p.id + '" aria-label="Increase quantity"' + (item.qty >= max ? " disabled" : "") + ">+</button>" +
      "</div></div>" +
      '<div class="cart-right"><div class="price">' + N().money(p.price * item.qty) + "</div>" +
      '<button type="button" class="remove-btn" data-remove="' + p.id + '">🗑 Remove</button></div>' +
      "</div>";
  }

  function render() {
    var root = document.getElementById("cart-root");
    var sub = document.getElementById("cart-sub");
    var t = N().Cart.totals();

    if (!t.items.length) {
      sub.textContent = "Nothing here yet.";
      root.innerHTML = '<div class="empty" style="margin-bottom:70px"><span class="ico">🛒</span><h3>Your cart is empty</h3>' +
        "<p>Looks like you haven't added anything yet. Discover something you'll love!</p>" +
        '<a href="shop.html" class="btn btn-primary">Start Shopping</a></div>';
      return;
    }

    var count = N().Cart.count();
    sub.textContent = count + (count === 1 ? " item" : " items") + " in your cart.";

    var cp = t.coupon;
    root.innerHTML = '<div class="cart-layout">' +
      '<div class="cart-list" id="cart-list">' + t.items.map(function (item, i) { return itemHtml(item, i); }).join("") + "</div>" +
      '<aside class="summary" aria-label="Order summary"><h3>Order Summary</h3>' +
      '<div class="sum-row"><span>Subtotal</span><b>' + N().money(t.subtotal) + "</b></div>" +
      (cp ? '<div class="sum-row discount"><span>Coupon (' + cp.code + " · " + cp.percent + '% off) <button type="button" class="remove-btn" id="remove-coupon">remove</button></span><b>−' + N().money(t.discount) + "</b></div>" : "") +
      '<div class="sum-row"><span>Delivery</span><b>' + (t.delivery === 0 ? "FREE" : N().money(t.delivery)) + "</b></div>" +
      (t.toFree > 0 ? '<div class="free-note">Add ' + N().money(t.toFree) + " more for FREE delivery 🚚</div>" : '<div class="free-note">🎉 You\'ve unlocked free delivery!</div>') +
      '<form class="coupon-form" id="coupon-form" novalidate>' +
      '<label class="sr-only" for="coupon-input">Coupon code</label>' +
      '<input id="coupon-input" type="text" placeholder="Coupon code" maxlength="20" autocomplete="off">' +
      '<button class="btn btn-ghost btn-sm" type="submit">Apply</button></form>' +
      '<div class="coupon-msg ' + (couponMsg.text ? (couponMsg.ok ? "ok" : "err") : "") + '" id="coupon-msg">' + N().escapeHtml(couponMsg.text) + "</div>" +
      '<div class="sum-total"><span>Total</span><span>' + N().money(t.total) + "</span></div>" +
      '<a href="checkout.html" class="btn btn-primary btn-block" style="margin-top:20px">Proceed to Checkout →</a>' +
      '<a href="shop.html" class="btn btn-ghost btn-block" style="margin-top:10px">Continue Shopping</a>' +
      "</aside></div>";
  }

  function changeQty(id, delta) {
    var item = N().Cart.items().filter(function (i) { return i.id === Number(id); })[0];
    if (!item) return;
    N().Cart.setQty(id, item.qty + delta);
  }

  function init() {
    var root = document.getElementById("cart-root");
    if (!root) return;

    root.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.hasAttribute("data-inc")) changeQty(t.getAttribute("data-inc"), 1);
      else if (t.hasAttribute("data-dec")) changeQty(t.getAttribute("data-dec"), -1);
      else if (t.hasAttribute("data-remove")) {
        var id = t.getAttribute("data-remove");
        var row = root.querySelector('.cart-item[data-id="' + id + '"]');
        var p = N().getProduct(id);
        if (row) {
          row.classList.add("removing");
          setTimeout(function () {
            N().Cart.remove(id);
            N().toast("Removed “" + (p ? p.name : "item") + "”");
          }, 300);
        } else {
          N().Cart.remove(id);
        }
      } else if (t.id === "remove-coupon") {
        N().Cart.removeCoupon();
        couponMsg = { text: "Coupon removed.", ok: true };
        render();
      }
    });

    root.addEventListener("submit", function (e) {
      if (e.target.id !== "coupon-form") return;
      e.preventDefault();
      var res = N().Cart.applyCoupon(document.getElementById("coupon-input").value);
      couponMsg = { text: res.msg, ok: res.ok };
      render();
    });

    // re-render whenever the cart changes (quantity, removal)
    document.addEventListener("nova:cart", render);
    // keep tabs in sync
    window.addEventListener("storage", function () { N().Cart.updateBadge(false); render(); });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
