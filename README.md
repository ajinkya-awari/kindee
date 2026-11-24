# KinDee team workspace

KinDee helps people log Thai meals and see affordable, like-for-like swaps. This private repo is where the team shares work from each laptop. Everyone uses their own GitHub and ChatGPT/Codex logins. GitHub carries the code and handoff notes between laptops.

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
git switch -c karthika/meal-form
# Work in your Codex session, then check the changes.
git status --short
git diff
git add -- components/MealForm.tsx
git diff --staged
git commit -m "Add the meal confirmation form"
git push -u origin HEAD
```

Then open the repository in GitHub, choose **Compare & pull request** for the pushed branch, and verify the base is `main`. GitHub Desktop offers the same workflow through **Fetch/Pull origin**, **Branch → New branch**, **Commit**, **Publish branch**, and **Create Pull Request**. If someone else already changed the same lines, ask the integrator to coordinate the conflict and rerun the checks.

## Who owns which part

| Person | Owns | First checkpoint |
|---|---|---|
| Ajinkya | Integration, shared data shapes, scoring and swap logic | A two-item/manual path and the test for ฿60 → ฿66.00 versus ฿66.01 |
| Karthika | Meal entry and confirmation UI, or hands-on QA if building solo is a stretch | One editable draft on the branch, or a short repeatable QA report |
| Sankalpa | Food catalogue, Thai names, source ledger and same-portion prices | Two usable demo swap pairs with a source for every number |
| Pratik | Clock, acceptance checks, organizer questions and submission | A QA checklist and an independent clone that the team can use for smoke tests |
| Sadhana | Deck, demo script, backup recording and Codex evidence | A timed demo outline plus one actual prompt, change and test result |

Agree on the meal draft and food record shapes together before parallel work. Let the UI use one agreed sample draft while the agent route is being built. Keep catalogue changes with the data owner and slide edits with the pitch owner. A teammate working in a shared slide deck can put a link in a PR or issue when the team needs a record of it.

Run the day around three checkpoints. In the first 30 minutes after the allowed start, get a common scaffold running and publish the first usable branch. By lunch, merge the manual log, score and one swap. At 15:30 London time, freeze features and run a clean-checkout smoke test on a second laptop. Aim to submit at 17:10, ahead of the 17:30 deadline. Check the organizer’s schedule and rules on the day. [Organizer schedule](https://tsin-openai-hackathon.vercel.app/#schedule)

## Codex usage and handoffs

- Separate personal accounts use their own plan allowances. A managed workspace may have a shared credit pool or admin limits. Cloning the same GitHub repo does not pool or transfer Codex usage. Local and cloud work can count toward the same plan allowance, and opening a new chat does not reset it. Check each account’s actual access and reset time before the event. [OpenAI usage guide](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan) · [Pricing and usage](https://learn.chatgpt.com/docs/pricing)
- Each person gives Codex one deliverable at a time, with the relevant files and a concrete check. Example: “On my meal form branch, add an editable portion field. Use the agreed draft shape, leave scoring to its owner, and run the form checks. Summarize the diff and open questions.” Keep broad integration and difficult debugging with the lead. The team can use a lighter available model for routine changes and ordinary Git commands for sync.
- **If somebody runs out of Codex usage**, use Git directly to commit and push what is on disk. Post the branch link with four lines: goal, current state, checks or error, and the next smallest step. Choose a teammate with working access who can take ownership. They fetch the branch, open their own Codex in their own clone, and continue from those files. Assign one person to edit the branch at a time.
- **If the prototype’s OpenAI API is unavailable**, use the manual demo path. The team’s app API access is configured separately from the Codex sessions used to build it. Verify when any event credit becomes usable before counting on it. Keep project keys in local environment files or the deployment host’s secrets settings.

Handoff commands for a teammate with a clean checkout who does not yet have the example branch locally:

```powershell
git fetch origin
git switch --track origin/karthika/meal-form
```

If you already have that branch locally, switch to it by name and run `git pull --ff-only`. In the new Codex session, include the last commit or pull request link, the key files, and the next step.

## Before submitting

- Agree which GitHub commit is the demo version and verify that a teammate can run it from a fresh clone.
- Include the run instructions, dataset source and licence notes, and a real Codex contribution with its review or test result.
- Check that judges can access the deck and repo using the organizer’s submission instructions. Keep the private repo for team collaboration until the required submission access is clear.
- Keep a local video of the working demo ready for a Wi-Fi or API failure.
