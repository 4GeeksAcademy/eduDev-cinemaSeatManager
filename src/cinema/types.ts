/**
 * Seat value: 0 = available (libre), 1 = occupied (ocupado).
 * The bootcamp challenge requires seat state to be represented only as numbers.
 */
export type SeatValue = 0 | 1;

/**
 * Named constants for seat values.
 * Using these keeps the core readable and avoids magic numbers.
 */
export const SEAT_AVAILABLE: SeatValue = 0;
export const SEAT_OCCUPIED: SeatValue = 1;

/**
 * Room is a 2D array of numbers.
 * This is the only seat-state representation used by the cinema core.
 */
export type Room = number[][];

/**
 * A seat position as a tuple [row, col] using zero-based indexes internally.
 * UI and console labels convert these to human-readable A-H and 1-10 values.
 */
export type Position = [row: number, col: number];

/**
 * Result returned by reserveSeat.
 * Seat data itself remains a number[][], so this only carries operation metadata.
 */
export type ReservationResult = {
  success: boolean;
  message: string;
};
