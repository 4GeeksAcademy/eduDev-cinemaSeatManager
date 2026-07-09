import type { Room } from "./types";
import { createRoom } from "./seats";
import { reserveSeat } from "./reserve";

/**
 * Empty room scenario: all 80 seats are available.
 */
export function emptyScenario(): Room {
  return createRoom(8, 10);
}

/**
 * Partially occupied scenario: ~15 seats are reserved.
 */
export function partialScenario(): Room {
  const room = createRoom(8, 10);
  const positions: [number, number][] = [
    [0, 0],
    [0, 2],
    [0, 4],
    [0, 6],
    [0, 8],
    [1, 1],
    [1, 3],
    [1, 5],
    [1, 7],
    [1, 9],
    [2, 0],
    [2, 3],
    [2, 6],
    [2, 9],
    [3, 4],
  ];
  for (const [r, c] of positions) {
    reserveSeat(room, r, c);
  }
  return room;
}

/**
 * Nearly full isolated scenario: most seats are occupied and every remaining
 * available seat is isolated horizontally, so findAdjacentSeats returns null.
 */
export function nearlyFullScenario(): Room {
  const room = createRoom(8, 10);
  // Fill every seat except one isolated gap per row.
  const isolatedGaps: [number, number][] = [
    [0, 0],
    [1, 5],
    [2, 9],
    [3, 3],
    [4, 7],
    [5, 1],
    [6, 4],
    [7, 8],
  ];
  for (let r = 0; r < room.length; r++) {
    for (let c = 0; c < room[r].length; c++) {
      const isGap = isolatedGaps.some(([gr, gc]) => gr === r && gc === c);
      if (!isGap) {
        reserveSeat(room, r, c);
      }
    }
  }
  return room;
}

/**
 * Full room scenario: every seat is occupied.
 */
export function fullScenario(): Room {
  const room = createRoom(8, 10);
  for (let r = 0; r < room.length; r++) {
    for (let c = 0; c < room[r].length; c++) {
      reserveSeat(room, r, c);
    }
  }
  return room;
}
