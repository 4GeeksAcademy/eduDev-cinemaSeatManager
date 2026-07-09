import type { Room, Position } from "./types";
import {
  emptyScenario,
  partialScenario,
  nearlyFullScenario,
  fullScenario,
} from "./scenarios";
import { formatRoom, seatLabel } from "./display";
import { countSeats } from "./seats";
import { findAdjacentSeats } from "./search";
import { reserveSeat } from "./reserve";

/**
 * A scenario entry for the console runner.
 * `demoReserve` optionally reserves a seat before printing so the
 * "Empty room" scenario can show a successful reservation.
 * Behavior is driven by structured data, not by display text.
 */
type ScenarioEntry = {
  name: string;
  room: Room;
  demoReserve?: Position;
};

/**
 * Run the four cinema scenarios in the terminal.
 * Each scenario prints the formatted room, seat counts, and adjacent-seat result.
 */
export function runConsoleScenarios(): void {
  const scenarios: ScenarioEntry[] = [
    { name: "Empty room", room: emptyScenario(), demoReserve: [2, 4] },
    { name: "Partially occupied room", room: partialScenario() },
    { name: "Nearly full isolated room", room: nearlyFullScenario() },
    { name: "Full room", room: fullScenario() },
  ];

  for (const { name, room, demoReserve } of scenarios) {
    console.log(`\n=== ${name} ===`);

    if (demoReserve) {
      const [row, col] = demoReserve;
      console.log(`Reserving seat ${seatLabel([row, col])}...`);
      const result = reserveSeat(room, row, col);
      console.log(result.message);
    }

    console.log(formatRoom(room));

    const counts = countSeats(room);
    console.log(
      `Occupied: ${counts.occupied} | Available: ${counts.available} | Total: ${counts.total}`
    );

    const adjacent = findAdjacentSeats(room);
    if (adjacent) {
      console.log(
        `Adjacent seats found: ${seatLabel(adjacent[0])} and ${seatLabel(
          adjacent[1]
        )}`
      );
    } else {
      console.log("No adjacent seats available");
    }
  }
}
