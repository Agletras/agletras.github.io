# Agletras Cloudflare contact worker

This Worker accepts the public contact form and sends a single transactional enquiry email to `info.agletras@gmail.com`.

## Current readiness

- A managed Cloudflare Turnstile widget has been created for `agletras.tech` and `agletras.github.io`. Its public site key is embedded in the Contact page; the secret is not stored in this repository.
- The connected Cloudflare account currently has no active DNS zones, no deployed Workers, and Email Sending is in `verified_only` recipient mode.
- **Do not deploy or enable the public form until `agletras.tech` is onboarded to Cloudflare Email Sending and sender verification is complete.** Do not change registrar nameservers as part of this step until the existing GitHub Pages DNS records have been inventoried and reproduced in the Cloudflare zone.
- The Worker is configured to send only to `info.agletras@gmail.com` and only from `website@agletras.tech`.

## Required one-time account setup

1. Add `agletras.tech` as a zone in the Cloudflare account connected to this project. First import and verify every existing DNS record needed by the website and mail. Keep the current registrar nameservers unchanged until the full record set has been checked and a deliberate nameserver cutover is approved.
2. After the zone is active on Cloudflare DNS, open **Compute & AI → Email Service → Email Sending** and onboard `agletras.tech`. Confirm the sending SPF and DKIM records are active. Cloudflare Email Sending requires a domain using Cloudflare DNS.
3. Because this account reports `recipient_mode = verified_only`, add and verify `info.agletras@gmail.com` as a permitted destination in the Email Sending destination-address settings.
4. Deploy the Worker from this directory with Wrangler:
   ```sh
   npx wrangler deploy --config cloudflare/contact-worker/wrangler.toml
   ```
5. Set the Turnstile secret as a Worker secret. Retrieve the secret in the Cloudflare Turnstile widget settings; never commit it:
   ```sh
   npx wrangler secret put TURNSTILE_SECRET_KEY --config cloudflare/contact-worker/wrangler.toml
   ```
6. Check the Worker health endpoint, then set the GitHub repository Actions variable `PUBLIC_CONTACT_FORM_ENDPOINT` to the Worker URL ending in `/api/contact`. The website build and deployment workflows read this variable. Leave it unset until the Worker and mail sender are ready.
7. Run a real test enquiry from both `https://agletras.tech` and `https://agletras.github.io`. Confirm the message arrives in the inbox and reply-to points to the visitor. Check spam as well as inbox.

## Data and abuse controls

- Exact-origin CORS allowlist for both Agletras website hosts.
- Cloudflare Turnstile verification is mandatory; submissions fail closed if the server-side secret is absent or the token is invalid.
- Server-side field validation, bounded request body, HTML escaping, honeypot, and no file uploads.
- Email binding is restricted to one destination and one sender address.
- The Worker does not write enquiries to a separate database. Do not log submitted names, email addresses, phone numbers or message contents.

The Worker intentionally does not send automatic acknowledgement emails to visitors. It only routes enquiries to the Agletras inbox.
