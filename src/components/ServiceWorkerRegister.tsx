"use client";

import { useEffect } from "react";

/** Registers the app-shell service worker so previously-visited pages work offline. */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return null;
}
