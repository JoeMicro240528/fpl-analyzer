// FPL Pulse — Service Worker
// Strategy:
//   - Cache-first: static assets (app shell, icons, fonts, jerseys)
//   - Network-first with cache fallback: API routes (/api/*)
//   - Offline fallback page for navigation requests when network fails

const CACHE_VERSION = "v1"
const STATIC_CACHE = `fpl-static-${CACHE_VERSION}`
const API_CACHE = `fpl-api-${CACHE_VERSION}`
const OFFLINE_URL = "/offline"

// Static assets to pre-cache on install
const STATIC_PRECACHE = [
  "/",
  "/offline",
  "/manifest.json",
  "/icon-192.svg",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-icon.png",
]

// ─── Install: pre-cache static shell ─────────────────────────────────────────
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(STATIC_PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

// ─── Activate: clean up old caches ───────────────────────────────────────────
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== STATIC_CACHE && key !== API_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

// ─── Fetch: routing strategies ────────────────────────────────────────────────
self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Only handle same-origin requests
  if (url.origin !== self.location.origin) return

  // ── API routes: Network-first, cache fallback ──
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirstWithCacheFallback(request))
    return
  }

  // ── Jersey/badge images: Cache-first (they never change) ──
  if (url.pathname.startsWith("/jerseys/") || url.pathname.match(/\.(png|jpg|jpeg|svg|webp|gif)$/)) {
    event.respondWith(cacheFirstWithNetworkFallback(request))
    return
  }

  // ── Next.js static chunks: Cache-first ──
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirstWithNetworkFallback(request))
    return
  }

  // ── Navigation (page) requests: Network-first, offline fallback ──
  if (request.mode === "navigate") {
    event.respondWith(navigationWithOfflineFallback(request))
    return
  }

  // ── Everything else: Network-first ──
  event.respondWith(networkFirstWithCacheFallback(request))
})

// ─── Strategy: Cache-first ────────────────────────────────────────────────────
async function cacheFirstWithNetworkFallback(request) {
  const cache = await caches.open(STATIC_CACHE)
  const cached = await cache.match(request)
  if (cached) return cached

  try {
    const response = await fetch(request)
    if (response.ok) {
      cache.put(request, response.clone())
    }
    return response
  } catch {
    return new Response("Asset unavailable offline", { status: 503 })
  }
}

// ─── Strategy: Network-first ──────────────────────────────────────────────────
async function networkFirstWithCacheFallback(request) {
  const cache = await caches.open(API_CACHE)

  try {
    const response = await fetch(request)
    if (response.ok) {
      cache.put(request, response.clone())
    }
    return response
  } catch {
    const cached = await cache.match(request)
    if (cached) return cached
    return new Response(
      JSON.stringify({ error: "offline", message: "You are offline. Showing cached data." }),
      {
        status: 503,
        headers: { "Content-Type": "application/json", "X-FPL-Offline": "true" },
      },
    )
  }
}

// ─── Strategy: Navigate with offline fallback ─────────────────────────────────
async function navigationWithOfflineFallback(request) {
  try {
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(STATIC_CACHE)
      cache.put(request, response.clone())
    }
    return response
  } catch {
    const cache = await caches.open(STATIC_CACHE)
    const cached = await cache.match(request)
    if (cached) return cached

    // Return offline fallback page
    const offlinePage = await cache.match(OFFLINE_URL)
    if (offlinePage) return offlinePage

    return new Response(
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>FPL Pulse — Offline</title>
  <style>
    body{margin:0;background:#0f1623;color:#fff;font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:2rem}
    .icon{font-size:4rem;margin-bottom:1rem}
    h1{color:#00ff87;font-size:1.5rem;font-weight:900;margin:0 0 0.5rem}
    p{color:#94a3b8;font-size:.9rem;max-width:300px;margin:0 auto 1.5rem}
    button{background:#37003c;color:#fff;border:none;padding:.75rem 1.5rem;border-radius:12px;font-weight:700;cursor:pointer;font-size:.9rem}
  </style>
</head>
<body>
  <div>
    <div class="icon">⚽</div>
    <h1>You're offline</h1>
    <p>No internet connection. Open the app when you're back online to see the latest stats.</p>
    <button onclick="location.reload()">Try again</button>
  </div>
</body>
</html>`,
      { status: 200, headers: { "Content-Type": "text/html" } },
    )
  }
}
