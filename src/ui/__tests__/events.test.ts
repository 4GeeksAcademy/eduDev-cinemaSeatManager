import { describe, it, expect, beforeEach } from "vitest";
import { bootCinemaApp } from "../app";
import { loadScenario, getState, resetRoom, setRoom, setSelected } from "../state";
import { createRoom } from "../../cinema/seats";
import { reserveSeat } from "../../cinema/reserve";

function buildShell(): HTMLElement {
  const root = document.createElement("div");
  root.id = "app";
  root.innerHTML = `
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

describe("dashboard interactions", () => {
  beforeEach(() => {
    resetRoom();
    document.body.innerHTML = "";
  });

  it("selects an available seat and shows seat-level feedback", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const seatC5 = root.querySelector<HTMLButtonElement>(
      '[data-row="2"][data-col="4"]'
    );
    expect(seatC5).not.toBeNull();

    seatC5?.click();

    const rerenderedSeatC5 = root.querySelector<HTMLButtonElement>(
      '[data-row="2"][data-col="4"]'
    );
    const feedback = root.querySelector<HTMLElement>("#feedback-area");

    expect(rerenderedSeatC5?.className).toContain("seat-selected");
    expect(rerenderedSeatC5?.getAttribute("aria-pressed")).toBe("true");
    expect(feedback?.textContent).toContain("Seat C5 selected");
    expect(getState().selected).toEqual([[2, 4]]);
  });

  it("deselects a selected seat when clicked again", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const seatC5 = root.querySelector<HTMLButtonElement>(
      '[data-row="2"][data-col="4"]'
    );
    expect(seatC5).not.toBeNull();

    seatC5?.click();
    const rerenderedSeatC5 = root.querySelector<HTMLButtonElement>(
      '[data-row="2"][data-col="4"]'
    );
    rerenderedSeatC5?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    const latestSeatC5 = root.querySelector<HTMLButtonElement>(
      '[data-row="2"][data-col="4"]'
    );

    expect(latestSeatC5?.className).not.toContain("seat-selected");
    expect(latestSeatC5?.getAttribute("aria-pressed")).toBe("false");
    expect(feedback?.textContent).toContain("Seat C5 deselected");
    expect(getState().selected).toEqual([]);
  });

  it("blocks reservations on occupied seats and keeps click feedback visible", () => {
    loadScenario("partial");

    const root = buildShell();
    bootCinemaApp(root);

    const occupiedSeat = root.querySelector<HTMLButtonElement>(
      '[data-row="0"][data-col="0"]'
    );
    expect(occupiedSeat).not.toBeNull();

    occupiedSeat?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(feedback?.textContent).toContain("Seat A1 is already occupied");
    expect(getState().selected).toEqual([]);
  });

  it("reserves all selected seats via core reserveSeat and updates counters", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const seatA1 = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="0"]');
    expect(seatA1).not.toBeNull();
    seatA1?.click();

    const seatA2 = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="1"]');
    expect(seatA2).not.toBeNull();
    seatA2?.click();

    const reserveButton = root.querySelector<HTMLButtonElement>(
      "#reserve-selected"
    );
    expect(reserveButton).not.toBeNull();
    reserveButton?.click();

    const status = root.querySelector<HTMLElement>("#status-panel");
    const updatedSeatA1 = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="0"]');
    const updatedSeatA2 = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="1"]');
    const feedback = root.querySelector<HTMLElement>("#feedback-area");

    expect(status?.textContent).toContain("Occupied2");
    expect(status?.textContent).toContain("Available78");
    expect(status?.textContent).toContain("Occupancy2.50%");
    expect(updatedSeatA1?.className).toContain("seat-occupied");
    expect(updatedSeatA2?.className).toContain("seat-occupied");
    expect(updatedSeatA1?.getAttribute("aria-disabled")).toBe("true");
    expect(updatedSeatA2?.getAttribute("aria-disabled")).toBe("true");
    expect(feedback?.textContent).toContain("Reserved 2 seats successfully");
    expect(getState().selected).toEqual([]);
  });

  it("shows partial feedback when some reservations fail", () => {
    loadScenario("partial");

    const root = buildShell();
    bootCinemaApp(root);
    setSelected([
      [0, 0],
      [0, 1],
    ]);

    const reserveButton = root.querySelector<HTMLButtonElement>("#reserve-selected");
    expect(reserveButton).not.toBeNull();
    reserveButton?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(feedback?.textContent).toContain(
      "1 seat reserved successfully, but 1 could not be reserved"
    );
    expect(getState().selected).toEqual([[0, 0]]);
  });

  it("finds and highlights the first adjacent pair or shows a clear no-pair message", () => {
    let root = buildShell();
    bootCinemaApp(root);

    const findAdjacent = root.querySelector<HTMLButtonElement>("#find-adjacent");
    expect(findAdjacent).not.toBeNull();

    findAdjacent?.click();

    const adjacentFeedback = root.querySelector<HTMLElement>("#feedback-area");
    const first = root.querySelector<HTMLButtonElement>(
      '[data-row="0"][data-col="0"]'
    );
    const second = root.querySelector<HTMLButtonElement>(
      '[data-row="0"][data-col="1"]'
    );

    expect(adjacentFeedback?.textContent).toContain(
      "Adjacent seats found: A1 and A2"
    );
    expect(first?.className).toContain("seat-adjacent");
    expect(second?.className).toContain("seat-adjacent");

    root = buildShell();
    bootCinemaApp(root);
    loadScenario("nearly-full");
    const nearlyFullButton = root.querySelector<HTMLButtonElement>(
      '[data-scenario="nearly-full"]'
    );
    expect(nearlyFullButton).not.toBeNull();
    nearlyFullButton?.click();

    const emptyAdjacent = root.querySelector<HTMLButtonElement>("#find-adjacent");
    emptyAdjacent?.click();
    const noAdjacentFeedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(noAdjacentFeedback?.textContent).toContain("No adjacent seats available");
  });

  it("uses contextual adjacent search around one selected seat", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const seatB3 = root.querySelector<HTMLButtonElement>('[data-row="1"][data-col="2"]');
    seatB3?.click();
    root.querySelector<HTMLButtonElement>("#find-adjacent")?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    const suggestion = root.querySelector<HTMLButtonElement>(
      '[data-row="1"][data-col="3"]'
    );

    expect(feedback?.textContent).toContain("right-first");
    expect(suggestion?.className).toContain("seat-adjacent");
  });

  it("uses left-neighbor contextual fallback when right neighbor is not available", () => {
    const room = createRoom();
    reserveSeat(room, 0, 5);

    setRoom(room);

    const root = buildShell();
    bootCinemaApp(root);

    root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="4"]')?.click();
    root.querySelector<HTMLButtonElement>("#find-adjacent")?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    const selectedSeat = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="4"]');
    const leftSeat = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="3"]');

    expect(feedback?.textContent).toContain("left-first");
    expect(selectedSeat?.className).toContain("seat-selected");
    expect(leftSeat?.className).toContain("seat-adjacent");
  });

  it("falls back to global adjacent seats when contextual neighbors are unavailable", () => {
    const room = createRoom();
    reserveSeat(room, 0, 0);
    reserveSeat(room, 0, 2);
    setRoom(room);

    const root = buildShell();
    bootCinemaApp(root);

    root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="1"]')?.click();
    root.querySelector<HTMLButtonElement>("#find-adjacent")?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    const globalFirst = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="3"]');
    const globalSecond = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="4"]');

    expect(feedback?.textContent).toContain(
      "has no free left/right neighbor. Showing global adjacent seats instead."
    );
    expect(globalFirst?.className).toContain("seat-adjacent");
    expect(globalSecond?.className).toContain("seat-adjacent");
  });

  it("asks for one selected seat when multiple seats are selected for contextual adjacent search", () => {
    const root = buildShell();
    bootCinemaApp(root);

    root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="0"]')?.click();
    root.querySelector<HTMLButtonElement>('[data-row="1"][data-col="0"]')?.click();
    root.querySelector<HTMLButtonElement>("#find-adjacent")?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(feedback?.textContent).toContain(
      "Keep one seat selected for contextual adjacent search"
    );
  });

  it("loads scenario buttons and reset demo to empty state", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const partialButton = root.querySelector<HTMLButtonElement>(
      '[data-scenario="partial"]'
    );
    partialButton?.click();

    const partialStatus = root.querySelector<HTMLElement>("#status-panel");
    expect(partialStatus?.textContent).toContain("Occupied15");
    expect(partialStatus?.textContent).toContain("Available65");

    const resetButton = root.querySelector<HTMLButtonElement>("#reset-room");
    expect(resetButton).not.toBeNull();
    resetButton?.click();

    const resetStatus = root.querySelector<HTMLElement>("#status-panel");
    const feedback = root.querySelector<HTMLElement>("#feedback-area");

    expect(resetStatus?.textContent).toContain("Occupied0");
    expect(resetStatus?.textContent).toContain("Available80");
    expect(feedback?.textContent).toContain("Room reset to empty");

    const resetSeat = root.querySelector<HTMLButtonElement>(
      '[data-row="0"][data-col="0"]'
    );
    expect(resetSeat?.getAttribute("aria-disabled")).toBeNull();
  });

  it("handles stale scenario buttons gracefully without crashing", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const controls = root.querySelector<HTMLElement>('#controls-panel');
    expect(controls).not.toBeNull();

    const staleScenarioButton = document.createElement("button");
    staleScenarioButton.setAttribute("data-scenario", "legacy-room");
    staleScenarioButton.textContent = "Legacy room";
    controls?.appendChild(staleScenarioButton);

    staleScenarioButton.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(feedback?.textContent).toContain("Unknown scenario: legacy-room");
    const feedbackPanel = feedback?.firstElementChild as HTMLElement | null;
    expect(feedbackPanel?.getAttribute("class") ?? "").toContain("text-cinema-red");
    const seat = root.querySelector<HTMLButtonElement>('[data-row="0"][data-col="0"]');
    expect(seat).not.toBeNull();
  });

  it("requires at least one selected seat before reserve attempts", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const reserveButton = root.querySelector<HTMLButtonElement>("#reserve-selected");
    reserveButton?.click();

    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(feedback?.textContent).toContain("Select at least one available seat first");
    expect(getState().selected).toEqual([]);
  });

  it("supports selecting and reserving after scenario switch while preserving visible state", () => {
    const root = buildShell();
    bootCinemaApp(root);

    const fullButton = root.querySelector<HTMLButtonElement>('[data-scenario="full"]');
    fullButton?.click();

    const fullFeedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(fullFeedback?.textContent).toContain("Full room scenario loaded");
    expect(getState().room.flat().filter((value) => value === 1)).toHaveLength(80);

    const partialButton = root.querySelector<HTMLButtonElement>(
      '[data-scenario="partial"]'
    );
    partialButton?.click();

    const partialFeedback = root.querySelector<HTMLElement>("#feedback-area");
    const partialStatus = root.querySelector<HTMLElement>("#status-panel");
    expect(partialFeedback?.textContent).toContain("Partially occupied scenario loaded");
    expect(partialStatus?.textContent).toContain("Occupied15");
    expect(partialStatus?.textContent).toContain("Available65");
    expect(getState().room.flat().filter((value) => value === 1)).toHaveLength(15);

    const seatB1 = root.querySelector<HTMLButtonElement>('[data-row="1"][data-col="0"]');
    seatB1?.click();
    const reserve = root.querySelector<HTMLButtonElement>("#reserve-selected");
    reserve?.click();

    const postReserveStatus = root.querySelector<HTMLElement>("#status-panel");
    const feedback = root.querySelector<HTMLElement>("#feedback-area");
    expect(postReserveStatus?.textContent).toContain("Occupied16");
    expect(feedback?.textContent).toContain("Reserved 1 seat successfully");
  });
});
