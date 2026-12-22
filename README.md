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

The public contact form uses a direct `mailto:` flow and does not depend on a DNS migration, Cloudflare Email Sending, a hosted form processor, or a separate submission database.

- The browser validates the fields and prepares an email draft addressed to `info.agletras@gmail.com`.
- The visitor reviews the draft and presses **Send** in their own email application. This is not silent or automatic background delivery.
- If the visitor has no default email application configured, the page provides a direct email link.
- The form does not submit its field values to a third-party form endpoint.

The Cloudflare Worker in `cloudflare/contact-worker/` is retained as an optional future backend experiment and is not connected to the public contact form. Its Email Sending binding requires an active Cloudflare DNS zone and verified sender-domain records before it can send mail.

## Accuracy notes

- The current MCP server code registers 38 MCP tools.
- The default retrieval path uses external public search providers, so the tool is local-first, not offline-only.
- Optional cloud AI and vision models receive the content sent to their configured endpoint.
- Monitoring/change checks are manually triggered; the website does not claim continuous monitoring.
- The MCP repository is publicly accessible, but its licence has not yet been confirmed. Do not assume permission to reuse or redistribute the code.

## Deployment safety

Preserve the existing `CNAME`, GitHub Pages deployment and custom-domain settings. The direct-email form requires no registrar nameserver changes.
