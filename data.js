/* NOVA — product catalogue and store settings.
   Replace this file with a fetch() to a PHP/MySQL API later (see README). */
(function () {
  "use strict";

  window.NOVA_CONFIG = {
    currency: "₹",
    deliveryCharge: 49,
    freeDeliveryAbove: 999,
    maxQty: 10,
    coupons: { NOVA10: 10, WELCOME15: 15 } // code -> percent off
  };

  window.NOVA_CATEGORIES = [
    { id: "electronics", name: "Electronics", icon: "🎧", blurb: "Audio, wearables & gadgets" },
    { id: "fashion", name: "Fashion", icon: "👟", blurb: "Streetwear & everyday style" },
    { id: "home", name: "Home & Living", icon: "🪴", blurb: "Decor that feels like you" },
    { id: "lifestyle", name: "Lifestyle", icon: "🕶️", blurb: "Accessories & self-care" }
  ];

  window.NOVA_PRODUCTS = [
    { id: 1, name: "Pulse Wireless Headphones", category: "electronics", price: 2499, oldPrice: 3299, rating: 4.6, reviews: 312, image: "https://images.unsplash.com/photo-1528017486352-b49206ec821b?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/headphones.svg", tag: "Bestseller", featured: true },
    { id: 2, name: "Orbit Smart Watch", category: "electronics", price: 3999, oldPrice: 5499, rating: 4.5, reviews: 198, image: "https://images.unsplash.com/photo-1523394643039-a2770cf4a2a0?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/watch.svg", tag: "New", featured: true },
    { id: 3, name: "Boom Mini Speaker", category: "electronics", price: 1799, oldPrice: 2299, rating: 4.4, reviews: 154, image: "https://images.unsplash.com/photo-1549400854-b4300f444934?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/speaker.svg", tag: "", featured: true },
    { id: 4, name: "Stride Running Sneakers", category: "fashion", price: 2999, oldPrice: 3999, rating: 4.7, reviews: 421, image: "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/sneakers.svg", tag: "Hot", featured: true },
    { id: 5, name: "Urban Everyday Backpack", category: "fashion", price: 1499, oldPrice: 1999, rating: 4.3, reviews: 267, image: "https://images.unsplash.com/photo-1681334921874-5bafe8acf433?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/backpack.svg", tag: "", featured: true },
    { id: 6, name: "Cloud Cotton T-Shirt", category: "fashion", price: 699, oldPrice: 999, rating: 4.2, reviews: 509, image: "https://images.unsplash.com/photo-1716951984700-64ea15a06f13?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/tshirt.svg", tag: "-30%", featured: false },
    { id: 7, name: "Glow Ambient Lamp", category: "home", price: 1299, oldPrice: 1699, rating: 4.6, reviews: 143, image: "https://images.unsplash.com/photo-1603959763292-7108b18f9dfb?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/lamp.svg", tag: "", featured: true },
    { id: 8, name: "Leafy Ceramic Planter", category: "home", price: 549, oldPrice: 799, rating: 4.5, reviews: 88, image: "https://images.unsplash.com/photo-1753967825586-e9af49bcfac6?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/plant.svg", tag: "Eco", featured: false },
    { id: 9, name: "Sunrise Coffee Mug", category: "home", price: 399, oldPrice: 549, rating: 4.4, reviews: 233, image: "https://images.unsplash.com/photo-1617902206819-ec9955c8fa44?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/mug.svg", tag: "", featured: false },
    { id: 10, name: "Aviator Shades", category: "lifestyle", price: 899, oldPrice: 1399, rating: 4.3, reviews: 176, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/sunglasses.svg", tag: "-35%", featured: false },
    { id: 11, name: "Classic Leather Wallet", category: "lifestyle", price: 799, oldPrice: 1099, rating: 4.5, reviews: 301, image: "https://images.unsplash.com/photo-1612023395494-1c4050b68647?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/wallet.svg", tag: "", featured: false },
    { id: 12, name: "Glow Vitamin-C Serum", category: "lifestyle", price: 649, oldPrice: 899, rating: 4.6, reviews: 412, image: "https://images.unsplash.com/photo-1564594228700-4b5ae46c70c5?auto=format&fit=crop&w=800&h=800&q=70", fallback: "assets/products/serum.svg", tag: "New", featured: false }
  ];
})();
