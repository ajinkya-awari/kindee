import { expect, test } from "vitest";
import { interpret } from "../lib/interpret";

test.each(["pad kra pao and thai tea", "ผัดกะเพราไก่กับชาไทย"])(
  "matches both known dishes in %s",
  (text) => expect(interpret(text)).toMatchObject({
    items: [{ foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 1 }],
    unknown: [],
  }),
);

test("lists unsupported dishes and preserves recognized ones", () => {
  expect(interpret("thai tea and moon soup")).toMatchObject({
    items: [{ foodId: "TH005", servings: 1 }],
    unknown: ["moon soup"],
  });
});

test("accepts a serving count and flags an invalid count", () => {
  expect(interpret("2 thai tea").items).toEqual([{ foodId: "TH005", servings: 2 }]);
  expect(interpret("thai tea 0").unknown).toEqual(["thai tea 0"]);
});

test("matches a Thai meal sentence with serving counts", () => {
  expect(interpret("กินผัดกะเพราไก่ 1 จานกับชาไทย 2 แก้ว").items).toEqual([
    { foodId: "TH001", servings: 1 }, { foodId: "TH005", servings: 2 },
  ]);
});

test("recognizes a catalogue name with internal punctuation", () => {
  expect(interpret("Pad Kra Pao Gai, less sauce and thai tea").items).toEqual([
    { foodId: "TH001-variant", servings: 1 }, { foodId: "TH005", servings: 1 },
  ]);
});
