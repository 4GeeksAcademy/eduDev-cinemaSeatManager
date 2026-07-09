import { describe, it, expect, vi } from "vitest";
import { createRoom, cloneRoom, isValidPosition, countSeats } from "../seats";
import { reserveSeat } from "../reserve";
import { findAdjacentSeats } from "../search";
import { formatRoom, seatLabel } from "../display";
import { runConsoleScenarios } from "../console";
import {
  emptyScenario,
  partialScenario,
  nearlyFullScenario,
  fullScenario,
} from "../scenarios";

describe("createRoom", () => {
  it("creates the default 8x10 room full of available seats", () => {
    const room = createRoom();
    expect(room).toHaveLength(8);
    room.forEach((row) => {
      expect(row).toHaveLength(10);
      expect(row.every((seat) => seat === 0)).toBe(true);
    });
  });

  it("supports custom dimensions", () => {
    const room = createRoom(3, 5);
    expect(room).toHaveLength(3);
    room.forEach((row) => expect(row).toHaveLength(5));
  });
});

describe("cloneRoom", () => {
  it("returns an independent copy", () => {
    const original = createRoom();
    const copy = cloneRoom(original);
    copy[0][0] = 1;
    expect(original[0][0]).toBe(0);
  });
});

describe("isValidPosition", () => {
  it("accepts positions inside the room", () => {
    const room = createRoom();
    expect(isValidPosition(room, 0, 0)).toBe(true);
    expect(isValidPosition(room, 7, 9)).toBe(true);
  });

  it("rejects positions outside the room", () => {
    const room = createRoom();
    expect(isValidPosition(room, -1, 0)).toBe(false);
    expect(isValidPosition(room, 8, 0)).toBe(false);
    expect(isValidPosition(room, 0, -1)).toBe(false);
    expect(isValidPosition(room, 0, 10)).toBe(false);
  });

  it("rejects non-integer and malformed coordinates", () => {
    const room = createRoom();
    expect(isValidPosition(room, 0.5, 0)).toBe(false);
    expect(isValidPosition(room, 0, 2.7)).toBe(false);
    expect(isValidPosition(room, NaN, 0)).toBe(false);
    expect(isValidPosition(room, 0, Infinity)).toBe(false);
  });
});

describe("reserveSeat", () => {
  it("reserves an available seat and mutates the room", () => {
    const room = createRoom();
    const result = reserveSeat(room, 2, 4);
    expect(result.success).toBe(true);
    expect(result.message).toBe("Seat reserved");
    expect(room[2][4]).toBe(1);
  });

  it("fails when the seat is already occupied and leaves the room unchanged", () => {
    const room = createRoom();
    room[2][4] = 1;
    const result = reserveSeat(room, 2, 4);
    expect(result.success).toBe(false);
    expect(result.message).toBe("Seat already occupied");
    expect(room[2][4]).toBe(1);
  });

  it("fails when the position is out of bounds and leaves the room unchanged", () => {
    const room = createRoom();
    const before = cloneRoom(room);
    const result = reserveSeat(room, 8, 0);
    expect(result.success).toBe(false);
    expect(result.message).toBe("Invalid seat position");
    expect(room).toEqual(before);
  });

  it("fails for non-integer coordinates and leaves the room unchanged", () => {
    const room = createRoom();
    const before = cloneRoom(room);
    const result = reserveSeat(room, 0.5, 0);
    expect(result.success).toBe(false);
    expect(result.message).toBe("Invalid seat position");
    expect(room).toEqual(before);
  });
});

describe("countSeats", () => {
  it("counts an empty room", () => {
    const room = createRoom();
    expect(countSeats(room)).toEqual({ occupied: 0, available: 80, total: 80 });
  });

  it("counts a partially occupied room", () => {
    const room = partialScenario();
    expect(countSeats(room)).toEqual({
      occupied: 15,
      available: 65,
      total: 80,
    });
  });

  it("counts a full room", () => {
    const room = fullScenario();
    expect(countSeats(room)).toEqual({
      occupied: 80,
      available: 0,
      total: 80,
    });
  });
});

describe("findAdjacentSeats", () => {
  it("finds the first horizontal pair in an empty room", () => {
    const room = createRoom();
    expect(findAdjacentSeats(room)).toEqual([
      [0, 0],
      [0, 1],
    ]);
  });

  it("finds the first available pair in a partial room", () => {
    const room = partialScenario();
    expect(findAdjacentSeats(room)).toEqual([
      [2, 1],
      [2, 2],
    ]);
  });

  it("returns null in the nearly full isolated scenario", () => {
    const room = nearlyFullScenario();
    expect(findAdjacentSeats(room)).toBeNull();
  });

  it("returns null in a full room", () => {
    const room = fullScenario();
    expect(findAdjacentSeats(room)).toBeNull();
  });
});

describe("formatRoom", () => {
  it("formats an empty room with headers and L markers", () => {
    const room = createRoom();
    const output = formatRoom(room);
    expect(output).toContain("1  2  3  4  5  6  7  8  9 10");
    expect(output).toContain("A |");
    expect(output).toContain("H |");
    expect(output).toMatch(/L/);
    expect(output).not.toMatch(/X/);
  });

  it("marks occupied seats with X and available seats with L", () => {
    const room = createRoom();
    room[0][0] = 1;
    room[0][1] = 0;
    const output = formatRoom(room);
    const rowA = output.split("\n").find((line) => line.startsWith("A |"))!;
    expect(rowA).toMatch(/X/);
    expect(rowA).toMatch(/L/);
  });
});

describe("seatLabel", () => {
  it("converts zero-based indexes to A1, C5, H10", () => {
    expect(seatLabel([0, 0])).toBe("A1");
    expect(seatLabel([2, 4])).toBe("C5");
    expect(seatLabel([7, 9])).toBe("H10");
  });
});

describe("scenarios", () => {
  it("empty scenario has no occupied seats", () => {
    expect(countSeats(emptyScenario()).occupied).toBe(0);
  });

  it("nearly full scenario has no adjacent available pair", () => {
    expect(findAdjacentSeats(nearlyFullScenario())).toBeNull();
  });

  it("full scenario has zero available seats", () => {
    expect(countSeats(fullScenario()).available).toBe(0);
  });
});

describe("runConsoleScenarios", () => {
  it("prints all four scenarios without throwing", () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    expect(() => runConsoleScenarios()).not.toThrow();

    const output = logSpy.mock.calls.map(([msg]) => String(msg)).join("\n");
    expect(output).toContain("=== Empty room ===");
    expect(output).toContain("=== Partially occupied room ===");
    expect(output).toContain("=== Nearly full isolated room ===");
    expect(output).toContain("=== Full room ===");

    expect(output).toContain("Reserving seat C5...");
    expect(output).toContain("Seat reserved");

    expect(output).toContain("Occupied: 1 | Available: 79 | Total: 80");
    expect(output).toContain("Occupied: 15 | Available: 65 | Total: 80");
    expect(output).toContain("Occupied: 72 | Available: 8 | Total: 80");
    expect(output).toContain("Occupied: 80 | Available: 0 | Total: 80");

    expect(output).toContain("Adjacent seats found: A1 and A2");
    expect(output).toContain("No adjacent seats available");

    logSpy.mockRestore();
  });
});
