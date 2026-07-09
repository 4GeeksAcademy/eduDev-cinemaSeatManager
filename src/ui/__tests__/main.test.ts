import { describe, it, expect, beforeEach, vi } from "vitest";

describe("main boot fallback", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
    vi.resetModules();
  });

  it("shows a visible fallback message when #app is missing", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const errorEvents: ErrorEvent[] = [];
    const onError = (event: ErrorEvent): void => {
      errorEvents.push(event);
    };
    window.addEventListener("error", onError);

    await import("../../main");

    const fallback = document.querySelector<HTMLElement>("#cinema-fallback-message");
    expect(fallback).not.toBeNull();
    expect(fallback?.getAttribute("role")).toBe("alert");
    expect(fallback?.textContent).toContain("#app container is missing");
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("#app container is missing from the page")
    );

    expect(errorEvents).toHaveLength(1);
    expect(errorEvents[0]).toBeInstanceOf(ErrorEvent);
    expect(errorEvents[0].message).toContain("#app container is missing from the page");
    errorSpy.mockRestore();
    window.removeEventListener("error", onError);
  });
});
