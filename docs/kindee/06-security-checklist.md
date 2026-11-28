# Pre-deploy security checklist

Run these checks when changing KinDee’s public routes, storage, or dependencies.

| Surface | What to verify |
| --- | --- |
| Meal interpretation | The app matches text locally. The read-only MCP tools use the same catalogue. Check the 500-character input limit, up to 20 known items at 0.25–10 servings each, and catalogue-derived prices. An invalid food ID should return guidance without echoing the submitted value. |
| Browser diary | Local storage may contain old or malformed JSON. Valid saved meals should still load alongside unreadable records. Confirming the same draft twice should save it once. |
| Pilot sign-ups | The POST route requires JSON, limits the body to 4 KiB, validates consent and contact fields, and rejects a filled honeypot. A Redis integration test should verify that the 41st distinct registration on one IP in a rolling hour is rejected. |
| Public responses and logs | Pilot GET returns only the count. Pilot POST returns success or a generic error. Keep pilot responses uncached and contact data, credentials, and request bodies out of application logs. Keep server credential names and values out of client bundles. |
| Storage and credentials | Keep Redis credentials in Vercel or an ignored local environment file. Check tracked files and reachable Git history for credential patterns. Preview and production use separate Redis key prefixes. Use synthetic data in local tests. |
| Deployment | Run a clean install, tests (including the local Redis boundary test), typecheck, lint, build and a production dependency audit. Check the document and API responses for `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`. |

The current app makes no model calls and has no `/api/interpret` route. If a hosted interpreter is added, review its request size, timeout, rate limit, output validation and project spend cap before deployment. Vercel account permissions, provider logging and retention settings require a separate account-level review.
