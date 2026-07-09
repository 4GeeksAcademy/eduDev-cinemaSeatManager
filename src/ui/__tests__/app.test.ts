import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderDashboard } from "../render";
import { bootCinemaApp } from "../app";
import indexHtml from "../../../index.html?raw";
import {
  getState,
  resetRoom,
  loadScenario,
  setSelected,
  setAdjacent,
  setFeedback,
} from "../state";

function buildShell(): HTMLElement {
  const root = document.createElement("div");
  root.id = "app";
  root.innerHTML = `
    <header>
      <h1>Cinema Seat Manager</h1>
    </header>
    <main>
      <section>
        <div id="seat-grid" aria-label="Seat grid"></div>
        <div id="seat-legend" aria-label="Seat legend"></div>
      </section>
      <aside>
        <div id="status-panel" aria-live="polite"></div>
        <div id="controls-panel"></div>
        <div id="feedback-area" role="status" aria-live="polite"></div>
      </aside>
    </main>
  `;
  return root;
}

function buildProductionShell(): HTMLElement {
  const parsed = new DOMParser().parseFromString(indexHtml, "text/html");

  const shell = parsed.getElementById("app") as HTMLElement | null;
  if (!shell) {
    throw new Error("index.html must contain a #app root element.");
  }

  return shell;
}

describe("bootCinemaApp", () => {
  beforeEach(() => {
    resetRoom();
  });

  it("renders the full dashboard shell on boot", () => {
    const root = buildProductionShell();
    bootCinemaApp(root);

    expect(root.querySelectorAll("[data-row][data-col]")).toHaveLength(80);
    expect(root.querySelector("#controls-panel")).not.toBeNull();
    expect(root.querySelector("#status-panel")).not.toBeNull();
    expect(root.querySelector("#feedback-area")).not.toBeNull();
    expect(root.querySelector("#seat-grid")).not.toBeNull();
    expect(root.querySelector("#seat-legend")).not.toBeNull();
    expect(root.querySelector("#status-panel")?.textContent).toContain("Room status");
    expect(root.querySelector("#controls-panel")?.textContent).toContain("Actions");
    expect(root.querySelector("#controls-panel")?.textContent).toContain("Demo scenarios");
    expect(root.querySelector("#seat-legend")?.textContent).toContain("Available");
  });

  it("renders the production shell contract with real index.html and dashboard payload", () => {
    const root = buildProductionShell();
    bootCinemaApp(root);

    const status = root.querySelector<HTMLElement>("#status-panel");
    const grid = root.querySelector<HTMLElement>("#seat-grid");

    expect(status?.textContent).toContain("Occupied");
    expect(status?.textContent).toContain("Available");
    expect(status?.textContent).toContain("Total seats");
    expect(status?.textContent).toContain("Occupancy");

    expect(grid?.querySelectorAll("[data-row][data-col]")).toHaveLength(80);
    expect(grid?.querySelector("[data-row='0'][data-col='0']")).not.toBeNull();

    const legendItems = ["Available", "Occupied", "Selected", "Adjacent pair"];
    const legendText = root.querySelector("#seat-legend")?.textContent ?? "";
    for (const item of legendItems) {
      expect(legendText).toContain(item);
    }

    const gridText = grid?.textContent ?? "";
    expect(gridText).toContain("A");
    expect(gridText).toContain("H");
    expect(gridText).toContain("1");
    expect(gridText).toContain("10");

    expect(root.querySelector("#feedback-area")?.textContent).toBe("");

    expect(root.querySelector("#status-panel")?.textContent).toContain("Room status");
    expect(root.querySelector("#controls-panel")?.textContent).toContain("Actions");
    expect(root.querySelector("#controls-panel")?.textContent).toContain("Demo scenarios");
    expect(root.querySelector("#feedback-area")).not.toBeNull();
    expect(root.querySelector("#seat-legend")?.textContent).toContain("Available");
  });

  it("shows the learner-facing intro copy updated for multi-seat workflows", () => {
    const root = buildProductionShell();

    const intro = root.querySelector("header p");
    expect(intro?.textContent).toContain("Select seats");
    expect(intro?.textContent).toContain("reserve selected seats");
    expect(intro?.textContent).toContain("contextual");
  });

  it("shows initial counters as 0 occupied / 80 available", () => {
    const root = buildProductionShell();
    bootCinemaApp(root);

    const status = root.querySelector<HTMLElement>("#status-panel");
    expect(status?.textContent).toContain("Occupied0");
    expect(status?.textContent).toContain("Available80");
    expect(status?.textContent).toContain("Total seats80");
    expect(status?.textContent).toContain("Occupancy0.00%");
  });

  it("survives scenario re-render: scenario buttons still work after first click", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const firstButton = root.querySelector<HTMLButtonElement>(
      '[data-scenario="full"]'
    );
    expect(firstButton).not.toBeNull();

    firstButton!.click();

    const statusAfterFull = root.querySelector<HTMLElement>("#status-panel");
    const feedbackAfterFull = root.querySelector<HTMLElement>("#feedback-area");
    const fullButtonAfter = root.querySelector<HTMLElement>(
      '[data-scenario="empty"]'
    );

    expect(statusAfterFull?.textContent).toContain("Occupied80");
    expect(statusAfterFull?.textContent).toContain("Available0");
    expect(statusAfterFull?.textContent).toContain("Total seats80");
    expect(statusAfterFull?.textContent).toContain("Occupancy100.00%");
    expect(feedbackAfterFull?.textContent).toContain("Full room scenario loaded");
    expect(firstButton?.getAttribute("disabled")).toBeNull();
    expect(fullButtonAfter).not.toBeNull();

    fullButtonAfter!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const statusAfterEmpty = root.querySelector<HTMLElement>("#status-panel");
    const feedbackAfterEmpty = root.querySelector<HTMLElement>("#feedback-area");
    const seat00AfterEmpty = root.querySelector<HTMLButtonElement>(
      '[data-row="0"][data-col="0"]'
    );

    expect(statusAfterEmpty?.textContent).toContain("Occupied0");
    expect(statusAfterEmpty?.textContent).toContain("Available80");
    expect(feedbackAfterEmpty?.textContent).toContain("Empty room scenario loaded");
    expect(fullButtonAfter?.getAttribute("disabled")).toBeNull();
    expect(seat00AfterEmpty).not.toBeNull();
    expect(seat00AfterEmpty?.disabled).toBe(false);
  });

  it("renders the fallback when a partial shell drift is present on boot", () => {
    const root = buildShell();
    const statusPanel = root.querySelector("#status-panel");
    statusPanel?.remove();

    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    bootCinemaApp(root);

    expect(root.querySelector("[role=\"alert\"]")?.textContent).toContain(
      "expected HTML shell is missing"
    );
    expect(root.innerHTML).toContain("Cinema dashboard could not start");
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("shell is missing or has drifted")
    );
    errorSpy.mockRestore();
  });

  it("renders the same fallback if shell drifts during scenario rerender", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const seatGrid = root.querySelector("#seat-grid");
    seatGrid?.remove();

    const fullButton = root.querySelector<HTMLButtonElement>('[data-scenario="full"]');
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const errorEvents: ErrorEvent[] = [];
    const onError = (event: ErrorEvent): void => {
      errorEvents.push(event);
    };
    window.addEventListener("error", onError);

    fullButton?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(root.querySelector("[role=\"alert\"]")?.textContent).toContain(
      "expected HTML shell is missing"
    );
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("Dashboard re-render failed during scenario update")
    );
    expect(errorEvents).toHaveLength(1);
    expect(errorEvents[0]).toBeInstanceOf(ErrorEvent);
    expect(errorEvents[0].message).toContain("Dashboard re-render failed during scenario update");
    errorSpy.mockRestore();
    window.removeEventListener("error", onError);
  });

  it("renders a fallback message when the DOM shell is missing", () => {
    const root = document.createElement("div");
    bootCinemaApp(root);

    expect(root.textContent).toContain("Cinema dashboard could not start");
    expect(root.querySelector('[role="alert"]')).not.toBeNull();
  });

  it("renders action and scenario control groups from the shell contracts", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const controls = root.querySelector<HTMLElement>("#controls-panel");
    expect(controls).not.toBeNull();
    expect(controls?.querySelector("#reserve-selected")).not.toBeNull();
    expect(controls?.querySelector("#find-adjacent")).not.toBeNull();
    expect(controls?.querySelector("#reset-room")).not.toBeNull();
    expect(controls?.querySelector('[data-scenario="empty"]')).not.toBeNull();
    expect(controls?.querySelector('[data-scenario="partial"]')).not.toBeNull();
    expect(controls?.querySelector('[data-scenario="nearly-full"]')).not.toBeNull();
    expect(controls?.querySelector('[data-scenario="full"]')).not.toBeNull();

    expect(controls?.textContent).toContain("Actions");
    expect(controls?.textContent).toContain("Demo scenarios");
  });
});

describe("renderDashboard grid", () => {
  beforeEach(() => {
    resetRoom();
  });

  it("renders row labels A-H and column headers 1-10", () => {
    const root = buildProductionShell();
    renderDashboard(root, getState());

    const grid = root.querySelector<HTMLElement>("#seat-grid");
    const headers = grid?.textContent ?? "";
    expect(headers).toContain("A");
    expect(headers).toContain("H");
    expect(headers).toContain("1");
    expect(headers).toContain("10");
  });

  it("renders a visible SCREEN indicator above the seat grid", () => {
    const root = buildProductionShell();
    renderDashboard(root, getState());

    const screenIndicator =
      root.querySelector<HTMLElement>("#seat-grid [aria-label='Room facing the screen']");
    expect(screenIndicator).not.toBeNull();
    expect(screenIndicator?.textContent).toBe("SCREEN");
  });

  it("marks occupied seats as disabled and selected seats with aria-pressed", () => {
    loadScenario("partial");
    setSelected([[2, 4]]);

    const root = buildShell();
    renderDashboard(root, getState());

    const occupiedButton = root.querySelector<HTMLButtonElement>(
      '[data-row="0"][data-col="0"]'
    );
    const selectedButton = root.querySelector<HTMLButtonElement>(
      '[data-row="2"][data-col="4"]'
    );

    expect(occupiedButton?.getAttribute("aria-disabled")).toBe("true");
    expect(occupiedButton?.className).toContain("seat-occupied");
    expect(selectedButton?.getAttribute("aria-pressed")).toBe("true");
    const availableButton = root.querySelector<HTMLButtonElement>(
      '[data-row="0"][data-col="1"]'
    );
    expect(availableButton?.getAttribute("aria-pressed")).toBe("false");
  });

  it("highlights an adjacent pair in the grid", () => {
    loadScenario("empty");
    setAdjacent([
      [3, 5],
      [3, 6],
    ]);

    const root = buildShell();
    renderDashboard(root, getState());

    const first = root.querySelector<HTMLButtonElement>(
      '[data-row="3"][data-col="5"]'
    );
    const second = root.querySelector<HTMLButtonElement>(
      '[data-row="3"][data-col="6"]'
    );

    expect(first?.className).toContain("seat-adjacent");
    expect(second?.className).toContain("seat-adjacent");
  });

  it("renders feedback in the feedback area", () => {
    setFeedback("Seat reserved", false);

    const root = buildShell();
    renderDashboard(root, getState());

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(feedback?.textContent).toContain("Seat reserved");
  });
});
