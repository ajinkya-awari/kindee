# KinDee judge review · 28 November 2026

**30/50 (6.0/10).** I would credit the team for a working Thai lunch diary and a reproducible price check. I would withhold high impact marks until someone can show where to order the swap and whether a lunch buyer would choose it. The strongest demo moment is the ฿40 tea comparison. The weakest is displaying 100/100 from a single logged lunch while the two prices and nutrient values are estimates. [Reviewed revision](https://github.com/ajinkya-awari/kindee/tree/2e0523a) · [Swap catalogue](../../data/foods.json)

## What I tried on a phone-sized screen

I ran `npm ci` and `npm run dev` from the reviewed revision, opened a fresh Playwright browser context at **375 × 812**, and used the visible controls. I inspected local storage around confirmation and preview, then reloaded. Vitest separately reported **17 passed in 5 files**. These are reviewer observations. [App](../../app/page.tsx) · [Tests](../../tests)

| Action | Observed result |
| --- | --- |
| Start with an empty browser | Today showed no score. Yesterday, last week and last month showed 60, 65 and 62 with a sample-data note. |
| Enter `pad kra pao and thai tea` | The draft found two dishes, one serving each, at estimated prices of ฿60 and ฿40. Reviewing wrote nothing. Confirmation showed 1,180 mg sodium, 35 g sugar and 75/100. |
| Open Swaps and tap **Swap it** | The less-sweet glass cost an estimated ฿40, a 0% change. The preview showed 18 g less sugar and 100/100, a gain of 25. The saved diary was identical before and after preview. |
| Ask for `moon soup` | The app listed the phrase as unmatched and disabled confirmation. |
| Enter `กินผัดกะเพราไก่ 1 จานกับชาไทย 2 แก้ว` | The draft correctly showed one plate and two glasses. After confirmation and reload, both the English and Thai meals persisted. |
| Ask for `ขอชาไทยหวานน้อยหนึ่งแก้ว` | The whole request went unmatched. The user had asked for one glass of the same less-sweet tea the app had just recommended. |

## Scorecard

Each criterion carries 20%. The live organizer page calls the third criterion **use of AI** and includes Codex across development, debugging and testing. I scored **use of Codex** as requested in the team rubric. The pitch mark covers the materials and demo available for inspection. I did not observe a live team presentation. [Organizer rubric](https://tsin-openai-hackathon.vercel.app/#judging) · [Team pitch and submission guide](07-pitch-and-submission.md)

| Criterion | Mark | Evidence |
| --- | ---: | --- |
| Real-world impact | 5/10 | Nok has a recognizable lunch decision, but the pitch offers a future canteen pilot as its evidence of demand. [Pitch plan](07-pitch-and-submission.md) |
| Innovation and creativity | 5/10 | Price-constrained, same-serving Thai swaps are a distinct idea, but only two original foods in the 27-entry catalogue can trigger one. [Catalogue](../../data/foods.json) · [Eligibility rule](../../lib/swaps.ts) |
| Use of Codex | 8/10 | The prompt log links a real implementation commit to four initially failing suites and a completed browser flow. [Prompt log](../../PROMPTS.md) · [Prototype commit](https://github.com/ajinkya-awari/kindee/commit/c3cb2df6981f6cc04c34e68bc33df177d846ca9e) |
| Technical implementation | 7/10 | Confirmation, persistence and swap simulation worked end to end, but a natural Thai request for a catalogue item failed. [Interpreter](../../lib/interpret.ts) · [Browser observations](#what-i-tried-on-a-phone-sized-screen) |
| Pitch and communication | 5/10 | The script says a model parses meals and starts with a loaded sample day, while the live parser matches aliases and today opens empty. [Script](07-pitch-and-submission.md) · [Parser](../../lib/interpret.ts) · [Sample dates](../../data/sample-diary.ts) |

## Who is judging

The organizer names **five judges across three tracks**. Piyalitt and Ukrit are the two assigned to Health & Wellness. The final column is my inference from published work. I found no evidence attributing a specific personal investment to these judges and do not credit them with their employers’ deals. [Official roster and track assignments](https://tsin-openai-hackathon.vercel.app/#mentors)

| Judge and event-listed role | Work I could verify | What I would prepare for |
| --- | --- | --- |
| **Piyalitt Ittichaiwong** · Health & Wellness. Leads medical AI at CARIVA Thailand, venture partner at SeaX Ventures, OpenAI Codex Ambassador. | Described building PreceptorAI with his team and benchmarking it on Thai and English questions. He also led this London hackathon with TSIN. [First-person interview](https://thestandard.co/piyalitt-ittichaiwong/) · [Event listing](https://luma.com/pq9gt2z0) | Run an unscripted Thai order, show what fails safely, then point to a specific bug Codex helped catch. |
| **Ukrit Angkawinitwong** · Health & Wellness. Works in commercialisation at Imperial College London and healthcare investment at Disrupt Technology Venture. | Co-authored an experimental study of an antibody-loaded hydrogel for ocular delivery. [Imperial team](https://www.imperial.ac.uk/enterprise/about/meet-the-enterprise-team/imperial-enterprise-commercialisation/) · [UCL research manuscript](https://discovery.ucl.ac.uk/id/eprint/10077891/7/Shiekh%20Hassan%20Awwad_In%20situ%20antibody-loaded%20hydrogel%20for%20intravitreal%20delivery_AAM.pdf) | Name the first canteen operator, what the pilot measures, and what result earns a second site. |
| **Christina Yan Zhang** · Smart Cities. Founder and CEO of The Metaverse Institute, with ITU metaverse working-group leadership. | Authored a people-centred CitiVerse report and led evaluation work on AI and virtual worlds. [ITU biography](https://www.itu.int/metaverse/virtual-worlds/2nd-citiverse-assembly/) | Explain who can complete the workflow unaided and which parts transfer to another cuisine. |
| **Wattana Songpetchmongkol** · Smart Cities. Urban designer and researcher at The Glasgow School of Art. | Co-created the sixfeetstory walking and photography exhibition, drawing on street-level observations across five cities. [Creator’s account](https://www.linkedin.com/posts/duewattana_sixfeetstory-urbanwalking-photography-activity-7436406604310351872-aWsw) · [GSA archive](https://catalogue.gsaarchives.net/index.php/songpetchmongkol-wattana) | Show what happens in an actual lunch queue, including the words the buyer uses with the vendor. |
| **Wijitleka Marome** · Financial Inclusion. Heads the Bank of Thailand’s London representative office. | Presented the bank’s work on Project Nexus and its cross-border payment connections. I could verify her public contribution, but not individual authorship of the system. [Marome’s account](https://uk.linkedin.com/in/wijitleka-marome-751521222) | Explain how the baht cap protects a small lunch budget when the menu price changes. |

**SEA Bridge** is the Bangkok venture studio behind Thailand Longevity Ventures. Its Molecule brief asks teams to make Thai food knowledge trustworthy and usable. My read is that one repeatable vendor check and a canteen willing to try it would be stronger than a larger illustrative catalogue. **BDMS**, Bangkok Dusit Medical Services, operates a wellness clinic with personalized programs. For that audience, keep a visible boundary around what the two-nutrient score measures. The organizer identifies both as track partners. [SEA Bridge platform](https://www.seabridge.space/longevity) · [Track brief and meeting notes](11-track-brief-and-team-notes.md) · [BDMS Wellness Clinic](https://www.bdmswellness.com/en/about-us) · [Event brief](https://tsin-openai-hackathon.vercel.app/#brief)

## What earlier winners demonstrated

- **Echo Canvas**, an OpenAI Build Week first-place winner, lets a designer change a wall or doorway and immediately hear the acoustic effect. **Mechanica**, another first-place winner, lets a visitor operate reconstructed historical machines and inspect which dimensions come from artifacts, texts or scholarly inference. Both turn a hard-to-see claim into an action the audience can check. For KinDee, let the judge choose the dish and inspect the serving and price behind the result. [OpenAI’s winners and demos](https://developers.openai.com/blog/build-week-winners)
- **Bell Hop**, first at OpenAI’s NYC GPT-5 Startup Hackathon, targeted boutique hoteliers with a chief-of-staff workflow. Its target user and job fit in one sentence. Across these examples, my inference is that a specific user, an observable action and an intelligible result make an effective demo. This is a pattern in selected winners, not evidence of what caused their rankings. [OpenAI for Startups results](https://www.linkedin.com/posts/openai-for-startups_200-startup-teams-were-able-to-ship-fast-activity-7379230155635892224-yv0_) · [Builder’s account](https://www.linkedin.com/posts/ramiazeidan_this-past-weekend-we-participated-and-won-activity-7379265479733043200-7OXI)

## Five weaknesses, worst first

| Rank | Judge’s objection | Smallest fix worth doing | Owner · estimate |
| --- | --- | --- | --- |
| 1 | The equal-price tea and its 18 g sugar reduction are modeled. Can I actually order the comparison? [Food records](../../data/foods.json) | Verify one same-size pair at one vendor, date both prices and disclose the basis for each nutrient. Use a different pair if it has stronger evidence. | [B · 45 min · #7](https://github.com/ajinkya-awari/kindee/issues/7) |
| 2 | Sample history demonstrates the screen. It tells me nothing about whether anyone would use it at lunch. [Pilot plan](07-pitch-and-submission.md) | Watch three Thai-food buyers try the flow unaided. Report completed/attempted, time and the reason for accepting or rejecting a swap. Keep stated intent distinct from a purchase. | [A · 40 min · #8](https://github.com/ajinkya-awari/kindee/issues/8) |
| 3 | A judge can pick 25 of 27 entries and get no outgoing swap. Only the original kra pao and tea qualify. [Catalogue](../../data/foods.json) · [Filter](../../lib/swaps.ts) | Demonstrate one additional same-family pair and add a catalogue-backed coverage test. C owns eligibility and the test, B supplies the records. | [C · 40 min · #9](https://github.com/ajinkya-awari/kindee/issues/9) |
| 4 | The Thai tea is supported, but the way I would order it is rejected. [Failed input](#what-i-tried-on-a-phone-sized-screen) | Support the observed polite request and one-glass quantity with a regression test. Keep unfamiliar dishes excluded. | [B · 25 min · #10](https://github.com/ajinkya-awari/kindee/issues/10) |
| 5 | The script promises a model and can leave the room thinking one drink makes a whole day perfect. [Script](07-pitch-and-submission.md) · [Score](../../lib/scoring.ts) | Rehearse the actual empty-diary flow. Say what the 100 measures, show the estimated nutrient delta and surface one Codex commit/test. | [D · 30 min · #11](https://github.com/ajinkya-awari/kindee/issues/11) |

**Freeze plan.** Start A’s user sessions and B’s evidence collection immediately. C can prepare the coverage test while B verifies the records. D can rehearse on current data, then repeat once the evidence and numbers are final. Aim to integrate by 15:00 GMT, leaving 30 minutes before the team’s 15:30 feature freeze. Organizer submission is at 17:30. [Role split](TEAM-TASKS.md) · [Team checkpoints](../../README.md#build-checkpoints) · [Organizer schedule](https://tsin-openai-hackathon.vercel.app/#schedule)

## Three questions to rehearse

1. **Where can I buy both versions at those prices today, in what serving size, and how did you estimate the 18 g difference?** Put one dated menu or label beside the two records. [Data issue](https://github.com/ajinkya-awari/kindee/issues/7)
2. **Did anyone choose this at lunch, and what would persuade a canteen to run a second week?** Give the actual denominator, one reason someone declined and one pilot measure such as verified swaps ordered per week. [User evidence issue](https://github.com/ajinkya-awari/kindee/issues/8)
3. **Why does one swap give 100/100, and which part involved AI?** Show the logged-day inputs, the two-nutrient arithmetic, the alias matcher and one linked Codex regression. The number describes the prototype rule for logged foods. [Score](../../lib/scoring.ts) · [Interpreter](../../lib/interpret.ts) · [Codex log](../../PROMPTS.md)
