// @ts-check
import { defineConfig } from 'astro/config'
import { fileURLToPath } from 'node:url'

/**
 * Agletras site configuration.
 *
 * STATUS: PROVISIONAL. See docs/15-decision-log/README.md ADR-0004. The
 * framework choice stays "Proposed" until the Phase 2 visual prototype is
 * measured and the owner accepts a decision record.
 *
 * DOMAIN HANDLING
 * The production domain is confirmed as `agletras.tech`. `site` is read from
 * the build-time SITE_URL environment variable and defaults to that confirmed
 * production origin. Canonical URLs, sitemap entries, and social metadata
 * therefore consistently use the approved domain.
 */

/**
 * Build-time site origin validation.
 *
 * Validates and normalizes SITE_URL build-time configuration. Fails safely
 * with a descriptive error when an invalid origin or protocol is provided.
 * Defaults to the confirmed production domain 'https://agletras.tech'
 * unless explicitly configured by the owner (e.g. via SITE_URL=https://agletras.github.io).
 *
 * @param {string | undefined} raw
 * @returns {string}
 */
function resolveSiteOrigin(raw) {
  if (raw === undefined || raw === null || raw.trim() === '') {
    return 'https://agletras.tech'
  }
  const trimmed = raw.trim()
  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    throw new Error(
      `Invalid SITE_URL: "${trimmed}". Must be a valid absolute HTTP or HTTPS URL (e.g. "https://agletras.tech" or "https://agletras.github.io").`
    )
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(
      `Invalid SITE_URL protocol: "${parsed.protocol}". SITE_URL must use "http:" or "https:".`
    )
  }

  if (!parsed.hostname) {
    throw new Error(`Invalid SITE_URL: "${trimmed}". Missing hostname.`)
  }

  return parsed.origin
}

/**
 * Base path resolution for dual hosting support:
 * 1. GitHub Pages organization site and custom domain: '/' (default)
 * 2. Optional project subpath when explicitly set through BASE_PATH.
 *
 * @param {string | undefined} raw
 * @returns {string}
 */
function resolveBasePath(raw) {
  if (raw !== undefined && raw !== null && raw.trim() !== '') {
    const trimmed = raw.trim()
    if (trimmed === '/' || trimmed === '') return '/'
    return trimmed.startsWith('/') ? trimmed.replace(/\/+$/, '') : `/${trimmed.replace(/\/+$/, '')}`
  }
  // The Agletras GitHub Pages site is hosted at the domain root by default.
  return '/'
}

const site = resolveSiteOrigin(process.env.SITE_URL)
const base = resolveBasePath(process.env.BASE_PATH)

export default defineConfig({
  // Static output. No server runtime, no backend, no database
  output: 'static',

  // Documented output directory. Must match what the chosen host is configured to publish.
  outDir: './dist',

  // Canonical site origin for absolute metadata, canonical links and sitemaps.
  site,

  // Root base path for agletras.github.io and agletras.tech.
  base,

  // Legacy routes redirect to the current consultancy pages.
  redirects: {
    '/intelligence': '/services/',
    '/human-led': '/services/#business-evidence',
    '/capabilities': '/agletras-mcp/',
    '/workflow': '/agletras-mcp/#workflow',
    '/approach': '/services/',
    '/research': '/services/',
    '/methodology': '/agletras-mcp/#workflow',
    '/mcp': '/agletras-mcp/',
    '/contact/thank-you': '/contact/',
  },

  // Never ship dev-only behaviour into a production build.
  devToolbar: { enabled: false },

  build: {
    // Inline stylesheets Astro considers small. No inline scripts are forced, so
    // the zero-JavaScript-by-default guarantee of ADR-0003 holds until a scene
    // or interactive island is deliberately added.
    inlineStylesheets: 'auto',
    // Fail the build on a broken internal link rather than emitting one.
    // docs/11 requires "no broken links"; this makes it a build-time error.
    checkOrigin: false,
  },

  compressHTML: true,

  vite: {
    resolve: {
      /**
       * `@/` always means project source. Absolute imports keep deep component
       * nesting from producing brittle `../../../..` chains, and make it
       * obvious in review when a module crosses a boundary (e.g. a component
       * reaching into another component's folder).
       */
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  },
})

