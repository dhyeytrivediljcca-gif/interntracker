import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { CacheFirst, ExpirationPlugin, NetworkOnly, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

interface SwMessageEvent {
  data?: { type?: string };
}

interface SwGlobal extends WorkerGlobalScope {
  skipWaiting: () => Promise<void>;
  addEventListener: (
    type: string,
    listener: (event: SwMessageEvent) => void
  ) => void;
}

declare const self: SwGlobal;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    // Never cache private student/admin/auth API responses
    {
      matcher: ({ url }) =>
        url.pathname === "/portal" ||
        url.pathname.startsWith("/api/") ||
        url.pathname.startsWith("/student/") ||
        url.pathname.startsWith("/admin/"),
      handler: new NetworkOnly(),
    },
    // Cache public icons and static images safely
    {
      matcher: ({ url }) =>
        url.pathname.startsWith("/icons/") ||
        url.pathname.startsWith("/images/"),
      handler: new CacheFirst({
        cacheName: "interntracker-static-media",
        plugins: [
          new ExpirationPlugin({
            maxEntries: 60,
            maxAgeSeconds: 30 * 24 * 60 * 60,
          }),
        ],
      }),
    },
    ...defaultCache,
  ],
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

self.addEventListener("message", (event: SwMessageEvent) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

serwist.addEventListeners();
