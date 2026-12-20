/* NOVA — checkout page: summary, validation, order placement */
(function () {
  "use strict";

  var N = function () { return window.NOVA; };

  var RULES = {
    name: function (v) {
      if (v.length < 3) return "Please enter your full name (at least 3 characters).";
      if (!/^[A-Za-z][A-Za-z .'-]*$/.test(v)) return "Name can contain only letters, spaces and . ' -";
      return "";
    },
    email: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address.";
    },
    mobile: function (v) {
      return /^[6-9]\d{9}$/.test(v) ? "" : "Enter a valid 10-digit Indian mobile number (starts with 6–9).";
    },
    address: function (v) {
      return v.length >= 10 ? "" : "Please enter your full address (at least 10 characters).";
    },
    city: function (v) {
      return /^[A-Za-z][A-Za-z .'-]{1,}$/.test(v) ? "" : "Please enter a valid city name.";
    },
    pin: function (v) {
      return /^[1-9]\d{5}$/.test(v) ? "" : "Enter a valid 6-digit PIN code.";
    },
    upi: function (v) {
      return /^[A-Za-z0-9._-]{2,}@[A-Za-z]{2,}$/.test(v) ? "" : "Enter a valid UPI ID like name@bank.";
    }
  };

  function field(id) { return document.getElementById(id); }

  function setError(id, msg) {
    var input = field(id);
    var wrap = input.closest(".field");
    wrap.classList.toggle("invalid", !!msg);
    wrap.querySelector(".error-msg").textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
  }

  function validateField(id) {
    var value = field(id).value.trim();
    var msg = RULES[id](value);
    setError(id, msg);
    return !msg;
  }

  function paymentMethod() {
    var checked = document.querySelector('input[name="payment"]:checked');
    return checked ? checked.value : "Cash on Delivery";
  }

  function renderSummary() {
    var t = N().Cart.totals();
    var box = field("checkout-summary");
    box.innerHTML = "<h3>Order Summary</h3>" +
      t.items.map(function (i) {
        var p = N().getProduct(i.id);
        return '<div class="mini-item"><img ' + N().imgAttrs(p) + ' alt="" width="52" height="52">' +
          "<div>" + N().escapeHtml(p.name) + "<br><small>Qty " + i.qty + " × " + N().money(p.price) + "</small></div>" +
          "<b>" + N().money(p.price * i.qty) + "</b></div>";
      }).join("") +
      '<div style="border-top:1px solid var(--border);margin:12px 0 6px"></div>' +
      '<div class="sum-row"><span>Subtotal</span><b>' + N().money(t.subtotal) + "</b></div>" +
      (t.coupon ? '<div class="sum-row discount"><span>Coupon (' + t.coupon.code + ')</span><b>−' + N().money(t.discount) + "</b></div>" : "") +
      '<div class="sum-row"><span>Delivery</span><b>' + (t.delivery === 0 ? "FREE" : N().money(t.delivery)) + "</b></div>" +
      '<div class="sum-total"><span>Total</span><span>' + N().money(t.total) + "</span></div>" +
      '<a href="cart.html" class="btn btn-ghost btn-block btn-sm" style="margin-top:18px">← Edit cart</a>';
  }

  function showFormError(msg) {
    var el = field("form-error");
    el.textContent = msg;
    el.classList.toggle("show", !!msg);
  }

  function submit(e) {
    e.preventDefault();
    showFormError("");

    var t = N().Cart.totals();
    if (!t.items.length) {
      showFormError("Your cart is empty. Please add products before placing an order.");
      return;
    }

    var ids = ["name", "email", "mobile", "address", "city", "pin"];
    var method = paymentMethod();
    if (method === "UPI") ids.push("upi");
    var allOk = true, firstBad = null;
    ids.forEach(function (id) {
      var ok = validateField(id);
      if (!ok && !firstBad) firstBad = id;
      allOk = allOk && ok;
    });
    if (!allOk) {
      showFormError("Please fix the highlighted fields and try again.");
      field(firstBad).focus();
      return;
    }

    var btn = field("place-order");
    btn.disabled = true;
    btn.textContent = "Placing order…";

    var order = {
      id: N().Orders.newId(),
      placedAt: new Date().toISOString(),
      customer: {
        name: field("name").value.trim(),
        email: field("email").value.trim(),
        mobile: field("mobile").value.trim(),
        address: field("address").value.trim(),
        city: field("city").value.trim(),
        pin: field("pin").value.trim()
      },
      payment: method,
      upiId: method === "UPI" ? field("upi").value.trim() : "",
      items: t.items.map(function (i) {
        var p = N().getProduct(i.id);
        return { id: p.id, name: p.name, price: p.price, qty: i.qty };
      }),
      subtotal: t.subtotal,
      discount: t.discount,
      coupon: t.coupon ? t.coupon.code : "",
      delivery: t.delivery,
      total: t.total
    };

    try {
      N().Orders.save(order);
    } catch (err) {
      btn.disabled = false;
      btn.textContent = "Place Order";
      showFormError("Could not save your order. Please try again.");
      return;
    }

    N().Cart.clear();
    document.body.classList.add("leaving");
    setTimeout(function () { window.location.href = "success.html"; }, 300);
  }

  function init() {
    var form = field("checkout-form");
    if (!form) return;

    var t = N().Cart.totals();
    if (!t.items.length) {
      field("checkout-layout").style.display = "none";
      field("checkout-empty").style.display = "block";
      return;
    }

    renderSummary();

    // live validation after the first blur
    Object.keys(RULES).forEach(function (id) {
      var el = field(id);
      el.addEventListener("blur", function () {
        if (id === "upi" && paymentMethod() !== "UPI") return;
        if (el.value.trim() !== "" || el.closest(".field").classList.contains("invalid")) validateField(id);
      });
      el.addEventListener("input", function () {
        if (el.closest(".field").classList.contains("invalid")) validateField(id);
      });
    });

    // digits only for mobile & PIN
    ["mobile", "pin"].forEach(function (id) {
      field(id).addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "");
      });
    });

    // show/hide UPI field
    document.querySelectorAll('input[name="payment"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var isUpi = paymentMethod() === "UPI";
        field("upi-box").classList.toggle("show", isUpi);
        if (!isUpi) setError("upi", "");
      });
    });

    form.addEventListener("submit", submit);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
