# Security Checklist (KinDee edition)

From the "pre-launch security, privacy and abuse checklist for AI-built apps" in `AI prompt.md`,
cut down to what applies to KinDee (no accounts, no database, no payments).

## Must do before the first public deploy

- [ ] `OPENAI_API_KEY` only in `.env.local` and Vercel settings — never in client code or the repo
- [ ] `.env*` is in `.gitignore` (already there); check git history for any committed key
- [ ] `/api/interpret`: max input length, request timeout, simple rate limit
- [ ] Validate the model's output against the catalogue before returning it (no made-up food IDs)
- [ ] Validate quantities and prices on the server too, not just in the form
- [ ] **Set a spend cap / usage limit on the OpenAI project** before sharing the URL
- [ ] Error messages and logs don't print the key or full request bodies
- [ ] API responses don't leak anything beyond the meal draft

## Nice to have

- [ ] Security headers (Vercel/Next defaults plus `X-Content-Type-Options`, `Referrer-Policy`)
- [ ] One-line privacy note in the app: "Your diary stays in this browser"

## Not applicable today

Login/session security, SQL injection (no database), payments, GDPR cookie banner (no cookies or tracking).

## Paste into Codex

```
Run a security check on this repo before we deploy:
1. Scan for hardcoded keys, tokens or secrets; check .gitignore coverage; check client bundles and API responses.
2. Check /api/interpret for input size limit, timeout and rate limiting; add what's missing.
3. Check that model output is validated against the catalogue before it is returned.
List each issue with severity, file:line and the fix. Then apply the fixes and run the tests.
```
