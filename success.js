/* NOVA — order success page: shows the most recent order */
(function () {
  "use strict";

  function row(label, value) {
    return "<div><dt>" + label + "</dt><dd>" + window.NOVA.escapeHtml(value) + "</dd></div>";
  }

  function render() {
    var root = document.getElementById("success-root");
    if (!root) return;
    var N = window.NOVA;
    var o = N.Orders.last();

    if (!o || !o.id || !o.customer) {
      root.innerHTML = '<div class="success-card"><h1>No recent order found</h1>' +
        "<p>Place an order first and your confirmation will appear here.</p>" +
        '<div class="success-actions"><a href="shop.html" class="btn btn-primary">Start Shopping</a></div></div>';
      return;
    }

    var c = o.customer;
    var itemCount = (o.items || []).reduce(function (n, i) { return n + i.qty; }, 0);
    var when = "";
    try {
      when = new Date(o.placedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    } catch (e) { when = ""; }

    root.innerHTML = '<div class="success-card">' +
      '<div class="check"><svg viewBox="0 0 52 52" aria-hidden="true"><path d="M14 27 L23 36 L39 17"/></svg></div>' +
      "<h1>Order confirmed! 🎉</h1>" +
      "<p>Thank you, " + N.escapeHtml(c.name.split(" ")[0]) + ". We've received your order and will deliver it in 2–4 days.</p>" +
      '<div class="order-id" id="order-id">' + N.escapeHtml(o.id) + "</div>" +
      '<dl class="detail-list">' +
      row("Customer", c.name) +
      row("Email", c.email) +
      row("Mobile", "+91 " + c.mobile) +
      row("Deliver to", c.address + ", " + c.city + " - " + c.pin) +
      row("Payment method", o.payment + (o.upiId ? " (" + o.upiId + ")" : "")) +
      row("Items", itemCount + (itemCount === 1 ? " item" : " items")) +
      (o.discount ? row("Discount", "−" + N.money(o.discount) + (o.coupon ? " (" + o.coupon + ")" : "")) : "") +
      row("Delivery", o.delivery ? N.money(o.delivery) : "FREE") +
      (when ? row("Placed on", when) : "") +
      row("Total amount", N.money(o.total)) +
      "</dl>" +
      '<div class="success-actions">' +
      '<a href="shop.html" class="btn btn-primary">Continue Shopping</a>' +
      '<button type="button" class="btn btn-ghost" id="copy-id">Copy Order ID</button>' +
      "</div></div>";

    var copy = document.getElementById("copy-id");
    copy.addEventListener("click", function () {
      var done = function () { N.toast("Order ID copied"); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(o.id).then(done, function () { N.toast("Could not copy — select the ID manually", "error"); });
      } else {
        N.toast("Copy not supported in this browser", "error");
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
