# Enquiry capture deployment
The site continues to support an explicit email fallback until online capture is configured.
1. Create a Cloudflare D1 database in the website's Cloudflare account.
2. Apply schema.sql in the D1 console.
3. In Pages project settings, bind the database as LEADS_DB for production.
4. Configure abuse protection/rate limiting for POST /api/leads before public activation, and set the LEADS_ENABLED variable to true. Redeploy.
5. Submit a test enquiry, verify the record in D1, and delete the test entry. Arrange restricted staff access and an appropriate retention process.
6. Add email notifications separately using a verified mail service; database capture does not send mail automatically.
Do not expose D1 credentials or enquiry records in static site files. No public record-reading route is provided.
