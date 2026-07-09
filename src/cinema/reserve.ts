import type { Room, ReservationResult } from "./types";
import { SEAT_OCCUPIED } from "./types";
import { isValidPosition } from "./seats";

/**
 * Try to reserve a seat at the given row and column.
 * On success the room is mutated in place and the seat becomes occupied.
 * On failure the room is left unchanged and a descriptive message is returned.
 */
export function reserveSeat(
  room: Room,
  row: number,
  col: number
): ReservationResult {
  if (!isValidPosition(room, row, col)) {
    return { success: false, message: "Invalid seat position" };
  }

  if (room[row][col] === SEAT_OCCUPIED) {
    return { success: false, message: "Seat already occupied" };
  }

  room[row][col] = SEAT_OCCUPIED;
  return { success: true, message: "Seat reserved" };
}
