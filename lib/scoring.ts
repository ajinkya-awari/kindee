import type { Nutrients } from "./types";

function points(value: number, reference: number, step: number) {
  let remaining = 10;
  while (remaining > 0 && value > reference + (10 - remaining) * step) {
    remaining--;
  }
  return remaining;
}

export function score({ sodiumMg, sugarG }: Nutrients) {
  return 5 * (points(sodiumMg, 2000, 200) + points(sugarG, 24, 2.4));
}
