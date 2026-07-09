import { describe, it, expect } from "vitest";
import {
  getState,
  resetRoom,
  loadScenario,
  setSelected,
  setAdjacent,
  setFeedback,
  clearFeedback,
} from "../state";

describe("getState", () => {
  it("returns an 8x10 room by default", () => {
    const state = getState();
    expect(state.room).toHaveLength(8);
    state.room.forEach((row) => {
      expect(row).toHaveLength(10);
      expect(row.every((seat) => seat === 0)).toBe(true);
    });
  });

  it("returns a clone of the internal room", () => {
    const before = getState();
    before.room[0][0] = 1;
    const after = getState();
    expect(after.room[0][0]).toBe(0);
  });
});

describe("resetRoom", () => {
  it("restores the room to a fresh empty state", () => {
    loadScenario("full");
    resetRoom();
    const state = getState();
    expect(state.room.every((row) => row.every((seat) => seat === 0))).toBe(true);
    expect(state.selected).toEqual([]);
    expect(state.adjacent).toBeNull();
    expect(state.feedback).toBeNull();
  });
});

describe("loadScenario", () => {
  it("loads the full scenario with all seats occupied", () => {
    loadScenario("full");
    const state = getState();
    const occupied = state.room.flat().filter((seat) => seat === 1).length;
    expect(occupied).toBe(80);
    expect(state.feedback?.isError).toBe(false);
  });

  it("loads the partial scenario with some seats occupied", () => {
    loadScenario("partial");
    const state = getState();
    const occupied = state.room.flat().filter((seat) => seat === 1).length;
    expect(occupied).toBeGreaterThan(0);
    expect(occupied).toBeLessThan(80);
  });

  it("loads the nearly full isolated scenario with no adjacent pair", () => {
    loadScenario("nearly-full");
    const state = getState();
    let foundAdjacent = false;
    for (const row of state.room) {
      for (let c = 0; c < row.length - 1; c++) {
        if (row[c] === 0 && row[c + 1] === 0) {
          foundAdjacent = true;
        }
      }
    }
    expect(foundAdjacent).toBe(false);
  });

  it("clears selection and adjacent highlight when loading", () => {
    setSelected([[0, 0]]);
    setAdjacent([
      [0, 0],
      [0, 1],
    ]);
    loadScenario("empty");
    const state = getState();
    expect(state.selected).toEqual([]);
    expect(state.adjacent).toBeNull();
  });
});

describe("setSelected / setAdjacent / setFeedback / clearFeedback", () => {
  it("updates selected seat", () => {
    resetRoom();
    setSelected([[2, 4]]);
    expect(getState().selected).toEqual([[2, 4]]);
  });

  it("updates adjacent pair", () => {
    resetRoom();
    setAdjacent([
      [1, 1],
      [1, 2],
    ]);
    expect(getState().adjacent).toEqual([
      [1, 1],
      [1, 2],
    ]);
  });

  it("updates feedback message", () => {
    resetRoom();
    setFeedback("Seat reserved", false);
    expect(getState().feedback).toEqual({ message: "Seat reserved", isError: false });
  });

  it("clears feedback message", () => {
    resetRoom();
    setFeedback("Error", true);
    clearFeedback();
    expect(getState().feedback).toBeNull();
  });
});
