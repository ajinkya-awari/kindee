# Evidence: real prices and the "less sweet" swap

Issue #7 asked: *can a buyer actually order the swap at the same price?* This file records what we could verify from public, dated sources on 28 Nov 2026, and what is still an estimate.

## 1. Same drink, same size, same price — less sugar (verified price)

**Karun Thai Tea (ชาไทยการัน)** prices the sweetness levels of the same drink identically.

| Karun Thai Tea frappé (ชาไทยการันปั่น) | Sweetness | 12 oz | 16 oz |
|---|---|---|---|
| Signature | 100% · หวานปกติ | ฿100 | ฿110 |
| Half/Half | 70% · หวานปกติผสมหวานน้อย | ฿100 | ฿110 |
| Less Sugar | 40% · หวานน้อย | ฿100 | ฿110 |

Bottled Karun Thai Tea, 250 ml: Signature 100% ฿100 · Less Sugar 40% ฿100 · No Sugar 0% ฿100.

- **Source:** Sale Here price listing, "ราคาและข้อมูล Karun Thai Tea อัปเดตล่าสุด วันที่ 07 กันยายน 2569" (prices dated **7 Sep 2026**), viewed 28 Nov 2026 — https://salehere.co.th/karun-thai-tea/promotions/update-price-karun-thai-tea
- **Strength:** same vendor, same product, same size, dated. **Limit:** a third-party price listing, not Karun's own menu — confirm in a branch or delivery app before quoting it as current.

**What this proves for KinDee:** the "less-sweet swap at +0%" is a real ordering option at a real Thai chain, not a modelling convenience.

## 2. How much sugar the swap removes (estimate, labelled)

Karun does not publish grams. We estimate from public ranges:

- Thai PBS Policy Watch: a regular-sweet made-to-order drink (16–22 oz) has **about 40–75 g sugar**; "less sweet" orders average **25–50 g**. Recommended daily limit is no more than 6 teaspoons. — https://policywatch.thaipbs.or.th/article/life-265
- If 100% ≈ 40 g (low end, 16 oz), the 40% level ≈ **16 g** → about **24 g less sugar for the same ฿110**. This is a proportional estimate, not a measurement.
- Our team's design brief uses the same pattern for a street-stall Thai tea: 30 g → 12 g (= 40%) at the same ฿40.

## 3. The policy context (verified)

- On **11 Feb 2026** the Ministry of Public Health changed "normal sweetness" to mean **50%** ("หวานปกติ = หวาน 50%"). — Thai PBS Policy Watch (link above)
- **26 May 2026**, three months in: the Department of Health reports **11 companies covering 30,000+ branches** have joined, and people are ordering **"less sweet" (25%) and "no sugar"** more often. — Prachachat Turakij, https://www.prachachat.net/hilight-prachachat/news-2012549

**Pitch line:** *Thailand has made "less sweet" the default ask. KinDee makes the swap visible at the moment you order — with the price, so you see it costs nothing extra.*

## 4. What is still an estimate

- All other catalogue nutrition values and prices (`foods.csv`, `products.csv`) — marked Estimate / Illustrative sample.
- The less-sauce pad kra pao (฿63, −450 mg sodium) — modelled from the team design brief, no vendor source yet.
- Gram values for any sweetness level — no Thai chain we found publishes them.

## 5. Record handed to Codex (task T2)

Proposed new same-family pair, family `TH-KARUN-FRAPPE-16`, serving `16 oz`:

| id | nameEn | nameTh | priceSatang | sugarG | sodiumMg | source |
|---|---|---|---|---|---|---|
| KR001 | Karun Thai Tea frappé, regular sweet (100%) | ชาไทยการันปั่น หวานปกติ 16oz | 11000 | 40 (estimate) | 80 (estimate, as TH005) | Price: Sale Here listing dated 7 Sep 2026; sugar: Thai PBS range, low end |
| KR001-less | Karun Thai Tea frappé, less sugar (40%) | ชาไทยการันปั่น หวานน้อย 16oz | 11000 | 16 (estimate = 40% of 40 g) | 80 (estimate, as TH005) | Price: same listing; sugar: proportional estimate |
