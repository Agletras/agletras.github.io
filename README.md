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

The form is static HTML. It remains disabled until PUBLIC_CONTACT_FORM_ENDPOINT is configured at build time with an approved form-submission endpoint. Test a real delivery to the business inbox before enabling it.

## Accuracy notes

- The current MCP server code registers 38 MCP tools.
- The default retrieval path uses external public search providers, so the tool is local-first, not offline-only.
- Optional cloud AI and vision models receive the content sent to their configured endpoint.
- Monitoring/change checks are manually triggered; the website does not claim continuous monitoring.
- The MCP repository is publicly accessible, but its licence has not yet been confirmed. Do not assume permission to reuse or redistribute the code.

## Deployment safety

Do not merge changes or publish without explicit owner approval. Preserve the CNAME and deployment workflow unless the owner separately authorizes infrastructure changes.
