# Agletras Cloudflare contact worker (optional backend)

This Worker is retained as an optional future backend. **It is not connected to the currently published contact form.** The public site currently prepares a direct email draft in the visitor's own email application and requires the visitor to press Send.

## Current readiness

- A managed Cloudflare Turnstile widget exists for `agletras.tech` and `agletras.github.io`; its secret is stored only as a Worker secret.
- The Cloudflare account reports `info.agletras@gmail.com` as a verified Email Sending destination.
- The Cloudflare zone for `agletras.tech` remains pending because the registrar has not delegated the domain to Cloudflare nameservers.
- The Worker has an Email Sending binding restricted to `website@notify.agletras.tech` and `info.agletras@gmail.com`.
- Cloudflare Email Sending requires Cloudflare DNS. The current public contact form deliberately avoids this dependency.

## To activate this optional backend in the future

1. Review and copy the complete current DNS inventory from the registrar before any nameserver migration. Include A, AAAA, CNAME, MX, TXT, CAA, SRV, verification and provider-specific records.
2. Only after the complete DNS set is reconciled, explicitly approve and change the registrar nameservers to `marek.ns.cloudflare.com` and `rafe.ns.cloudflare.com`.
3. Confirm the Cloudflare zone is active and the website and existing mail services still work.
4. Onboard `notify.agletras.tech` in Cloudflare Email Sending and verify all generated SPF, DKIM, MX and DMARC records.
5. Confirm the Worker deployment, secret bindings and health endpoint.
6. Connect the Worker endpoint to the site only after a real delivery test has succeeded.

Do not change registrar nameservers as part of the current direct-email form setup.

## Data and abuse controls

- Exact-origin CORS allowlist for both Agletras website hosts.
- Cloudflare Turnstile verification is mandatory.
- Server-side field validation, bounded request body, HTML escaping and a honeypot.
- Email binding is restricted to one destination and one sender address.
- The Worker does not write enquiries to a separate database. Do not log submitted names, email addresses, phone numbers or message contents.

The Worker does not send automatic acknowledgement emails to visitors.
