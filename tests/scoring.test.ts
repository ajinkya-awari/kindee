import { expect, test } from "vitest";
import { score } from "../lib/scoring";

test.each([[2600,36,60],[2000,24,100],[2001,24.01,90],[5000,60,0],[2000,26.4,95]])(
  "scores %i mg sodium and %f g sugar as %i",
  (sodiumMg, sugarG, expected) => expect(score({sodiumMg, sugarG})).toBe(expected),
);
