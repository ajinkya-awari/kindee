# KinDee prototype logic

This is the working source of truth for prototype decisions. Decisions agreed here take precedence. For unresolved questions, consult `Codex Hackathon Dump.md` first, then the other project notes and design materials.

## Agreed behaviour

- Show an automatic bilingual MSG notice on items with `msg_flag=true` in either supplied catalogue. An explicit MSG ingredient listing qualifies. Preserve the record’s estimate status and source. A hidden notice means the catalogue has no positive listing. Keep the flag informational for scoring. The manufacturer lists MSG at 32% by weight for retail RosDee Pork seasoning powder. [Retail formula](https://www.ajinomoto.co.th/en/our-product/retail-product/rosdee-1/rosdee-pork-flavor/)

- The text agent can search the catalogue, request deterministic swap comparisons, read today’s aggregate nutrient intake and prepare a meal or grocery draft. Follow-up questions use recent conversation context. All diary writes still require confirmation in the review form.

- The live demo includes Thai and English typed messages, Thai and English speech-to-text input, manual catalogue search and camera barcode scanning. Dictation produces an editable transcript that enters the same LLM text flow as a typed message. The agent replies in text. Each route uses the same catalogue and confirmation rules.

- Users log meals on the fly and confirm what they ate and when. Only confirmed consumption contributes to diary totals and the daily wellness score. Users can compare alternatives before ordering or after eating.
- Users can record groceries before or during shopping and compare familiar product alternatives using the same item-score and price rules. Recording a grocery purchase or considering a swap is independent of logging consumption.
- Search the supplied food database for the user's item and for familiar alternatives. Use each matched record's average price, scaled to an equivalent serving, for both the 10% cap and the value ranking. Label prices as averages. Log the matched item in the appropriate meal or grocery record after confirmation.
- Use existing catalogue items for the demo. If a lookup misses, save the user-confirmed name as an unscored entry. Exclude its unknown nutrition from nutrient totals and item scoring.
- During grocery shopping, a broad entry such as “instant noodles” prompts product identification. Offer swaps once the specific product is identified, using its nutrition and comparable serving price as the baseline.
- For a recognised home-cooked dish, offer swaps immediately using labelled average recipe values per serving. Keep the estimated serving and its source visible. For restaurant and street food, a matched dish and its database average price also suffice to suggest swaps.
- Use opt-in push notifications to remind users to log meals. Tapping a reminder opens meal entry. Skip the reminder if the meal is already logged.
- Prioritise specific, familiar food or product alternatives. Generic advice to add less salt or sauce is secondary.
- Compare equivalent servings. An alternative can cost at most 10% more than the original item. Use deterministic calculations, label estimates and retain their sources.
- Compare the original item and each alternative as individual items, independently of the day's diary. Rank eligible swaps by the difference in item scores divided by the alternative's full price in baht for the equivalent serving. For a ฿60 lunch item, a ฿45 alternative gaining 5 item points ranks ahead of a ฿65 alternative gaining 6 (0.111 versus 0.092 points per baht).
- Use the user's selected profile for both nutrient targets and nutrient weights. Derive a serving benchmark from the original item's energy and the profile's targets, then score all candidates against that same benchmark. Combine the nutrient points using a weighted average, scaled to 100. In the diabetes profile, sugar has a higher weight than sodium. In the hypertension profile, sodium has a higher weight than sugar. Record the source of profile values and label unverified values as demo assumptions.
- A swap can qualify if its weighted item score improves even when an individual nutrient worsens. Explain the relevant trade-off in per-serving units alongside the price difference.
- The team supplies a fixed set of RDI-based nutrient weights for each supported combination of conditions. Look up the exact combination regardless of selection order. For example, selecting diabetes and hypertension uses the team's diabetes-plus-hypertension profile.
- Show one headline wellness score. The agent can explain when intake exceeds a nutrient limit. Tapping the daily score opens a nutrient breakdown showing consumption against each personal target.
- Give full meal-time consistency credit while variance in meal times is at or below a threshold. Only variance above that threshold can reduce the score. For example, someone who eats lunch at noon on workdays and 2 pm on weekends receives full lunch consistency credit. Use the time eaten, including for retrospectively logged meals.
- Defer movement tracking and its contribution to the score.

## Decisions still open

- How to determine meal reminder times.
- How the daily wellness score combines the nutrition component with meal-time consistency.
- How to group meal times, how much history is enough, how to handle missing meals, where to set the variance threshold and how to translate excess variance into a penalty.
- How to handle tied ratios, missing or zero prices, and nutrient improvements that leave the item score unchanged.
