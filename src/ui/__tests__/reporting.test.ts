import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { reportFailure } from "../reporting";

describe("reportFailure", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("dispatches ErrorEvent when available", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const events: ErrorEvent[] = [];
    const onError = (event: ErrorEvent): void => {
      events.push(event);
    };

    window.addEventListener("error", onError);
    reportFailure("Boot shell missing", "main");

    expect(errorSpy).toHaveBeenCalledWith("[Cinema UI][main] Boot shell missing");
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(ErrorEvent);
    expect(events[0].message).toContain("Boot shell missing");

    window.removeEventListener("error", onError);
    errorSpy.mockRestore();
  });

  it("falls back to CustomEvent when ErrorEvent is unavailable", () => {
    const originalErrorEvent = (globalThis as any).ErrorEvent;
    const fallbackEvents: CustomEvent[] = [];
    const onFallback = (event: Event): void => {
      if (!(event instanceof CustomEvent)) return;
      fallbackEvents.push(event);
    };

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    (globalThis as any).ErrorEvent = undefined;
    window.addEventListener("cinema:ui-failure", onFallback as EventListener);

    reportFailure("Scenario rerender failed", "ui-rerender");

    expect(errorSpy).toHaveBeenCalledWith(
      "[Cinema UI][ui-rerender] Scenario rerender failed"
    );
    expect(fallbackEvents).toHaveLength(1);
    expect(fallbackEvents[0].detail).toMatchObject({
      message: "[Cinema UI][ui-rerender] Scenario rerender failed",
      source: "ui-rerender",
    });

    window.removeEventListener("cinema:ui-failure", onFallback as EventListener);
    errorSpy.mockRestore();
    (globalThis as any).ErrorEvent = originalErrorEvent;
  });
});
