# Agletras Website

The official Agletras website, built with Astro and deployed as a static site.

## Brand

- Positioning: Technology Research & Intelligence Consultancy
- Tagline: Evidence. Context. Confidence.
- Closing line: Make better decisions with better information.
- Primary domain: https://agletras.tech
- GitHub Pages fallback: https://agletras.github.io

## Pages

- / — Home
- /services/ — Services
- /pricing/ — Company and supplier check pricing
- /sample-report/ — Blank report template
- /agletras-mcp/ — Research infrastructure
- /about/ — About Agletras
- /contact/ — Contact and enquiry form
- /privacy/ and /terms/ — Legal drafts requiring owner and lawyer review

## Development

Requirements: Node.js 22.22+ and npm.

```sh
npm ci
npm run dev
npm run check
npm test
npm run build
```

## Contact form

The contact form uses a Cloudflare Worker and Cloudflare Turnstile. The Worker source and setup instructions are in `cloudflare/contact-worker/`. The form remains disabled until:

1. The pending Cloudflare zone for `agletras.tech` is activated after the complete current DNS inventory is reviewed and the registrar nameservers are deliberately changed. The staged zone currently has four GitHub Pages apex A records and `www` CNAME; the quick scan is not exhaustive.
2. The dedicated Cloudflare Email Sending domain `notify.agletras.tech` is onboarded and its SPF/DKIM records are verified.
3. The Worker is deployed and its Turnstile secret is configured as a Worker secret.
4. The GitHub Actions repository variable `PUBLIC_CONTACT_FORM_ENDPOINT` is set to the deployed Worker URL ending in `/api/contact`.
5. A real message is tested from both website hostnames.

The recipient `info.agletras@gmail.com` is already verified in the Cloudflare account. No email has been sent and no Worker has been deployed as part of this branch change. Do not change registrar nameservers or merge/publish the site without separate owner approval.

## Accuracy notes

- The current MCP server code registers 38 MCP tools.
- The default retrieval path uses external public search providers, so the tool is local-first, not offline-only.
- Optional cloud AI and vision models receive the content sent to their configured endpoint.
- Monitoring/change checks are manually triggered; the website does not claim continuous monitoring.
- The MCP repository is publicly accessible, but its licence has not yet been confirmed. Do not assume permission to reuse or redistribute the code.

## Deployment safety

Do not merge changes or publish without explicit owner approval. Preserve the CNAME and deployment workflow unless the owner separately authorizes infrastructure changes.
