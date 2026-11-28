import type { Nutrients } from "./types";

function points(value: number, reference: number, step: number) {
  let remaining = 10;
  while (remaining > 0 && value > reference + (10 - remaining) * step) {
    remaining--;
  }
  return remaining;
}

export function scoreBreakdown({ sodiumMg, sugarG }: Nutrients) {
  const sodiumPoints = points(sodiumMg, 2000, 200);
  const sugarPoints = points(sugarG, 24, 2.4);
  return { sodiumPoints, sugarPoints, score: 5 * (sodiumPoints + sugarPoints) };
}

export function score(nutrients: Nutrients) {
  return scoreBreakdown(nutrients).score;
}
