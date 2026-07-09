import type { Room } from "./types";
import { SEAT_OCCUPIED } from "./types";

/**
 * Console markers for seat states.
 * These are display-only symbols; they must not drive business logic.
 */
const MARKER_OCCUPIED = "X";
const MARKER_AVAILABLE = "L";

/**
 * Format a room as a console-ready string.
 * - Column header shows numbers 1..N.
 * - Each row is prefixed with a letter A, B, C, ...
 * - X = occupied, L = available.
 */
export function formatRoom(room: Room): string {
  if (room.length === 0) return "";

  const colCount = room[0].length;
  const header =
    "    " +
    Array.from({ length: colCount }, (_, i) => String(i + 1).padStart(2)).join(
      " "
    );
  const lines: string[] = [header];

  for (let r = 0; r < room.length; r++) {
    const rowLabel = String.fromCharCode(65 + r);
    const seats = room[r]
      .map((seat) => (seat === SEAT_OCCUPIED ? ` ${MARKER_OCCUPIED}` : ` ${MARKER_AVAILABLE}`))
      .join(" ");
    lines.push(`${rowLabel} |${seats}`);
  }

  return lines.join("\n");
}

/**
 * Convert a zero-based [row, col] position into a human-readable label such as "C5".
 */
export function seatLabel([row, col]: [number, number]): string {
  return `${String.fromCharCode(65 + row)}${col + 1}`;
}
