// ==========================================
// AXION SERVICE WORKER
// OFFLINE SUPPORT VERSION 1.0
// ==========================================

const CACHE_NAME = "axion-cache-v1";

const APP_FILES = [
    "/",
    "/index.html",
    "/style.css",
    "/script.js",
    "/manifest.json",
    "/assets/axion-logo.png",
    "/assets/axion-icon.png",
    "/assets/favicon.ico"
];

// INSTALL SERVICE WORKER

self.addEventListener("install", event => {

    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(APP_FILES);
        })
    );

    self.skipWaiting();

});

// ACTIVATE SERVICE WORKER

self.addEventListener("activate", event => {

    event.waitUntil(
        caches.keys().then(cacheNames => {

            return Promise.all(
                cacheNames
                    .filter(name => name !== CACHE_NAME)
                    .map(name => caches.delete(name))
            );

        })
    );

    self.clients.claim();

});

// HANDLE REQUESTS

self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") {
        return;
    }

    const requestURL = new URL(event.request.url);

    // Only handle requests belonging to AXION's frontend.
    if (requestURL.origin !== self.location.origin) {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cachedResponse => {

            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request);

        })
    );

});