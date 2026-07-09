import type { Room, Position } from "../cinema/types";
import { createRoom, cloneRoom } from "../cinema/seats";
import {
  emptyScenario,
  partialScenario,
  nearlyFullScenario,
  fullScenario,
} from "../cinema/scenarios";

/**
 * Supported demo scenario names.
 */
export type ScenarioName = "empty" | "partial" | "nearly-full" | "full";

/**
 * UI-only state. The seat data itself remains a `number[][]` managed by the
 * cinema core; this module only tracks presentation state (selected seats,
 * highlighted adjacent pair, feedback message).
 */
export type UIState = {
  room: Room;
  selected: Position[];
  adjacent: [Position, Position] | null;
  feedback: { message: string; isError: boolean } | null;
};

const scenarioBuilders: Record<ScenarioName, () => Room> = {
  empty: emptyScenario,
  partial: partialScenario,
  "nearly-full": nearlyFullScenario,
  full: fullScenario,
};

/**
 * Runtime guard for stale shell values in delegated scenario buttons.
 */
export function isScenarioName(value: string): value is ScenarioName {
  return Object.prototype.hasOwnProperty.call(scenarioBuilders, value);
}

let state: UIState = {
  room: createRoom(),
  selected: [],
  adjacent: null,
  feedback: null,
};

/**
 * Return the current UI state. The returned `room` and position arrays are
 * clones so callers cannot accidentally mutate the internal state without
 * going through the core functions.
 */
export function getState(): UIState {
  return {
    ...state,
    room: cloneRoom(state.room),
    selected: state.selected.map(([row, col]) => [row, col]),
    adjacent: state.adjacent
      ? [[...state.adjacent[0]], [...state.adjacent[1]]]
      : null,
  };
}

/**
 * Replace the current room with an externally prepared room snapshot.
 */
export function setRoom(room: Room): void {
  state = {
    ...state,
    room: cloneRoom(room),
  };
}

/**
 * Replace the current room with a fresh empty room and clear presentation state.
 */
export function resetRoom(): void {
  state = {
    room: createRoom(),
    selected: [],
    adjacent: null,
    feedback: null,
  };
}

/**
 * Load a named demo scenario. Throws if the scenario name is unknown.
 */
export function loadScenario(name: ScenarioName): void {
  const builder = scenarioBuilders[name];
  if (!builder) {
    throw new Error(`Unknown scenario: ${name}`);
  }

  state = {
    room: builder(),
    selected: [],
    adjacent: null,
    feedback: {
      message: `${scenarioLabel(name)} scenario loaded`,
      isError: false,
    },
  };
}

/**
 * Convert internal scenario keys into readable labels for user messages.
 */
function scenarioLabel(name: ScenarioName): string {
  const labels: Record<ScenarioName, string> = {
    empty: "Empty room",
    partial: "Partially occupied",
    "nearly-full": "Nearly full isolated",
    full: "Full room",
  };
  return labels[name];
}

/**
 * Update currently selected seats.
 */
export function setSelected(selected: Position[]): void {
  state = { ...state, selected };
}

/**
 * Update the highlighted adjacent pair.
 */
export function setAdjacent(adjacent: [Position, Position] | null): void {
  state = { ...state, adjacent };
}

/**
 * Show a feedback message.
 */
export function setFeedback(message: string, isError = false): void {
  state = { ...state, feedback: { message, isError } };
}

/**
 * Clear the feedback message.
 */
export function clearFeedback(): void {
  state = { ...state, feedback: null };
}
