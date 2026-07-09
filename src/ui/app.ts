import { getState } from "./state";
import { renderDashboard } from "./render";
import { bindScenarioButtons } from "./events";
import { reportFailure } from "./reporting";

/**
 * Boot the cinema dashboard inside the provided root element.
 * The root must contain the dashboard shell defined in `index.html`;
 * if it does not, a clear fallback message is rendered instead of crashing.
 */
export function bootCinemaApp(root: HTMLElement): void {
  const rendered = renderDashboardSafe(root, "boot");
  if (!rendered) {
    return;
  }

  bindScenarioButtons(root, () => renderDashboardSafe(root, "scenario rerender"));
}

function renderDashboardSafe(root: HTMLElement, context: "boot" | "scenario rerender"): boolean {
  const rendered = renderDashboard(root, getState());
  if (!rendered) {
    const message =
      "Cinema dashboard could not start: the expected HTML shell is missing or has drifted.";
    const contextLabel =
      context === "boot"
        ? "Initial dashboard boot failed"
        : "Dashboard re-render failed during scenario update";

    reportFailure(`${contextLabel}. ${message}`,
      context === "boot" ? "ui-boot" : "ui-rerender");

    root.innerHTML = `<p class="p-4 text-cinema-red" role="alert">${message}</p>`;
    return false;
  }

  return true;
}
