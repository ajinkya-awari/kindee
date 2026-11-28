# Track Brief and Team Notes

Sources: the SEA Bridge Health & Wellness track-brief slides (7 slides) and
the team post-meeting notes (27 Nov).

## Health & Wellness track brief (SEA Bridge)

**1. Landscape**
- 16% of Thais are 65+ (ASEAN's highest share) · ~10 years of life spent in less than full health ·
  US$46.5B wellness economy (26th in world) · ฿3.5T national health-economy target by 2032.
- *So what:* Thais already live long; **living well for longer** is the opportunity.
- Thailand's edge is heritage people love — herbs (11th in global herbal retail), **food (15th largest exporter)**,
  touch (Nuad Thai, UNESCO), sound (Thai music).
- *The gap:* much of it is loved but **unproven, and hard to use every day**.

**2. Five trends:** prevention becomes policy · wellness travel grows · fitness goes social ·
ageing at home (1 in 3 older Thais fall each year) · **AI speaks Thai (ThaiLLM launched May 2026)**.

**3. Opportunity areas**
| Area | Question | KinDee? |
|---|---|---|
| **Molecule** — food, nutrition, lifestyle | "How might Thai food and herbs become personal, and easy to trust?" | ✅ **This is KinDee's area** |
| Movement — activity, sport, mobility | How might people stay strong and steady, at home or together? | Team note #2 (later) |
| Music & Sound — sleep, mood, calm | How might Thai music and sound help people rest? | No |

**Where AI helps:** Personal (fits one person's day) · Accessible (Thai language, voice, simple for older users) ·
Measurable (track habits over time) · Shareable (explain Thai know-how to the world).

**Stay clear of:** diagnosis or treatment · regulated medical functions · **health claims without evidence** ·
ideas that need big hardware. *"Wellness, not medicine: that keeps your idea buildable in a weekend."*

**4. Outlook — three things to think about this weekend**
1. **Start with one person** — a real Thai user and one moment in their day → *Nok at lunch.*
2. **Pick one measure** — what changes for them, and how you'd know → *daily sodium & sugar score / swaps chosen.*
3. **Think beyond Thailand** — could it travel as a standard, a trial or a format? (Mānuka honey = standard, Naprapathy = trial, HYROX = format)

**5. After the hackathon:** Health & Wellness winners → **TLV Challenge** (mid-Jan 2027, Bangkok or online, fast-track into
Thailand Longevity Ventures 2027) · 8-week venture building · possible Hult Prize UK route. ThailandLongevity.org.

## Team post-meeting notes (27 Nov)

1. Single wellness score should weight diet patterns, movement patterns and their consistency; log meal **times** too.
   *TODO: scientific basis for the weights, and for nutrient weighting.*
2. Movement integration via SDKs/APIs (e.g. Google Fitbit); **mocked data is fine for the MVP**.
3. Idea: a wellness-tracker **MCP** so users can plug it into any agent. Pros: integrations, less hosting/inference burden.
4. Swaps: rank by **score-jump : price ratio** — "90% as healthy but much cheaper" should win, not just the healthiest.
5. Retention: push notifications at meal times; very fast logging.
6. Research data regulation (health conditions, diet data) to answer the panel — e.g. Thailand's PDPA, UK GDPR.

## What this means for the build and pitch

| Brief / note | Action |
|---|---|
| "Easy to trust" + "no health claims without evidence" | Show data sources and "estimate" labels in the UI; never say it treats or prevents disease |
| "Accessible: Thai language" + ThaiLLM trend | Lead the demo with **Thai input**; mention ThaiLLM as a future option |
| "Pick one measure" | One headline number on the dashboard; pitch the pilot metric (swaps chosen per week) |
| "Think beyond Thailand" | Close the pitch with the *format* angle: the same swap engine for any cuisine with a catalogue |
| Note #4 (value ratio) | Rank swaps by score gain per baht within the 10% cap — small change in `lib/swaps.ts`, strong pitch line |
| Note #1 & #2 (movement, weights) | Out of scope today — put on the "what's next" slide |
| Note #3 (MCP) | "What's next" slide; possible Codex stretch goal only if core is done |
| Note #6 (regulation) | Rehearse a one-line answer: diary stays in the browser, no health conditions collected, PDPA/GDPR-aware |
| TLV Challenge | Mention on the contributions slide — shows the team plans to continue |
