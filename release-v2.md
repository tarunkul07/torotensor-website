# ToroTensor Website V2.0 — 7 December 2026

## Rollback
The exact pre-V2 source is preserved in branch `backup/pre-v2-2026-12-07`, commit `120d6f747c3f42b8466781ab14125d8435611028`. Restore the content of that commit in a new commit on main (preserves history), or use the corresponding Cloudflare deployment rollback if retained. Do not force-push main unnecessarily. External Cloudflare configuration, secrets and D1 contents are not part of the Git snapshot.

## Release scope
Engineering-first homepage; early credibility and six interactive project previews; shorter repeated copy; sector application cards; service architecture and workflow examples; product maturity separation; leadership prominence; responsive showcase menu and default light theme; shared visitor tracker; shorter enquiry form; server-side Turnstile, D1 storage and formatted email notification code; canonical URLs aligned with Cloudflare Pages clean routes; social preview metadata and 404 page.

## Before enabling enquiry capture
Follow `lead-capture/README.md`. Validate real D1 persistence, inbox delivery, Reply-To, Turnstile and rate limiting. No keys or data in the repository. Review privacy and retention.

## Remaining production checks
- Verify Cloudflare production deployment from main; desktop (1440/1920), tablet (768/1024), mobile (360/390), keyboard navigation, all CTA routes, form and demo controls. Check browser console and network.
- Run Lighthouse mobile/desktop, optimize large PNGs with measured visual-quality validation, submit sitemap to Google Search Console, verify analytics and dashboard ownership. Add verified corporate registration details and official social URL only after confirmation.
- Existing interactive showcase methods are browser-side prototypes. A model-backed flagship release requires actual model artifacts or a configured inference service, compute limits, privacy/security review, realistic test sets and measured evaluation. Do not label synthetic output as deployment evidence.

## Flagship engineering acceptance criteria
- Vision: trained defect detector/segmenter, real sample image input, localization, confidence and measured false positives/negatives by part family, exportable report. Retain the current reference-based comparator as baseline.
- DocsMind: real PDF/image OCR, structured fields, confidence/exception review, editable values and Excel-compatible output. Test scans, rotations, varying document types and handwritten text where supported.
- BusinessAgent OS: model-backed task planning, allowlisted tools, bounded execution, human approval for external actions, genuine event trace, failure handling and replayable sandbox test. Never connect public demo to real customer systems.
- Further: semantic retrieval with grounded answers, voice agent with multilingual speech, and validated financial use cases. No public live service claims before acceptance tests.
