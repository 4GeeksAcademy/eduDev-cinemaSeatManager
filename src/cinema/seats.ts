import type { Room } from "./types";
import { SEAT_AVAILABLE } from "./types";

/**
 * Create a new room with the given dimensions.
 * All seats start as available. Defaults to the required 8x10 layout.
 */
export function createRoom(rows = 8, cols = 10): Room {
  return Array.from({ length: rows }, () => Array(cols).fill(SEAT_AVAILABLE));
}

/**
 * Create an independent deep copy of a room.
 * Useful for tests and for producing immutable scenario snapshots.
 */
export function cloneRoom(room: Room): Room {
  return room.map((row) => [...row]);
}

/**
 * Check whether [row, col] is a valid integer position inside the room boundaries.
 * Non-integer or malformed coordinates (e.g. 0.5, NaN, Infinity) are rejected.
 */
export function isValidPosition(room: Room, row: number, col: number): boolean {
  if (room.length === 0) return false;
  if (!Number.isInteger(row) || !Number.isInteger(col)) return false;
  return row >= 0 && row < room.length && col >= 0 && col < room[row].length;
}

/**
 * Count occupied and available seats in the room.
 * Returns occupied count, available count, and total capacity.
 */
export function countSeats(room: Room): {
  occupied: number;
  available: number;
  total: number;
} {
  let occupied = 0;
  for (const row of room) {
    for (const seat of row) {
      if (seat === 1) occupied++;
    }
  }
  const total = room.length * (room[0]?.length ?? 0);
  return { occupied, available: total - occupied, total };
}
