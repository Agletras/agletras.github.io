
/**
 * Canonical route model.
 *
 * SINGLE SOURCE OF TRUTH for every internal path in the site.
 * Pages, navigation, sitemap, and 404 page derive paths from here.
 */

/**
 * Build-time site origin validation.
 *
 * Defaults to the Agletras GitHub Pages domain.
 */
export function resolveSiteUrl(raw?: string): string {
  const defaultUrl = 'https://agletras.github.io'

  if (raw === undefined || raw === null || raw.trim() === '') {
    return defaultUrl
  }

  const trimmed = raw.trim()

  let parsed: URL

  try {
    parsed = new URL(trimmed)
  } catch {
    throw new Error(
      `Invalid SITE_URL: "${trimmed}". Must be a valid absolute HTTP or HTTPS URL (e.g. "${defaultUrl}").`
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
 * Project base path resolution.
 *
 * Returns '' for root hosting, including:
 * https://agletras.github.io/
 *
 * Use a path such as '/project-name' only for project-level hosting.
 */
export function resolveBasePath(raw?: string): string {
  if (raw !== undefined && raw !== null && raw.trim() !== '') {
    const trimmed = raw.trim()

    if (trimmed === '/') return ''

    return `/${trimmed.replace(/^\/+|\/+$/g, '')}`
  }

  if (
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string'
  ) {
    const viteBase = import.meta.env.BASE_URL.trim()

    if (!viteBase || viteBase === '/') return ''

    return `/${viteBase.replace(/^\/+|\/+$/g, '')}`
  }

  return ''
}

/**
 * Resolve environment configuration.
 */
const nodeEnv =
  typeof globalThis !== 'undefined'
    ? (
        globalThis as {
          process?: { env?: Record<string, string | undefined> }
        }
      ).process?.env?.SITE_URL
    : undefined

const viteEnv =
  typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env.SITE_URL as string | undefined)
    : undefined

const nodeBase =
  typeof globalThis !== 'undefined'
    ? (
        globalThis as {
          process?: { env?: Record<string, string | undefined> }
        }
      ).process?.env?.BASE_PATH
    : undefined

const viteBase =
  typeof import.meta !== 'undefined' && import.meta.env
    ? (import.meta.env.BASE_PATH as string | undefined)
    : undefined

export const SITE_URL = resolveSiteUrl(nodeEnv || viteEnv)
export const BASE_PATH = resolveBasePath(nodeBase || viteBase)

/** True when a canonical site origin is configured. */
export const hasSiteUrl = Boolean(SITE_URL)

/**
 * Prepend the configured base path to internal paths.
 */
export function withBase(path: string): string {
  const base = BASE_PATH

  if (!path || path === '/') {
    return base ? `${base}/` : '/'
  }

  if (path.startsWith('#')) {
    return path
  }

  if (path.startsWith('/#')) {
    return `${base}/#${path.slice(2)}`
  }

  const cleanPath = `/${path.replace(/^\/+/, '')}`

  return `${base}${cleanPath}`
}

/**
 * Canonical path builders.
 */
export const paths = {
  home: (): string => withBase('/'),
  intelligence: (): string => withBase('/intelligence'),
  humanLed: (): string => withBase('/human-led/'),
  capabilities: (): string => withBase('/capabilities/'),
  workflow: (): string => withBase('/workflow/'),
  about: (): string => withBase('/about'),
  contact: (): string => withBase('/contact'),
  thankYou: (): string => withBase('/contact/thank-you'),
  privacy: (): string => withBase('/privacy'),
  terms: (): string => withBase('/terms'),

  // Section & workflow route helpers.
  research: (): string => withBase('/intelligence#services'),
  methodology: (): string => withBase('/workflow/'),
  mcp: (): string => withBase('/intelligence#technology'),
  approach: (): string => withBase('/intelligence#capabilities'),
} as const

/**
 * Every canonical page path, excluding 404.
 */
export function allRoutes(): string[] {
  return [
    paths.home(),
    paths.intelligence(),
    paths.humanLed(),
    paths.capabilities(),
    paths.workflow(),
    paths.about(),
    paths.contact(),
    paths.privacy(),
    paths.terms(),
  ]
}

/**
 * Normalize a path into canonical form.
 */
export function normalizePath(path: string): string {
  if (typeof path !== 'string' || path.length === 0) {
    return '/'
  }

  const trimmed = path.replace(/\/+$/, '')

  return trimmed || '/'
}

/**
 * Build an absolute canonical URL.
 *
 * Handles root hosting and project-level base paths without
 * duplicating slashes or base paths.
 */
export function absoluteUrl(path: string): string | null {
  if (!hasSiteUrl || !SITE_URL) {
    return null
  }

  const normalizedPath = normalizePath(path)

  const fullPath =
    normalizedPath === '/'
      ? `${BASE_PATH}/`
      : `${BASE_PATH}${normalizedPath}`

  return new URL(fullPath, `${SITE_URL}/`).toString()
}
