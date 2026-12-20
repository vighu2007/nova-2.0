# NOVA — Modern E-Commerce Website

NOVA is a responsive, front-end e-commerce website built with **HTML5, CSS3 and vanilla JavaScript**. It was built as an intermediate-level portfolio project: product browsing, search, filters, a persistent cart, coupon codes, validated checkout and an order confirmation page — all without a backend or build step.

> **Demo store.** No real payments are processed and no data leaves the browser.

## Features

- Subtle animated background (slowly drifting colour glows), glassmorphism navbar, smooth page transitions and hover effects
- Fully responsive (desktop, laptop, tablet, Android mobile) with a hamburger menu on small screens
- **Home:** hero banner, shop-by-category, featured products, promo/coupon banner, footer with contact and social links
- **Shop:** product grid, live search, category filter chips, price sorting (plus top-rated)
- **Cart:** quantity +/−, remove with animation, automatic subtotal, delivery charge, coupon codes, final total
- **Checkout:** name, email, mobile, address, city, PIN, Cash on Delivery or UPI, live order summary, inline form validation
- **Order success:** unique order ID, customer details, payment method, final amount, Continue Shopping
- Cart saved in `localStorage`; the cart count badge updates automatically on every page
- Graceful handling of corrupted storage, empty cart, missing images (fallback placeholder) and invalid URLs

## Project structure

```
nova/
├── index.html        Home page
├── shop.html         Product listing (search, filter, sort)
├── cart.html         Shopping cart
├── checkout.html     Checkout form
├── success.html      Order confirmation
├── css/
│   └── style.css     All styles (tokens, layout, components, responsive)
├── js/
│   ├── data.js       Product catalogue + store settings (prices, coupons)
│   ├── app.js        Shared logic: cart, navbar/footer, toast, transitions
│   ├── home.js       Home page rendering
│   ├── shop.js       Search / filter / sort
│   ├── cart.js       Cart page behaviour
│   ├── checkout.js   Validation and order placement
│   └── success.js    Order confirmation rendering
├── assets/
│   ├── favicon.svg
│   ├── hero.svg
│   └── products/     12 illustrated fallback images (SVG) + placeholder
└── README.md
```

## How to run locally

**Option 1 — just open it:** double-click `index.html`. Everything works from `file://`.

**Option 2 — local server (recommended for demos):**

```bash
cd nova
python -m http.server 8000      # Python 3
# or: npx serve .
```

Then open <http://localhost:8000>.

## Try it out (demo flow)

1. Open **Shop**, search for "watch", or filter by *Fashion*, sort by price.
2. Click **Add to Cart** on a few products — the cart badge updates.
3. Open the **Cart**: change quantities, remove an item, apply coupon `NOVA10` (10% off) or `WELCOME15` (15% off). Delivery is free above ₹999 (after discount), otherwise ₹49.
4. **Checkout**: submit empty to see validation, then fill valid details (mobile starts with 6–9, 6-digit PIN). Choose COD or UPI (e.g. `name@okbank`).
5. See the **confirmation** with a unique order ID like `NOVA-261221-K3F9Q`. Reload — the cart is empty, and the last order is still stored.

## How to deploy (free cloud hosting)

The site is 100% static, so it deploys anywhere with no configuration.

**Netlify (easiest):** go to <https://app.netlify.com/drop> and drag the `nova` folder onto the page. Done.

**GitHub Pages:**
1. Create a repository and upload the contents of `nova/` (so `index.html` is at the root).
2. *Settings → Pages →* Source: `main` branch, `/ (root)` → Save.
3. Your site appears at `https://<username>.github.io/<repo>/`.

**Vercel / Cloudflare Pages:** import the repository, set *Framework: Other*, leave build command empty and set the output directory to the project root (or `nova`).

All asset and page links are relative, so the site also works from a sub-path such as GitHub Pages.

## About PHP / MySQL

This version intentionally uses **no backend**, because static hosts (GitHub Pages, Netlify drop, Cloudflare Pages) cannot run PHP. Orders and the cart live in the browser's `localStorage`.

If you later deploy to PHP hosting (InfinityFree, Hostinger, a VPS), a natural next step is:

1. Create tables `products`, `orders`, `order_items` in MySQL.
2. Add `api/products.php` returning JSON, and `api/place-order.php` that validates input and uses **PDO prepared statements**.
3. Replace the arrays in `js/data.js` with `fetch('api/products.php')`, and POST the order object built in `js/checkout.js` to `place-order.php`.

The order object in `checkout.js` is already structured like a database record.

## Product photos

Product and hero photos are real photographs loaded from [Unsplash](https://unsplash.com) (free under the Unsplash License). If a photo cannot load (offline, blocked network, removed photo) the site automatically falls back to the bundled SVG illustration, so nothing ever shows as a broken image. To use your own photos, change the `image` path of a product in `js/data.js` (e.g. `assets/products/photos/watch.jpg`).

## Customising

- **Products, prices, categories, coupons, delivery charge:** edit `js/data.js`.
- **Colours / fonts:** change the CSS variables at the top of `css/style.css`.
- **Contact details & social links:** edit the footer in `js/app.js` (`renderLayout`).

## Notes for interviews

- The navbar and footer are rendered from one place (`app.js`) so every page stays consistent — a small example of avoiding repeated markup without a framework.
- User-entered text is escaped before being inserted into HTML (`escapeHtml`) to prevent XSS.
- Cart state is read defensively (`try/catch`, filtering unknown products, clamping quantities) so corrupted localStorage can't break the site.
- Accessibility basics: semantic landmarks, labels, `aria-live` regions, focus styles and reduced-motion support.
- Fonts (Sora, Inter) load from Google Fonts; if offline, the site falls back to system fonts.

## Browser support

Latest Chrome, Edge, Firefox, Safari and Android Chrome.
