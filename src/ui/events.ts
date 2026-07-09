import { reserveSeat } from "../cinema/reserve";
import { findAdjacentSeats } from "../cinema/search";
import { SEAT_OCCUPIED } from "../cinema/types";
import type { Position } from "../cinema/types";
import { seatLabel } from "../cinema/display";
import {
  getState,
  isScenarioName,
  loadScenario,
  resetRoom,
  setAdjacent,
  setFeedback,
  setRoom,
  setSelected,
} from "./state";

/**
 * Determine whether a seat is in the current selection.
 */
function hasSelectedSeat(selection: Position[], row: number, col: number): boolean {
  return selection.some(([selectedRow, selectedCol]) =>
    selectedRow === row && selectedCol === col
  );
}

/**
 * Remove one seat from a list of selected seats.
 */
function withoutSeat(selection: Position[], row: number, col: number): Position[] {
  return selection.filter(
    ([selectedRow, selectedCol]) => selectedRow !== row || selectedCol !== col
  );
}

/**
 * Wire dashboard interactions using event delegation on the root element.
 * Controls are re-rendered by `renderDashboard`, so a single root listener
 * keeps event handling stable across rerenders.
 */
export function bindScenarioButtons(
  root: HTMLElement,
  onScenarioLoad: () => boolean
): void {
  root.addEventListener("click", (event) => {
    const button = event.target as HTMLElement | null;
    if (!button) return;

    const scenarioButton = button.closest<HTMLButtonElement>("[data-scenario]");
    if (scenarioButton) {
      const name = scenarioButton.getAttribute("data-scenario") ?? "";
      if (!isScenarioName(name)) {
        setFeedback(`Unknown scenario: ${name || "(not provided)"}`, true);
        onScenarioLoad();
        return;
      }

      loadScenario(name);
      onScenarioLoad();
      return;
    }

    const seatButton = button.closest<HTMLButtonElement>("[data-row][data-col]");
    if (seatButton && seatButton.closest("#seat-grid")) {
      const row = Number(seatButton.dataset.row);
      const col = Number(seatButton.dataset.col);
      if (Number.isNaN(row) || Number.isNaN(col)) return;

      const { room, selected } = getState();
      const value = room[row]?.[col];
      if (value === undefined) return;

      if (value === SEAT_OCCUPIED) {
        setFeedback(`Seat ${seatLabel([row, col])} is already occupied`, true);
        setAdjacent(null);
        onScenarioLoad();
        return;
      }

      if (hasSelectedSeat(selected, row, col)) {
        setSelected(withoutSeat(selected, row, col));
        setAdjacent(null);
        setFeedback(`Seat ${seatLabel([row, col])} deselected`, false);
        onScenarioLoad();
        return;
      }

      setSelected([...selected, [row, col]]);
      setAdjacent(null);
      setFeedback(`Seat ${seatLabel([row, col])} selected`, false);
      onScenarioLoad();
      return;
    }

    const actionButton = button.closest<HTMLButtonElement>(
      "#reserve-selected, #find-adjacent, #reset-room"
    );
    if (!actionButton) return;

    if (actionButton.id === "reset-room") {
      resetRoom();
      setFeedback("Room reset to empty", false);
      onScenarioLoad();
      return;
    }

    if (actionButton.id === "find-adjacent") {
      const state = getState();

      if (state.selected.length > 1) {
        setAdjacent(null);
        setFeedback(
          "Keep one seat selected for contextual adjacent search, or clear selection to search globally.",
          true
        );
        onScenarioLoad();
        return;
      }

      if (state.selected.length === 1) {
        const selectedSeat = state.selected[0];
        const [row, col] = selectedSeat;
        const rowSeats = state.room[row];

        const rightSeat: Position | null =
          rowSeats?.[col + 1] === 0 ? [row, col + 1] : null;
        const leftSeat: Position | null =
          rowSeats?.[col - 1] === 0 ? [row, col - 1] : null;

        if (rightSeat) {
          const adjacent: [Position, Position] = [selectedSeat, rightSeat];
          setAdjacent(adjacent);
          setFeedback(
            `Adjacent to ${seatLabel(selectedSeat)} found: ${seatLabel(
              selectedSeat
            )} and ${seatLabel(rightSeat)} (right-first).`,
            false
          );
          onScenarioLoad();
          return;
        }

        if (leftSeat) {
          const adjacent: [Position, Position] = [selectedSeat, leftSeat];
          setAdjacent(adjacent);
          setFeedback(
            `Adjacent to ${seatLabel(selectedSeat)} found: ${seatLabel(
              selectedSeat
            )} and ${seatLabel(leftSeat)} (left-first).`,
            false
          );
          onScenarioLoad();
          return;
        }

        const globalAdjacent = findAdjacentSeats(state.room);
        if (!globalAdjacent) {
          setAdjacent(null);
          setFeedback(
            `No free left/right neighbor for seat ${seatLabel(
              selectedSeat
            )} in this row.`,
            true
          );
          onScenarioLoad();
          return;
        }

        setAdjacent(globalAdjacent);
        setFeedback(
          `Seat ${seatLabel(
            selectedSeat
          )} has no free left/right neighbor. Showing global adjacent seats instead.`,
          true
        );
        onScenarioLoad();
        return;
      }

      const adjacent = findAdjacentSeats(state.room);
      if (!adjacent) {
        setAdjacent(null);
        setFeedback("No adjacent seats available", true);
        onScenarioLoad();
        return;
      }

      setAdjacent(adjacent);
      setFeedback(
        `Adjacent seats found: ${seatLabel(adjacent[0])} and ${seatLabel(adjacent[1])}`,
        false
      );
      onScenarioLoad();
      return;
    }

    if (actionButton.id === "reserve-selected") {
      const state = getState();
      if (state.selected.length === 0) {
        setFeedback("Select at least one available seat first", true);
        onScenarioLoad();
        return;
      }

      const reservedLabels: string[] = [];
      const failedLabels: string[] = [];
      const nextSelection: Position[] = [];

      for (const seat of state.selected) {
        const result = reserveSeat(state.room, seat[0], seat[1]);
        const label = seatLabel(seat);

        if (result.success) {
          reservedLabels.push(label);
          continue;
        }

        failedLabels.push(label);
        nextSelection.push(seat);
      }

      if (reservedLabels.length > 0) {
        setRoom(state.room);
      }

      setAdjacent(null);

      if (failedLabels.length === 0) {
        setSelected([]);
        setFeedback(
          `Reserved ${reservedLabels.length} seat${
            reservedLabels.length === 1 ? "" : "s"
          } successfully.`,
          false
        );
        onScenarioLoad();
        return;
      }

      if (reservedLabels.length === 0) {
        setSelected(nextSelection);
        setFeedback(
          `No seats were reserved. These seats are not available: ${failedLabels.join(
            ", "
          )}`,
          true
        );
        onScenarioLoad();
        return;
      }

      setSelected(nextSelection);
      setFeedback(
        `${reservedLabels.length} seat${reservedLabels.length === 1 ? "" : "s"} reserved successfully, ` +
          `but ${failedLabels.length} could not be reserved: ${failedLabels.join(", ")}`,
        true
      );
      onScenarioLoad();
    }
  });
}
