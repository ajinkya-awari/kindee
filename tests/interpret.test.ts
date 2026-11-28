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

test.each([
  ["ขอชาไทยหวานน้อยหนึ่งแก้ว", [{ foodId: "TH005-variant", servings: 1 }]],
  ["เอาผัดกะเพราไก่สองจานครับ", [{ foodId: "TH001", servings: 2 }]],
  ["ชาไทยหวานน้อย 2 แก้ว กับ ข้าวผัด", [
    { foodId: "TH005-variant", servings: 2 }, { foodId: "TH020", servings: 1 },
  ]],
  ["less sweet thai tea", [{ foodId: "TH005-variant", servings: 1 }]],
  ["กินชาไทย๓ถ้วยหน่อยค่ะ", [{ foodId: "TH005", servings: 3 }]],
  ["ขอข้าวผัดสิบห่อจ้า", [{ foodId: "TH020", servings: 10 }]],
] as const)("recognizes the full order %s", (text, items) => {
  expect(interpret(text)).toEqual({ items, ambiguous: [], unknown: [] });
});

test.each(["moon soup", "ชาไทยรสลึกลับ", "ชาไทย-2แก้ว"])(
  "preserves the unsupported order %s verbatim",
  (text) => expect(interpret(text)).toEqual({ items: [], ambiguous: [], unknown: [text] }),
);
