// file caching system
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open("my-cache").then((cache) => {
            return cache.addAll([
                "./index.html",
                "./style.css",
                "./script.js",
                "./product-images/versace-pour-homme.jpg",
                "./product-images/ufo-parfums-liquid.jpeg",
                "./product-images/issey-miyake-leau-dissey.jpeg",
                "./product-images/house-of-matriarch-bonsai.jpg",
                "./product-images/fueguia-basilicum.jpeg",
                "./product-images/fragrance-world-bois-de-bois.jpeg",
                "./product-images/burberry-summer.jpeg",
                "./product-images/boticano-horizonte.jpg",
                "./product-images/aqua-colonia-blood-orange-basil.jpeg",
                "./product-images/alexandria-fragrances-italian-forest.jpeg"
            ]);
        })
    );
});

// retrieve site cache
self.addEventListener("fetch", (event) => {
    event.respondWith(
        caches.match(event.request).then((response) => {
            return response || fetch(event.request);
        })
    );
});