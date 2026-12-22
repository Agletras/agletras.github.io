# Agletras Cloudflare contact worker

This Worker accepts the public contact form and sends a single transactional enquiry email to `info.agletras@gmail.com`.

## Current readiness

- A managed Cloudflare Turnstile widget has been created for `agletras.tech` and `agletras.github.io`. Its public site key is embedded in the Contact page; the secret is not stored in this repository.
- The Cloudflare account now reports `info.agletras@gmail.com` as a verified Email Sending destination. On the Workers Free plan, sending to a verified destination is allowed without a paid plan.
- A Cloudflare zone for `agletras.tech` has been created but is still **pending**. Its assigned nameservers are `marek.ns.cloudflare.com` and `rafe.ns.cloudflare.com`; the registrar still reports the original Namify nameservers `cont603385.venus.orderbox-dns.com` and `cont603385.mercury.orderbox-dns.com`.
- Four GitHub Pages apex A records and the `www` CNAME have been staged as DNS-only records in the pending Cloudflare zone. The quick scan did not find any MX, TXT, CAA, or other records, but Cloudflare warns that its scan is not exhaustive.
- **Do not change the registrar nameservers or enable the public form until the complete existing DNS inventory has been reviewed and copied into Cloudflare.** The current zone cannot be activated for Email Sending until the registrar delegates the domain to Cloudflare.
- The Worker is configured to send only to `info.agletras@gmail.com` and only from `website@notify.agletras.tech`. The dedicated sending subdomain keeps outbound authentication separate from the root domain's existing mail policy.

## Required one-time account setup

1. In Namify, export or review the full current DNS record list for `agletras.tech`. Include A, AAAA, CNAME, MX, TXT (SPF/DKIM/DMARC and verification), CAA, SRV, and any provider-specific records. Verify every website, email, and verification service that must continue working.
2. Reconcile that inventory with the staged records in Cloudflare. Keep the root apex and `www` GitHub Pages records DNS-only. Do not delete or replace the existing provider's mail records as part of this contact-form setup.
3. Only after the complete DNS set is reviewed and you explicitly approve the migration, change the registrar nameservers to `marek.ns.cloudflare.com` and `rafe.ns.cloudflare.com`. Do not make that change before the records have been checked. Verify the Cloudflare zone becomes active and both website hosts still resolve.
4. Once the zone is active, go to **Compute & AI → Email Service → Email Sending** and onboard the dedicated sender domain `notify.agletras.tech`. This creates the outbound bounce MX/SPF records beneath `cf-bounce.notify.agletras.tech` and the DKIM record beneath `cf-bounce._domainkey.notify.agletras.tech`. It does not replace the apex MX records used for normal incoming mail. Verify the sending-domain DNS status.
5. Deploy the Worker from this directory with Wrangler:
   ```sh
   npx wrangler deploy --config cloudflare/contact-worker/wrangler.toml
   ```
6. Set the Turnstile secret as a Worker secret. Retrieve it in the Cloudflare Turnstile widget settings; never commit it:
   ```sh
   npx wrangler secret put TURNSTILE_SECRET_KEY --config cloudflare/contact-worker/wrangler.toml
   ```
7. Check the Worker health endpoint, then set the GitHub repository Actions variable `PUBLIC_CONTACT_FORM_ENDPOINT` to the Worker URL ending in `/api/contact`. Leave it unset until the Worker and sending domain are ready.
8. Run a real test enquiry from both `https://agletras.tech` and `https://agletras.github.io`. Confirm the message arrives in the inbox and reply-to points to the visitor. Check spam as well as inbox.

## Data and abuse controls

- Exact-origin CORS allowlist for both Agletras website hosts.
- Cloudflare Turnstile verification is mandatory; submissions fail closed if the server-side secret is absent or the token is invalid.
- Server-side field validation, bounded request body, HTML escaping, honeypot, and no file uploads.
- Email binding is restricted to one destination and one sender address.
- The Worker does not write enquiries to a separate database. Do not log submitted names, email addresses, phone numbers or message contents.

The Worker intentionally does not send automatic acknowledgement emails to visitors. It only routes enquiries to the Agletras inbox.
