import type { Room, Position } from "./types";
import { SEAT_AVAILABLE } from "./types";

/**
 * Find the first horizontally adjacent pair of available seats.
 * Scans left-to-right, top-to-bottom, and returns the pair as two Positions.
 * Returns null when no adjacent available pair exists.
 */
export function findAdjacentSeats(room: Room): [Position, Position] | null {
  for (let r = 0; r < room.length; r++) {
    const row = room[r];
    for (let c = 0; c < row.length - 1; c++) {
      if (row[c] === SEAT_AVAILABLE && row[c + 1] === SEAT_AVAILABLE) {
        return [
          [r, c],
          [r, c + 1],
        ];
      }
    }
  }
  return null;
}
