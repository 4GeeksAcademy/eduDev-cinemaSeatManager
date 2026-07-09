import "./style.css";
import { bootCinemaApp } from "./ui/app";
import { reportFailure } from "./ui/reporting";

/**
 * Show a visible fallback alert in the browser when the app cannot mount.
 * This keeps failures obvious for users while staying safe in Node-only runs.
 */
function renderFallbackMessage(message: string): void {
  if (typeof document === "undefined") {
    return;
  }

  const host = document.body;
  if (!host) {
    return;
  }

  const existing = host.querySelector<HTMLElement>("#cinema-fallback-message");
  if (existing) {
    existing.textContent = message;
    return;
  }

  const banner = document.createElement("div");
  banner.id = "cinema-fallback-message";
  banner.setAttribute("role", "alert");
  banner.setAttribute("aria-live", "assertive");
  banner.className =
    "mx-4 mt-4 rounded border border-cinema-red/30 bg-cinema-red/10 p-4 text-cinema-red";
  banner.textContent = message;
  host.appendChild(banner);
}

/**
 * Browser entry point for the cinema seat manager.
 *
 * The console scenario runner lives in `src/console.ts` and is invoked by the
 * `npm run console` script. This file is loaded by `index.html` in the browser,
 * so it only imports styles and guards all DOM access.
 */
function bootBrowserApp(): void {
  if (typeof document === "undefined") {
    return;
  }

  const app = document.getElementById("app");
  if (!app) {
    const message =
      "Cinema Seat Manager could not start: #app container is missing from the page.";
    reportFailure(message, "main");
    renderFallbackMessage(message);
    return;
  }

  bootCinemaApp(app);
}

bootBrowserApp();
