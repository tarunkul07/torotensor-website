# V2 enquiry capture: deployment and verification

The public form remains email-fallback capable until all production configuration is present. No credentials belong in Git or frontend files.

1. Create D1 database `torotensor-leads`. Run `schema.sql` in the D1 console (also safe for the previous schema; it creates the notification table if absent). Bind it to the production Pages project as `LEADS_DB`.
2. Create a Turnstile managed widget for torotensor.com and www.torotensor.com. Set production variable `TURNSTILE_SITE_KEY` and encrypted secret `TURNSTILE_SECRET_KEY`. Configure WAF/rate limiting for POST /api/leads before activation.
3. In Cloudflare Email Service, onboard an appropriate sending domain/subdomain, verify the intended recipient (e.g. info@torotensor.com) and preserve existing MX/mail delivery. Create a narrowly scoped Email Sending API token. Set `CF_ACCOUNT_ID`, encrypted `CF_EMAIL_API_TOKEN`, `LEADS_EMAIL_FROM` (approved sender) and `LEADS_EMAIL_TO` (verified inbox). Do not replace existing mail MX records. Documentation: https://developers.cloudflare.com/email-service/get-started/send-emails/ and https://developers.cloudflare.com/email-service/api/send-emails/rest-api/
4. Only after configuration, set `LEADS_ENABLED=true` in production, redeploy. GET /api/leads returns only enabled status and public Turnstile site key; no lead data.
5. Submit a consented test enquiry using a test identity, verify the reference in D1, actual inbox arrival and Reply-To. Check failure behavior, mobile rendering, Turnstile expiry, repeated attempts and spam controls. Remove test entries from both tables after verification.
6. A lead is saved before email delivery; `enquiry_notifications` records pending/queued/delivered/failed. The API marks queued when accepted, not final delivery. Check failed or pending entries regularly and contact the lead manually; automated retries/webhook reconciliation are not included. A lost HTTP response may lead to a duplicate submission. Restrict access and agree a retention policy. Do not expose records publicly.
7. The current endpoint is same-origin. A separate allowlisted CORS and source-attribution design is required before connecting tarunkul.github.io.

Disable online submission by setting LEADS_ENABLED=false and redeploying; prepared mail fallback stays available.
