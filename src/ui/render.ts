import type { Room, Position } from "../cinema/types";
import { SEAT_OCCUPIED } from "../cinema/types";
import { countSeats } from "../cinema/seats";
import { seatLabel } from "../cinema/display";
import type { UIState } from "./state";

/**
 * Pure helper: format occupancy percentage with two decimal places.
 */
export function formatOccupancyPercentage(
  occupied: number,
  total: number
): string {
  if (total === 0) return "0.00%";
  return `${((occupied / total) * 100).toFixed(2)}%`;
}

/**
 * Check whether a given row/col matches a stored seat position.
 */
function samePosition(
  positions: Position | Position[] | null,
  row: number,
  col: number
): boolean {
  if (!positions) return false;

  // Single-position call pattern: [row, col]
  if (positions.length === 2 && typeof positions[0] === "number") {
    return positions[0] === row && positions[1] === col;
  }

  // Multi-position selection list: [ [row, col], ... ]
  return (positions as Position[]).some(
    ([selectedRow, selectedCol]) => selectedRow === row && selectedCol === col
  );
}

/**
 * Pure helper: decide the CSS class list for a seat button.
 */
export function getSeatClasses(
  value: number,
  row: number,
  col: number,
  selected: Position[],
  adjacent: [Position, Position] | null
): string {
  const base =
    "seat-btn aspect-square w-full rounded-lg border-2 text-sm font-medium transition-colors";
  const isSelected = samePosition(selected, row, col);
  const isAdjacent = adjacent ? samePosition(adjacent, row, col) : false;

  if (value === SEAT_OCCUPIED) {
    return `${base} seat-occupied`;
  }
  if (isSelected) {
    return `${base} seat-selected`;
  }
  if (isAdjacent) {
    return `${base} seat-adjacent`;
  }
  return `${base} seat-available`;
}

/**
 * Render the 8x10 seat grid into the given container.
 * Row labels A-H and column labels 1-10 are included for readability.
 */
export function renderGrid(
  container: HTMLElement,
  room: Room,
  selected: Position[],
  adjacent: [Position, Position] | null
): void {
  container.innerHTML = "";

  const screenIndicator = document.createElement("div");
  screenIndicator.className =
    "mb-3 rounded-lg border border-cinema-amber/50 bg-cinema-amber/15 px-3 py-2 text-center font-cinema-head text-xs font-semibold tracking-[0.4em] text-cinema-amber";
  screenIndicator.textContent = "SCREEN";
  screenIndicator.setAttribute("aria-label", "Room facing the screen");
  container.appendChild(screenIndicator);

  const wrapper = document.createElement("div");
  wrapper.className = "overflow-x-auto";

  const grid = document.createElement("div");
  grid.className = "grid min-w-[320px] grid-cols-11 gap-1.5";
  grid.setAttribute("role", "grid");
  grid.setAttribute("aria-label", "Cinema seat grid");

  // Top-left spacer + column headers.
  grid.appendChild(createHeaderCell(""));
  const colCount = room[0]?.length ?? 0;
  for (let c = 0; c < colCount; c++) {
    grid.appendChild(createHeaderCell(String(c + 1)));
  }

  // Rows with row label + seat buttons.
  for (let r = 0; r < room.length; r++) {
    grid.appendChild(createHeaderCell(String.fromCharCode(65 + r)));
    for (let c = 0; c < room[r].length; c++) {
      grid.appendChild(createSeatButton(r, c, room[r][c], selected, adjacent));
    }
  }

  wrapper.appendChild(grid);
  container.appendChild(wrapper);
}

/**
 * Build a small grid header cell for row and column labels.
 */
function createHeaderCell(text: string): HTMLElement {
  const cell = document.createElement("div");
  cell.className =
    "flex items-center justify-center text-xs font-semibold uppercase tracking-wider text-slate-400";
  cell.textContent = text;
  return cell;
}

/**
 * Build the button element for one seat, including labels and accessibility
 * attributes for the current occupancy/selection state.
 */
function createSeatButton(
  row: number,
  col: number,
  value: number,
  selected: Position[],
  adjacent: [Position, Position] | null
): HTMLButtonElement {
  const button = document.createElement("button");
  const label = seatLabel([row, col]);
  const occupied = value === SEAT_OCCUPIED;
  const isSelected = samePosition(selected, row, col);

  button.type = "button";
  button.className = getSeatClasses(value, row, col, selected, adjacent);
  button.setAttribute("data-row", String(row));
  button.setAttribute("data-col", String(col));
  button.setAttribute(
    "aria-label",
    `Seat ${label} ${occupied ? "occupied" : "available"}`
  );
  button.setAttribute("aria-pressed", String(isSelected));
  button.textContent = label;
  if (occupied) {
    button.setAttribute("aria-disabled", "true");
  } else {
    button.removeAttribute("aria-disabled");
  }

  return button;
}

/**
 * Render the status counters panel.
 */
export function renderCounters(
  container: HTMLElement,
  occupied: number,
  available: number,
  total: number
): void {
  container.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "cinema-panel rounded-2xl p-5";

  const title = document.createElement("h2");
  title.className = "font-cinema-head text-lg font-semibold text-white";
  title.textContent = "Room status";
  panel.appendChild(title);

  const metrics = document.createElement("dl");
  metrics.className = "mt-4 grid grid-cols-2 gap-4";

  metrics.appendChild(metricItem("Occupied", String(occupied), "text-cinema-red"));
  metrics.appendChild(metricItem("Available", String(available), "text-cinema-teal"));
  metrics.appendChild(metricItem("Total seats", String(total), "text-slate-300"));
  metrics.appendChild(
    metricItem("Occupancy", formatOccupancyPercentage(occupied, total), "text-cinema-amber")
  );

  panel.appendChild(metrics);
  container.appendChild(panel);
}

/**
 * Build a label/value row for the status summary panel.
 */
function metricItem(label: string, value: string, valueColor: string): HTMLElement {
  const wrapper = document.createElement("div");
  wrapper.className = "flex flex-col";

  const dt = document.createElement("dt");
  dt.className = "text-xs font-medium uppercase tracking-wider text-slate-400";
  dt.textContent = label;

  const dd = document.createElement("dd");
  dd.className = `font-cinema-head text-2xl font-bold ${valueColor}`;
  dd.textContent = value;

  wrapper.appendChild(dt);
  wrapper.appendChild(dd);
  return wrapper;
}

/**
 * Render the feedback area with success or error styling.
 */
export function renderFeedback(
  container: HTMLElement,
  message: string | null,
  isError: boolean
): void {
  container.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = `rounded-xl border px-4 py-3 text-sm font-medium ${
    message
      ? isError
        ? "border-cinema-red/30 bg-cinema-red/10 text-cinema-red"
        : "border-cinema-teal/30 bg-cinema-teal/10 text-cinema-teal"
      : "border-transparent"
  }`;
  panel.setAttribute("role", "status");
  panel.setAttribute("aria-live", "polite");
  panel.textContent = message ?? "";

  container.appendChild(panel);
}

/**
 * Render the action and scenario controls. Action buttons are wired in
 * `events.ts` and scenario actions are delegated.
 */
export function renderControls(
  container: HTMLElement,
  selectedCount: number
): void {
  container.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "cinema-panel mt-6 rounded-2xl p-5";

  const actionsTitle = document.createElement("h2");
  actionsTitle.className = "font-cinema-head text-lg font-semibold text-white";
  actionsTitle.textContent = "Actions";
  panel.appendChild(actionsTitle);

  const actionGroup = document.createElement("div");
  actionGroup.className = "mt-4 flex flex-wrap gap-3";

  actionGroup.appendChild(
    actionButton(
      selectedCount > 0
        ? `Reserve selected seats (${selectedCount})`
        : "Reserve selected seats",
      "reserve-selected"
    )
  );
  actionGroup.appendChild(
    actionButton("Find adjacent seats", "find-adjacent")
  );
  actionGroup.appendChild(
    actionButton("Reset room", "reset-room")
  );
  panel.appendChild(actionGroup);

  const scenariosTitle = document.createElement("h2");
  scenariosTitle.className =
    "mt-8 font-cinema-head text-lg font-semibold text-white";
  scenariosTitle.textContent = "Demo scenarios";
  panel.appendChild(scenariosTitle);

  const scenarioGroup = document.createElement("div");
  scenarioGroup.className = "mt-4 grid grid-cols-2 gap-3";

  scenarioGroup.appendChild(scenarioButton("empty", "Empty room"));
  scenarioGroup.appendChild(scenarioButton("partial", "Partially occupied"));
  scenarioGroup.appendChild(scenarioButton("nearly-full", "Nearly full"));
  scenarioGroup.appendChild(scenarioButton("full", "Full room"));
  panel.appendChild(scenarioGroup);

  container.appendChild(panel);
}

/**
 * Create a dashboard action button reused by the control panel.
 */
function actionButton(text: string, id: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.id = id;
  button.className =
    "rounded-lg border border-cinema-amber bg-cinema-amber px-4 py-2 text-sm font-semibold text-cinema-bg transition-colors hover:bg-cinema-amber-hover";
  button.textContent = text;
  button.setAttribute("aria-pressed", "false");
  return button;
}

/**
 * Create a scenario button tied to the delegated `data-scenario` handler.
 */
function scenarioButton(name: string, text: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className =
    "rounded-lg bg-cinema-amber px-4 py-2 text-sm font-semibold text-cinema-bg transition-colors hover:bg-cinema-amber-hover";
  button.setAttribute("data-scenario", name);
  button.textContent = text;
  return button;
}

/**
 * Render the legend explaining seat states.
 */
export function renderLegend(container: HTMLElement): void {
  container.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.className = "mt-6 flex flex-wrap items-center gap-4 text-sm text-slate-300";

  wrapper.appendChild(legendItem("seat-available", "Available"));
  wrapper.appendChild(legendItem("seat-occupied", "Occupied"));
  wrapper.appendChild(legendItem("seat-selected", "Selected"));
  wrapper.appendChild(legendItem("seat-adjacent", "Adjacent pair"));

  container.appendChild(wrapper);
}

/**
 * Create one legend row that explains a seat style class.
 */
function legendItem(sampleClass: string, text: string): HTMLElement {
  const item = document.createElement("div");
  item.className = "flex items-center gap-2";

  const sample = document.createElement("span");
  sample.className = `inline-block h-4 w-4 rounded border-2 ${sampleClass}`;
  sample.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.textContent = text;

  item.appendChild(sample);
  item.appendChild(label);
  return item;
}

/**
 * Render the full dashboard shell into the root element. Expects the root to
 * contain the containers defined in `index.html`.
 *
 * Returns `true` when all containers were found and rendered, `false` when
 * the shell is incomplete so callers can surface a fallback message.
 */
export function renderDashboard(root: HTMLElement, state: UIState): boolean {
  const grid = root.querySelector<HTMLElement>("#seat-grid");
  const status = root.querySelector<HTMLElement>("#status-panel");
  const controls = root.querySelector<HTMLElement>("#controls-panel");
  const feedback = root.querySelector<HTMLElement>("#feedback-area");
  const legend = root.querySelector<HTMLElement>("#seat-legend");

  if (!grid || !status || !controls || !feedback || !legend) {
    return false;
  }

  const counts = countSeats(state.room);

  renderGrid(grid, state.room, state.selected, state.adjacent);
  renderCounters(status, counts.occupied, counts.available, counts.total);
  renderControls(controls, state.selected.length);
  renderFeedback(
    feedback,
    state.feedback?.message ?? null,
    state.feedback?.isError ?? false
  );
  renderLegend(legend);

  return true;
}
