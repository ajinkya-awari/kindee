# KinDee pitch pack

Presenter notes for the KinDee dashboard and food diary on 28 Nov 2026. [Live app](https://kindee-gamma.vercel.app) · [Release PR](https://github.com/ajinkya-awari/kindee/pull/26)

## 1. Update the deck before presenting

| Slide | Edit |
|---|---|
| 1 and 6 | Replace the team and contact placeholders with the team’s approved details. |
| 4 · Price | Use the cap of **10% above the logged item**, compared at equivalent servings. |
| 4 · Input | Show typing in Thai or English, catalogue selection and optional dictation in supported browsers. The scanner is hidden. |
| 5 · Phone | Replace the illustrative screens with Home, its confirmed lunch and the inline tea preview. Use the 75 → 100 example below. |
| Evidence and close | Show the dated Karun price pair, the MCP tools and what the proposed canteen pilot would test. Only quote an observed cumulative sign-up count. |

## 2. Three-minute script

**0:00–0:30 · Meet Nok**

> Nok buys pad kra pao and Thai tea near her office. She likes this lunch. What would changing just the sweetness do to her sugar, her score and her bill?

**0:30–1:40 · Demonstrate one lunch on a 375 px phone**

1. Start in a fresh private browsing session. Home opens on Prateek’s elephant dashboard. Tap **Log a meal** (**บันทึกมื้ออาหาร**) to open **Food**, then use **Meals**. The single header switch reads **ภาษาไทย** on English Home and **English** on Thai Home. Either language accepts the same food descriptions.
2. In **Chat with KinDee**, type `pad kra pao and thai tea` or `ผัดกะเพราไก่กับชาไทย`. Tap **Send** → **Review entry** → **Confirm meal**, leaving one serving of each. In Thai the buttons read **ส่ง** → **ตรวจสอบรายการ** → **ยืนยันมื้ออาหาร**.
3. Open **Home** and point to the bouquet, numeric score and **Nutrition focus**. “For the food Nok logged today, the estimate is 1,180 mg sodium and 35 g sugar. That puts her at **75/100**.”
4. Return to **Food**. Under **Today’s entries**, open **Swap ideas** (Thai: **รายการวันนี้** → **ไอเดียเปลี่ยนเมนู**). “The less-sweet tea keeps the glass at **฿40 (+0%)** and adds **25 points**.” Tap **Swap it** (**ลองเปลี่ยน**). “The preview shows **100/100** and **18 g less sugar**. Nok’s original lunch stays in her diary at 75/100.”
5. Point to the **First swap · Preview opened** badge. It records that she opened a preview for a confirmed meal. The separate less-sauce pad kra pao card shows **฿63 (+5%)** and **−450 mg sodium**. Its projected score stays at 75/100 because this lunch was already below the sodium reference.

**1:40–2:15 · Explain what powers the demo**

> Chat matches Thai and English expressions against the local food catalogue. Nok can edit the servings before she saves. The same deterministic rules calculate the score and compare prices for both the diary and MCP-compatible assistants. Prateek designed the dashboard and sankygit designed its food diary. Codex integrated both with the same scoring and swap tools. Claude Code handled early integration before handing orchestration to Codex.

**2:15–3:00 · Evidence and invitation**

> The ฿40 tea is our illustrative example. A dated Thai menu listing gives us a real comparison too. On 7 September 2026, both 16 oz Karun frappés were listed at ฿110, at 100% and 40% sweetness. The prices are documented. The sugar difference is an estimate. Next we want to check quoted prices and availability with one workplace canteen and observe which swaps people choose.

Show the compact **Join the KinDee pilot** link on Home. It opens the separate `/pilot` consent form. If quoting the public count, read it live and say how many sign-ups it shows in total. A zero count can be reported as zero. [Public count](https://kindee-gamma.vercel.app/api/pilot) · [Karun price evidence](EVIDENCE.md)


**Live additions after the first freeze (use if time allows):**
- **Proactive swaps:** log *"pad kra pao and thai tea"*. Without asking, KinDee suggests less-sweet tea (+25, same price) and less-sauce kra pao (−450 mg sodium, +5%). Line: "You just log; KinDee suggests the healthiest familiar swap, ranked by health gain per baht, never more than 10% dearer — you confirm."
- **Groceries (Kartika's 160 products):** Groceries tab → *"vitamilk original and lays tom yum kung"* → Vitamilk Less Sugar (−10 g sugar, same price).
- **AI agent:** in the chat, ask *"I had kra pao and two Thai teas, what should I change?"* → a "KinDee AI" answer plus swap cards. Every number still comes from tested code; logging a plain meal saves exactly what was typed.
- **Two people:** open https://kindee-gamma.vercel.app/?demo=new (private window, empty diary) and https://kindee-gamma.vercel.app/?demo=healthy (Mali, 30 days, 21-day streak, history 95/84/86). Keep them in separate windows.
- **MSG notice:** search "MAMA" in Browse catalogue → "MSG listed" badge, informational only (Sankalpa's rule, no score change).

## 3. Likely judge questions

| Question | Answer or demonstration |
|---|---|
| Can you try a Thai phrase? | Send `ขอชาไทยหวานน้อยหนึ่งแก้ว`. Review shows one less-sweet Thai tea. Leave the draft unconfirmed if demonstrating the lunch next. |
| Can I speak the order? | Web Speech dictation is optional in supported browsers. It uses the selected language and puts editable text in the composer for the user to send. |
| What earns a streak? | Consecutive Bangkok dates with confirmed meals. Groceries and sample history are excluded. The First swap badge records an explicitly opened preview. It provides no evidence of an order or a purchase. |
| Can I buy the less-sauce rice at that price? | ฿63 is a modelled price. The dated Karun listing documents one same-price drink swap. Check current availability and price with the vendor. |
| Who is the first pilot for? | Office workers who buy lunch at one canteen. We plan to measure time to log, swaps chosen per week and whether the quoted price was available. Outcomes await testing. |
| How reliable is the score? | It is a provisional wellness score for the foods logged, using estimated sodium and sugar. The catalogue carries per-item sources. It makes no diagnosis. |
| Where are my entries stored? | The diary stays in this browser. The separate form stores contacts with consent and exposes only a cumulative count. |
| How did the team use coding agents? | The team supplied the brief and data. Prateek designed the dashboard, sankygit designed the food diary, and Codex integrated and tested both. The prompt log and PRs record implementation and review. [Prompt log](../../PROMPTS.md) |

## 4. MCP slide

**Use KinDee from an MCP-compatible assistant.** Connect Codex with the command below, then ask it to score the demo lunch and suggest a swap. The four read-only tools are `interpret_meal`, `score_meal`, `suggest_swaps` and `list_foods`. They leave the diary under the user’s control.

```bash
codex mcp add kindee --url https://kindee-gamma.vercel.app/api/mcp
```

## 5. Evidence slide

- The same vendor, drink and serving size appear in a third-party listing dated **7 Sep 2026**. The 16 oz Karun Thai Tea frappé was **฿110** at both 100% and 40% sweetness. [Dated price listing](https://salehere.co.th/karun-thai-tea/promotions/update-price-karun-thai-tea)
- The catalogue estimates 40 g → 16 g sugar for the Karun pair by applying the sweetness ratio to a reference drink. The resulting **24 g reduction** has no product-specific measurement. The illustrative ฿40 street-stall tea uses a different estimate, 30 g → 12 g. [Evidence and assumptions](EVIDENCE.md)

## 6. Numbers for the presenter

| Fact | Value and basis |
|---|---|
| Price cap | At most 10% above the original item. Both must use equivalent servings. [Swap rules](../../lib/swaps.ts) |
| Demo lunch | One pad kra pao and one tea, 75/100. Previewing the tea projects 100/100. Previewing the rice alone projects 75/100. |
| Coverage | 31 foods, with eligible swaps in five families: pad kra pao, Thai tea, MAMA noodles, Oishi green tea and Karun frappés. [App catalogue](../../data/foods.json) |
| Pilot count | Read the cumulative total just before quoting it with `curl -fsS https://kindee-gamma.vercel.app/api/pilot`. It counts sign-ups, not swap orders. |

## 7. Demo setup

Use a new private browsing session to start with an empty diary for today. Show the dashboard first and use **Log a meal** to reach the chat. The water log is optional during the three-minute lunch demonstration. Keep a screen recording of the same path as a backup. Open the pilot page to show the invitation and leave the form unsubmitted during the demo.
