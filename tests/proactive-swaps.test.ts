import { expect, test } from "vitest";
import { foodById, foods } from "../lib/catalogue";
import { chatReply } from "../lib/diary-chat";
import { eligible, rankSwaps } from "../lib/swaps";

const best = (id: string) => rankSwaps(foodById.get(id)!, 1, foodById.get(id)!, foods)[0];

test("a logged meal draft has a proactive swap ranked by gain per baht within the cap", () => {
  const reply = chatReply("pad kra pao and thai tea", "meal", "en", null);
  expect(reply.kind).toBe("draft");
  const swap = best("TH005");
  expect(swap.food.id).toBe("TH005-variant");
  expect(swap.percent).toBeLessThanOrEqual(10);
});

test("Kartika's groceries get same-category swaps: Vitamilk to Vitamilk Less Sugar, never more salt, sugar or +10% price", () => {
  expect(best(foods.find((f) => f.nameEn === "Vitamilk Original")!.id).food.nameEn).toBe("Vitamilk Less Sugar");
  expect(foods.some((a) => a.category === "Condiments" && foods.some((b) => eligible(a, b)))).toBe(false);
  for (const a of foods) for (const b of foods) if (eligible(a, b)) {
    expect(b.sodiumMg).toBeLessThanOrEqual(a.sodiumMg);
    expect(b.sugarG).toBeLessThanOrEqual(a.sugarG);
    expect(b.priceSatang).toBeLessThanOrEqual(a.priceSatang * 1.1);
    expect(b.serving).toBe(a.serving);
  }
});
