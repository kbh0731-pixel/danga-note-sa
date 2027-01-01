/* Unit Price Note service worker — static shell + data cache */
var CACHE = "unit-price-note-sea-v4";
var ASSETS = [
  "./",
  "index.html",
  "style.css",
  "calc.js",
  "app.js",
  "data/items.json",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "images/vitamin-c.webp",
  "images/vitamin-d3.webp",
  "images/magnesium.webp",
  "images/omega3.webp",
  "images/vaseline.webp",
  "images/dove-soap.webp",
  "images/cosrx-essence.webp",
  "images/boj-sunscreen.webp",
  "images/bamboo-toothbrush.webp",
  "images/laundry-sheets.webp",
  "images/wool-dryer-balls.webp",
  "images/silicone-lids.webp",
  "images/biotin.webp",
  "images/collagen.webp",
  "images/zinc.webp",
  "images/aloe-vera-gel.webp",
  "images/silicone-food-bag.webp",
  "images/sponge-cloths.webp",
  "images/toothbrush-heads.webp",
  "images/rose-water.webp"
];

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  event.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      return res;
    }).catch(function () { return caches.match("index.html"); });
  }));
});
