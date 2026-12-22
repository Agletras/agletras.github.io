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

1. `agletras.tech` is onboarded to Cloudflare Email Sending and SPF/DKIM sender verification is complete.
2. The destination `info.agletras@gmail.com` is verified for this Cloudflare account's `verified_only` recipient mode.
3. The Worker is deployed and its Turnstile secret is configured as a Worker secret.
4. The GitHub Actions repository variable `PUBLIC_CONTACT_FORM_ENDPOINT` is set to the deployed Worker URL ending in `/api/contact`.
5. A real message is tested from both website hostnames.

Do not change registrar nameservers until all existing DNS records, especially GitHub Pages records, have been imported and checked in Cloudflare. No email has been sent and no Worker has been deployed as part of this branch change.

## Accuracy notes

- The current MCP server code registers 38 MCP tools.
- The default retrieval path uses external public search providers, so the tool is local-first, not offline-only.
- Optional cloud AI and vision models receive the content sent to their configured endpoint.
- Monitoring/change checks are manually triggered; the website does not claim continuous monitoring.
- The MCP repository is publicly accessible, but its licence has not yet been confirmed. Do not assume permission to reuse or redistribute the code.

## Deployment safety

Do not merge changes or publish without explicit owner approval. Preserve the CNAME and deployment workflow unless the owner separately authorizes infrastructure changes.
