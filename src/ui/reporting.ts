/**
 * Project-local observability helpers for boot/render failures.
 *
 * Keeps reporting simple and dependency-free: every failure gets written to
 * console.error and emits a browser error signal when possible.
 */
export type FailureSource = "main" | "ui-boot" | "ui-rerender";

const FALLBACK_EVENT_NAME = "cinema:ui-failure";

export function reportFailure(message: string, source: FailureSource): void {
  const prefixed = `[Cinema UI][${source}] ${message}`;

  if (typeof console !== "undefined" && typeof console.error === "function") {
    console.error(prefixed);
  }

  if (typeof window === "undefined") {
    return;
  }

  if (typeof ErrorEvent === "function") {
    try {
      window.dispatchEvent(new ErrorEvent("error", { message: prefixed }));
      return;
    } catch {
      // Fall back to a custom event in unusual runtimes.
    }
  }

  if (typeof CustomEvent === "function") {
    window.dispatchEvent(
      new CustomEvent(FALLBACK_EVENT_NAME, {
        detail: { message: prefixed, source },
      })
    );
  }
}
