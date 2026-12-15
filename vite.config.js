import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import path from "path";
import fs from "fs";

const APP_BASE = process.env.VITE_BASE || "/";

/**
 * Emits dist/offline-chunks.json listing all heavy lazy JS chunks (the 4 SSC question banks,
 * defaultTopicQuizzes index, Firebase, PDF export) that are intentionally excluded from the
 * blocking Service Worker `install` event so the SW installs in <1s on mobile data.
 * Right after activation, the SW fetches /offline-chunks.json and caches every chunk one-by-one
 * into `apex-surge-static-assets-v2` (matching Workbox's CacheFirst route) for 100% offline quizzes.
 */
function emitOfflineChunksManifest() {
  return {
    name: "apex-emit-offline-chunks-manifest",
    apply: "build",
    closeBundle() {
      try {
        const distDir = path.resolve(__dirname, "dist");
        const assetsDir = path.join(distDir, "assets");
        if (!fs.existsSync(assetsDir)) return;
        const files = fs.readdirSync(assetsDir);
        const lazyBanks = [];
        const optionalChunks = [];
        for (const f of files) {
          if (!f.endsWith(".js") && !f.endsWith(".css")) continue;
          const url = `/assets/${f}`;
          if (
            f.startsWith("cgl-") ||
            f.startsWith("data-defaultTopicQuizzes-") ||
            f.startsWith("maths2026") ||
            f.startsWith("gk2026")
          ) {
            lazyBanks.push(url);
          } else if (f.startsWith("vendor-firebase-") || f.startsWith("vendor-pdf-")) {
            optionalChunks.push(url);
          }
        }
        const manifestPayload = {
          generatedAt: new Date().toISOString(),
          quizBanks: lazyBanks.sort(),
          optionalChunks: optionalChunks.sort(),
          chunks: [...lazyBanks.sort(), ...optionalChunks.sort()],
        };
        fs.writeFileSync(
          path.join(distDir, "offline-chunks.json"),
          JSON.stringify(manifestPayload, null, 2),
          "utf8"
        );
      } catch (err) {
        console.warn("[emitOfflineChunksManifest] note:", err?.message || err);
      }
    },
  };
}

export default defineConfig({
  base: APP_BASE,
  server: {
    host: "0.0.0.0",
    port: 3000,
    strictPort: true,
    hmr: false,
  },
  preview: {
    host: "0.0.0.0",
    port: 3000,
  },
  optimizeDeps: {
    // Pre-bundle core runtime packages so dev preview cold-starts cleanly with zero dynamic module fetch stalls
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react-router-dom",
      "@tanstack/react-query",
      "lucide-react",
      "sonner",
      "framer-motion",
      "clsx",
      "tailwind-merge",
      "katex",
      "recharts",
      "canvas-confetti",
    ],
  },
  plugins: [
    react(),
    emitOfflineChunksManifest(),
    VitePWA({
      registerType: "autoUpdate",
      // Let src/main.jsx own the single deduplicated SW registration (updateViaCache: 'none')
      injectRegister: null,
      includeAssets: [
        "apple-touch-icon.png",
        "badge-monochrome-96.png",
      ],
      manifest: {
        name: "Apex Surge — SSC CGL Exam Preparation",
        short_name: "Apex Surge",
        description:
          "Ultimate SSC CGL study companion with focus timer, mock test analytics, topic-wise PYQ practice, and 100% offline access.",
        start_url: "/",
        scope: "/",
        id: "/",
        display: "standalone",
        display_override: ["standalone", "minimal-ui", "browser"],
        orientation: "portrait-primary",
        background_color: "#ffffff",
        theme_color: "#ffffff",
        lang: "en",
        dir: "ltr",
        categories: ["education", "productivity"],
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "pwa-maskable-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
          {
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
        ],
        shortcuts: [
          {
            name: "Dashboard",
            short_name: "Home",
            description: "Open study dashboard & quick focus timer",
            url: "/",
            icons: [{ src: "pwa-192x192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Daily Goals",
            short_name: "Goals",
            description: "Track your daily study targets and reminders",
            url: "/goals",
            icons: [{ src: "pwa-192x192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Subjects & PYQs",
            short_name: "Subjects",
            description: "Practice SSC CGL topic-wise PYQ quizzes offline",
            url: "/subjects",
            icons: [{ src: "pwa-192x192.png", sizes: "192x192", type: "image/png" }],
          },
          {
            name: "Mock Center",
            short_name: "Mocks",
            description: "Take timed SSC CGL mock tests offline",
            url: "/mocks",
            icons: [{ src: "pwa-192x192.png", sizes: "192x192", type: "image/png" }],
          },
        ],
      },
      workbox: {
        // Lightweight fast-install precache (< 2.5 MB): installs in < 1 second on mobile data so
        // the Service Worker NEVER aborts/rolls back before caching /index.html & all 6 app pages.
        // Heavy question-bank chunks (cgl-*.js, data-defaultTopicQuizzes-*.js) are cached immediately
        // after activation via /offline-chunks.json into apex-surge-static-assets-v2 (CacheFirst).
        globPatterns: ["**/*.{js,css,html,svg,woff2,ico}"],
        globIgnores: [
          "**/assets/aistudio/**",
          "**/*.map",
          "**/node_modules/**",
          "**/cgl-*.js",
          "**/data-defaultTopicQuizzes-*.js",
          "**/vendor-firebase-*.js",
          "**/vendor-pdf-*.js",
          "**/KaTeX_*.ttf",
          "**/KaTeX_*.woff",
          "offline-chunks.json",
        ],
        // Zero duplicate URLs in precacheAndRoute (manifest icons are added by VitePWA itself)
        dontCacheBustURLsMatching: /\.[a-f0-9]{8}\./i,
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
        // Match /?source=pwa, /?tab=..., /goals?..., etc. to the precached /index.html offline!
        ignoreURLParametersMatching: [/.*/],
        navigateFallback: "/index.html",
        navigateFallbackDenylist: [
          /^\/api\//,
          /^\/src\//,
          /^\/node_modules\//,
          /^\/@/,
          /^\/__/i,
          /^\/[^/?]+\.[^/]+$/,
        ],
        // Import the custom notification, push, and background offline-bank warmup logic into Workbox SW
        importScripts: ["/firebase-messaging-sw.js"],
        runtimeCaching: [
          {
            // All built JS/CSS/font assets (including lazy question banks cgl-*.js) served CacheFirst
            // so once warmed up, every topic quiz & page opens in < 50ms with mobile data OFF!
            urlPattern: ({ url, request }) =>
              url.origin === self.location.origin &&
              (url.pathname.startsWith("/assets/") ||
                request.destination === "script" ||
                request.destination === "style" ||
                request.destination === "font") &&
              !url.pathname.startsWith("/src/") &&
              !url.pathname.startsWith("/node_modules/") &&
              !url.pathname.startsWith("/@") &&
              !url.pathname.startsWith("/api/"),
            handler: "CacheFirst",
            options: {
              cacheName: "apex-surge-static-assets-v2",
              expiration: {
                maxEntries: 250,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            // Local images, icons & SVGs cached permanently for offline use
            urlPattern: ({ url, request }) =>
              url.origin === self.location.origin &&
              (request.destination === "image" || /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/i.test(url.pathname)),
            handler: "CacheFirst",
            options: {
              cacheName: "apex-surge-images-v2",
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 * 90,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            // Google Fonts stylesheets
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "google-fonts-stylesheets",
              expiration: {
                maxEntries: 15,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            // Google Fonts webfonts
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-webfonts",
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            // External user avatars (Google profile photo etc.) cached gracefully for offline display
            urlPattern: /^https:\/\/lh3\.googleusercontent\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "user-avatars-cache",
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        type: "classic",
        navigateFallback: "index.html",
      },
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
    target: "es2020",
    minify: "esbuild",
    cssCodeSplit: true,
    sourcemap: false,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            if (id.includes("react-dom") || /node_modules[\\/]react[\\/]/.test(id) || id.includes("scheduler")) {
              return "vendor-core";
            }
            if (id.includes("react-router") || id.includes("@remix-run") || id.includes("@tanstack")) {
              return "vendor-routing-query";
            }
            if (id.includes("firebase") || id.includes("@firebase")) {
              return "vendor-firebase";
            }
            if (id.includes("recharts") || id.includes("d3-")) {
              return "vendor-recharts";
            }
            if (id.includes("lucide-react")) {
              return "vendor-icons";
            }
            if (id.includes("framer-motion")) {
              return "vendor-motion";
            }
            if (id.includes("katex")) {
              return "vendor-katex";
            }
            if (id.includes("jspdf") || id.includes("html2canvas")) {
              return "vendor-pdf";
            }
            return "vendor-misc";
          }
          if (id.includes("/src/data/mathsTopicQuizzes") || id.includes("/src/data/maths2026/")) return "cgl-maths";
          if (id.includes("/src/data/reasoningTopicQuizzes")) return "cgl-reasoning";
          if (id.includes("/src/data/englishTopicQuizzes")) return "cgl-english";
          if (id.includes("/src/data/gaTopicQuizzes") || id.includes("/src/data/gk2026/")) return "cgl-ga";
          if (id.includes("/src/data/defaultTopicQuizzes")) return "data-defaultTopicQuizzes";
          if (
            id.includes("/src/lib/storage") ||
            id.includes("/src/lib/StorageManager") ||
            id.includes("/src/lib/studyUtils")
          ) {
            return "app-core";
          }
        },
      },
    },
  },
});
