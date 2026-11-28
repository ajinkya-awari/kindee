# KinDee integration preview

The integration branch runs the Sanky Vite app with the Thai frontend. Use Node 24
and run these commands from this checkout:

```powershell
npm ci
npm run dev -- --host 127.0.0.1
npm test
npm run build
```

Vite serves the local interface and the catalogue fallback. To test the Vercel
function locally, link the approved project with `vercel link`, configure its
Development environment, and use `vercel dev`. The function reads
`OPENAI_API_KEY` and the optional `OPENAI_MODEL` on the server. Keep both out
of public Vite variables and tracked files.

For a preview after approval, use the team project with the repository root,
Vite preset, `npm run build`, and `dist` output. Verify that project settings
agree with `vercel.json`. Set the same server-side variables for Preview, then
run `vercel deploy` from this checkout. Confirm the resulting URL's access in
Vercel Deployment Protection before sharing and exercise `/api/interpret` on
that preview. The public frontend uses hash links such as `/#health` so direct
visits and refreshes resolve through the same Vite entry point.

The client and function consume the same bundled catalogue. Source CSVs and
Python are needed only to regenerate it via `python -B scripts/catalogue.py`.
The daily score uses the existing seven-nutrient rules and bundled Thai
references. Browser diaries carry no completed-day flag. History scores are
provisional. Old same-origin diary entries are read from `kindee.diary.v1`;
confirmed edits use `kindee.sanky.diary.v2` without overwriting the old key.
Different browser origins do not share diary storage.

Registration awaits Sadhna's shared profile integration. The presentation
receives optional name, priority keys, eligibility and score weights.
Unsupported and child profiles must supply an explicit eligibility state and
use approved age-appropriate configuration before receiving any personalised
score. Sadhna can import markup helpers from `src/onboarding-visuals.js`
and wire the illustrated appearance controls to her flow.

Hydration and the Floating Garden store separate Bangkok-dated records for
the current profile ID. The present build uses the browser guest namespace
until the shared profile service supplies an ID. Each hydration entry keeps
its volume at logging time. Three distinct daily interactions unlock one
heart. Garden milestones use a Monday-to-Sunday Bangkok week and keep
unlocked cosmetics across weeks. Nothing about water changes a score or award.

Home and My Floating Garden can open a local share-card editor. It produces
1080 ? 1920 or 1080 ? 1350 PNGs, shows the resulting image before export, and
keeps hydration and nutrition score opt-in. Image sharing uses file-based
Web Share when supported and always offers a download.

---

The original proposal below records the earlier Next.js plan.

# KinDee hackathon proposal

**KinDee helps people log what they eat and find a familiar Thai food swap that costs at most 10% more.** The first user is someone like Nok, a Bangkok office worker buying lunch near work. She wants to see how a small change, such as ordering the same Thai tea less sweet, affects her day and what she will pay.

This is a proposal for the **Health & Wellness / Molecule** track at TSIN × OpenAI’s London hackathon. The first milestone is one working flow from meal entry to a price-checked swap. The sections below cover the product, the implementation and what we need the team to decide. [Organizer brief](https://tsin-openai-hackathon.vercel.app/#brief)

## What we propose to build

| Priority | Feature | What someone should be able to do |
|---|---|---|
| Core | Thai and English meal logging | Type a sentence with several dishes or pick them manually. Review the meal type, portions, and prices before saving. Edit or remove a logged meal. |
| Core | Daily Sodium & Sugar Score | See today’s score, the nutrients behind it, the comparison with yesterday, and the average for the previous 7 and 30 days. |
| Core | One-to-one Thai food swaps | See a comparable item or order variation, its estimated price, the nutrient change, and the projected daily score. |
| After the core flow passes | Barcode and voice | Enter the digits from a supported packaged-food barcode, then add camera scanning if it works on the demo device. Voice produces an editable Thai or English transcript that feeds the same meal form. |
| Pilot | Wider coverage | Test adoption in one Thai office or canteen before investing in accounts, cross-device sync, a larger catalogue, or LINE integration. |

A mobile web app gives us one build that the whole team can open on a phone, Mac, or Windows laptop. A LINE bot could give us a familiar Thai entry point, and a native app could give us more camera and audio control. Both add setup time during the hackathon. The web version lets us demonstrate the diary and the swap together first.

## Architecture

Use **Next.js App Router, TypeScript, Node 24 and npm** in one repository. Store the prototype’s catalogue as versioned JSON and the diary in the current browser. Use a server-side OpenAI route to interpret meal descriptions. Put nutrition arithmetic and price checks in pure functions the app and tests both call. This keeps the manual path usable on localhost during an API or venue Wi-Fi failure. [Next.js installation](https://nextjs.org/docs/app/getting-started/installation) · [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers) · [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

```mermaid
flowchart LR
    Voice["Voice transcript"] --> Text["Typed Thai or English"]
    Text --> Parse["Server-side meal interpreter"]
    Manual["Manual catalogue search"] --> Draft["Editable meal draft"]
    Barcode["Packaged-food barcode lookup"] --> Draft
    Parse --> Draft
    Catalogue["Thai food catalogue"] --> Parse
    Catalogue --> Manual
    Catalogue --> Barcode
    Draft -->|Confirm| Diary["Browser diary"]
    Diary --> Rules["Score, history and swap rules"]
    Catalogue --> Rules
    Rules --> Screen["Dashboard and swap preview"]
```

These are proposed file paths for the build.

| Component | Planned location | Responsibility |
|---|---|---|
| Dashboard and entry | `app/page.tsx`, `components/` | A mobile dashboard, history, meal entry, draft review and swap cards. Reuse one confirmation screen for all inputs. |
| Catalogue and translations | `data/foods.json`, `data/swaps.json`, `lib/messages.ts` | Stable food IDs, Thai and English aliases, approved swap pairs and bilingual labels and errors. |
| Text interpretation | `app/api/interpret/route.ts`, `lib/agent.ts` | `POST` receives meal text and display language. Return an editable draft with matched food IDs, serving quantities, ambiguities, and unmatched phrases. Validate the result against the catalogue before returning it. |
| Diary | `lib/diary.ts` | Store confirmed entries under stable IDs and Bangkok dates using versioned browser storage. Keep demo fixtures separate from new entries and recalculate after edits or deletions. |
| Score and swap logic | `lib/scoring.ts`, `lib/swaps.ts` | Calculate nutrient totals, history, and eligible swap previews from the same data. Reuse these functions in tests. |
| Optional inputs | `app/api/transcribe/route.ts`, barcode component | A transcript reuses text interpretation. A barcode reuses the same food IDs and confirmation form. |

### How meal entry works

1. Start with an utterance such as “I had pad kra pao gai and Thai tea” or `กินผัดกะเพราไก่ 1 จานกับชาไทย 1 แก้ว`. The agent returns structured suggestions. Manual entry uses the same catalogue through search and selection.
2. Show the matches and portions. Disclose a default portion of one serving where needed and allow correction. Ask for a choice when a dish is ambiguous. Display unmatched items and explain that estimated totals exclude them. Reject invalid quantities.
3. Save only after confirmation. A saved item carries its food ID, serving quantity and optional paid price. Record whether a price is user-entered, observed, estimated or a demo sample. Retain one entry ID through confirmation so a repeated click does not log it twice.
4. If interpretation times out, preserve the text and make manual entry available. The model interprets language. The catalogue supplies nutritional values, and application code decides which prices and swaps qualify.

Keep the API key in the server environment. A shared hosted preview should have bounded input size, a timeout and request limits. Bundle the catalogue and demo assets so the manual path runs without Wi-Fi on localhost. An HTTPS preview is useful for phone camera testing or judging once a second device can open it. The prototype diary is local to each browser.

### Food records, prices and sources

Start with **12–16 reviewed items** and two swap pairs. Each food record needs a stable ID, Thai and English names and aliases, a dish family, a serving description, sodium in mg, total sugar in grams, and provenance. Add calories and barcode where available. Store comparable prices as integer satang with the observed vendor, date, and serving or pack size. Preserve missing values as unknown and distinguish measured label values, recipe estimates and demo fixtures.

| Input | Proposed source |
|---|---|
| Thai dish sodium | The version 3 nutrition workbook has 187 Thai recipes with estimated sodium per serving. Attribute it under CC BY 4.0. For a pair of recipe variants, use one consistent recipe method for both. [Workbook](https://ndownloader.figshare.com/files/54173150) · [Dataset and licence](https://doi.org/10.6084/m9.figshare.25999843.v3) |
| Total sugar and prepared variants | Calculate estimates from weighed ingredients using USDA FoodData Central, which publishes its data under CC0. Use source IDs and the same serving basis across variants. [USDA downloads](https://fdc.nal.usda.gov/download-datasets/) · [Licence](https://fdc.nal.usda.gov/api-guide/#licensing) |
| Package nutrition and barcode | Transcribe the exact Thai-market package label and GTIN. Check whether the values apply per serving or per pack, and use equivalent portions. |
| Prices | Observe both prices at the same vendor or store, on the same date where possible. For the demo, start with regular versus less-sweet Thai tea and a comparable packaged noodle pair. |

Mahidol’s Thai Food Composition Database is a local cross-check. Its publisher provides noncommercial terms and a contact for reproduction and distribution. Open Food Facts is an option for broader barcode coverage under its database licence. [Mahidol terms](https://inmu.mahidol.ac.th/thaifcd/home) · [Open Food Facts licence](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/license-be-on-the-legal-side/)

### Score and history

Use an experimental **Sodium & Sugar Score** out of 100 for the logged food. Start each nutrient at 10 points. Subtract a point for each started 200 mg of sodium above 2,000 mg and for each started 2.4 g of total sugar above a prototype reference of 24 g. Floor the components at zero and multiply their sum by five. Calories, if available, are display only. The 24 g total-sugar reference is a prototype design choice. WHO’s public guidance discusses free sugars. [WHO healthy diet guidance](https://www.who.int/news-room/fact-sheets/detail/healthy-diet)

Use `Asia/Bangkok` dates. Show an empty state when there are no entries. Show a provisional score while someone is logging and flag any missing items or nutrients. Let users finish their day. Yesterday means the prior Bangkok calendar date. The 7- and 30-day cards average completed days with sufficient data in rolling windows that exclude today. Show the number of days included and label seeded history as sample data. If time allows, add a simple streak for checking in.

### Swap engine

1. Start with items that contribute materially to the recorded sodium or sugar total. Use explicitly reviewed alternatives in the same Thai dish family and serving basis.
2. Require a reduction in sodium or sugar without increasing the other for the initial demo. Compare total item prices at equivalent quantities. Qualify only when `candidatePriceSatang * 100 <= originalPriceSatang * 110`. A ฿60 item can swap to ฿66.00. A ฿66.01 candidate exceeds the cap. Missing or incomparable prices need confirmation before the app can call a choice budget-qualified.
3. Prefer same-price or cheaper options, then use the projected score and nutrient change to rank candidates. Show original and alternative prices, the new meal total when available, the nutrient difference and the projected score. A nutrient improvement may leave the score unchanged at a scoring boundary.
4. Treat a swap as a preview for next time. Give users a separate edit action to correct what they actually ordered.

## Before the hackathon

1. Accept the GitHub collaborator invitation using your own GitHub account. Then open the [KinDee repo](https://github.com/ajinkya-awari/kindee).
2. Clone it into a folder you can find. GitHub Desktop users can choose **File → Clone repository**, then choose **KinDee**. Terminal users can run the commands below. macOS and Windows can use the same Git commands.
3. Open the cloned `kindee` folder in Codex and sign in with your own ChatGPT account. Check available Codex usage and the reset time. In the CLI you can also enter `/status`. Test the workflow in an unrelated practice repo until the organizer allows work on KinDee. [OpenAI usage guide](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) · [Usage dashboard](https://chatgpt.com/codex/settings/usage)
4. At Friday kickoff, confirm the allowed build start, whether earlier planning material may be used, and how organizers will access the repo. Agree on one backup integrator who can merge and run the demo. [Organizer FAQ](https://tsin-openai-hackathon.vercel.app/#faq)

```powershell
git clone https://github.com/ajinkya-awari/kindee.git
cd kindee
git status
```

If Git asks you to authenticate, use the GitHub account that accepted the invitation. The clone is a normal local folder, so opening it in Codex gives the agent access to the files on your machine.

## How a change gets from one laptop to the others

1. **Pull** gets the latest shared revision from GitHub. Start new work from an up-to-date `main`.
2. **Branch** creates a named copy of the current work so a teammate can change it in isolation. Use one short-lived branch per task or owner.
3. **Commit** saves a snapshot in local Git. Review the diff and run the task’s checks before committing.
4. **Push** uploads the branch to GitHub. Push a working checkpoint early so another teammate can recover it if your laptop or Codex session fails.
5. **Open a pull request** from your branch to `main`. Include the change, the checks that ran, and any known gaps. Ask the lead or backup integrator to review and merge. They keep `main` runnable for the demo.
6. **Pull again after merge.** Everyone who needs the integrated work updates their own `main`. Unsaved edits and Codex conversations stay outside this Git workflow. [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)

Example for the meal form task once the build is authorized, using a clean clone or a clean working tree:

```powershell
git switch main
git pull --ff-only
git switch -c feature/meal-form
# Work in your Codex session, then check the changes.
git status --short
git diff
git add -- components/MealForm.tsx
git diff --staged
git commit -m "Add the meal confirmation form"
git push -u origin HEAD
```

Then open the repository in GitHub, choose **Compare & pull request** for the pushed branch, and verify the base is `main`. GitHub Desktop offers the same workflow through **Fetch/Pull origin**, **Branch → New branch**, **Commit**, **Publish branch**, and **Create Pull Request**. If someone else already changed the same lines, ask the integrator to coordinate the conflict and rerun the checks.

## Build checkpoints

The organizer lists the Friday 27 November online kickoff from **15:00 to 17:00 GMT**, Saturday 28 November check-in at **09:30 GMT** in Skempton 164, and Saturday submission at **17:30 GMT**. The detailed schedule lists 11:00 for hacking, while Luma lists 11:30. Start when the organizers authorize it. Confirm reuse of existing materials and the submission access rules during kickoff or check-in. [Organizer schedule](https://tsin-openai-hackathon.vercel.app/#schedule) · [Luma agenda](https://luma.com/pq9gt2z0)

| Checkpoint | Deliverable | Check before moving on |
|---|---|---|
| First 30 minutes | Pin dependencies, scaffold the app, agree on the catalogue and meal draft interfaces, and publish the first runnable revision. | A second laptop can pull and launch it. |
| By lunch | Manual meal logging, reload, score and one swap with sample data. | A person can log two items and preview one valid swap end to end. |
| By 14:45 | Thai and English text interpretation, editable draft, history, approved swap pairs and exact budget check. | Test Thai and English, invalid or unrecognized input, price boundaries, and manual fallback. |
| 14:45–15:30 | Add barcode or voice only if the core flow is stable. Freeze features at 15:30. | Test permission failure and confirm the feature works on the intended device before including it in the demo. |
| 15:30–16:20 | Run the production build on a clean checkout and test the fallback. Record a short working demo. | Replay the video and open the live or local demo on a second laptop. |
| By 17:10 | Freeze a known working commit, run the pitch twice, and submit the deck and repository. | Verify access and save confirmation ahead of the 17:30 deadline. |

Agree on the food and draft interfaces together before parallel work. The form can use one representative draft while the text endpoint is being built. Lock a working version of `main` before adding new inputs. A MacBook Pro or ASUS Zenbook can be the build and backup machines. The MacBook Air and HP laptops can handle browser checks, slides, and a backup recording depending on what is available.

### Minimum acceptance checks

- [ ] A Thai or English sentence containing two dishes creates an editable draft. Repeated confirmation saves one entry. Refresh preserves the meal.
- [ ] The manual flow, score and swap preview still work on localhost when the model call times out.
- [ ] Score math handles exact thresholds, missing nutrients, empty history and a day boundary in Bangkok. The sample day below scores 60 before the swap and 95 in the preview.
- [ ] At a ฿60 original price, ฿66.00 qualifies and ฿66.01 is excluded. An unknown price or unrelated dish family does not qualify. Previewing leaves the logged meal as entered.
- [ ] A clean checkout builds and the demo opens on a second laptop and at least one phone browser. Any camera or microphone feature in the pitch has been tested on the demo device.

## Codex usage and handoffs

- Separate personal accounts use their own plan allowances. A managed workspace may have a shared credit pool or admin limits. Cloning the same GitHub repo does not pool or transfer Codex usage. Local and cloud work can count toward the same plan allowance, and opening a new chat does not reset it. Check each account’s actual access and reset time before the event. [OpenAI usage guide](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) · [Pricing and usage](https://learn.chatgpt.com/docs/pricing)
- Each person gives Codex one deliverable at a time, with the relevant files and a concrete check. For example, “On the meal form branch, add an editable portion field using the agreed draft shape. Run the form checks and summarize the diff and open questions.” The team can use a lighter available model for routine changes and ordinary Git commands for sync.
- **If somebody runs out of Codex usage**, use Git directly to commit and push what is on disk. Post the branch link with four lines: goal, current state, checks or error, and the next smallest step. Choose a teammate with working access who can take ownership. They fetch the branch, open their own Codex in their own clone, and continue from those files. Assign one person to edit the branch at a time.
- **If the prototype’s OpenAI API is unavailable**, use the manual demo path. The team’s app API access is configured separately from the Codex sessions used to build it. Verify when any event credit becomes usable before counting on it. Keep project keys in local environment files or the deployment host’s secrets settings.

Handoff commands for a teammate with a clean checkout who does not yet have the example branch locally:

```powershell
git fetch origin
git switch --track origin/feature/meal-form
```

If you already have that branch locally, switch to it by name and run `git pull --ff-only`. In the new Codex session, include the last commit or pull request link, the key files, and the next step.

## Before submitting

- **Three-minute pitch.** Spend 25 seconds on Nok’s problem, about 80 seconds on the live demo, 35 seconds on how the system and Codex work, and 40 seconds on the pilot and closing. The organizer lists two minutes for finalist Q&A. [Organizer schedule and judging](https://tsin-openai-hackathon.vercel.app/#schedule)
- **Demo scene.** Start with a sample bowl of tom yum already logged. Confirm the typed pad kra pao and Thai tea meal to bring the day to 2,030 mg sodium and 39 g total sugar. Show the current **60/100** and history cards, then preview an equal-price less-sweet Thai tea at **฿40**. The sample totals become 2,030 mg sodium and 21 g total sugar, projecting **95/100**. Tell the audience the prices and totals are illustrative. If the typed input fails, follow the same path through manual entry.
- Agree which GitHub commit is the demo version and verify that a teammate can run it from a fresh clone.
- Include run instructions, dataset source and licence notes, and a real Codex contribution with its prompt, commit, and review or test result. The judging criteria weight impact, innovation, Codex use, implementation, and pitch equally. [Judging rubric](https://tsin-openai-hackathon.vercel.app/#judging)
- Check that judges can access the deck and repo using the organizer’s submission instructions. Keep the private repo for team collaboration until the required submission access is clear.
- Keep a local video of the working demo ready for a Wi-Fi or API failure.

## Team feedback before the build

**Everyone, please read the proposal and suggest one concrete improvement.** Put it in a [GitHub issue](https://github.com/ajinkya-awari/kindee/issues/new) so the whole team can discuss it. A sentence on what you’d change and why is enough. If you have a source, example, or test that would help us decide, include it.

- **User and Thai context.** Does Nok’s scenario feel like a real lunch decision? Which dish or order variation would make the demo more convincing?
- **Data and prices.** Can we find two same-size items with dated THB prices and comparable nutrition evidence? Which numbers would you challenge as a judge?
- **Score.** Would the daily comparison motivate people to log again? How should we explain uncertainty without cluttering the screen?
- **Build scope.** Which feature would you cut first if we fall behind? Is a camera scan or voice entry worth the extra setup after the core demo works?
- **Architecture and handoff.** Which dependency, device, or interface is most likely to break on the day? What would make it easier for someone else to continue from your branch?
- **Pitch.** What is the clearest way to show why the price-checked Thai swap helps? What question should we rehearse answering?

Use Friday’s kickoff to compare feedback and settle the MVP. We can consider a short pilot after the hackathon and measure time to log, how often users correct a draft, how many swaps get chosen, and how often the quoted price can actually be found.
