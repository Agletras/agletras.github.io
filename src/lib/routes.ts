/**
 * Canonical routes for the Agletras consultancy website.
 */
export function resolveSiteUrl(raw?: string): string {
  const defaultUrl = 'https://agletras.tech'
  if (!raw?.trim()) return defaultUrl
  const parsed = new URL(raw.trim())
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('SITE_URL must use HTTP or HTTPS.')
  return parsed.origin
}
export function resolveBasePath(raw?: string): string {
  const value = raw?.trim() || '/'
  return value === '/' ? '' : `/${value.replace(/^\/+|\/+$/g, '')}`
}
const nodeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
const viteEnv = import.meta.env
export const SITE_URL = resolveSiteUrl(nodeEnv?.SITE_URL || viteEnv?.SITE_URL)
export const BASE_PATH = resolveBasePath(nodeEnv?.BASE_PATH || viteEnv?.BASE_PATH)
export function withBase(path: string): string {
  if (!path || path === '/') return BASE_PATH ? `${BASE_PATH}/` : '/'
  if (path.startsWith('#')) return path
  if (path.startsWith('/#')) return `${BASE_PATH}/#${path.slice(2)}`
  return `${BASE_PATH}/${path.replace(/^\/+/, '')}`
}
export const paths = {
  home: () => withBase('/'),
  services: () => withBase('/services/'),
  pricing: () => withBase('/pricing/'),
  sampleReport: () => withBase('/sample-report/'),
  mcp: () => withBase('/agletras-mcp/'),
  methodology: () => withBase('/agletras-mcp/#workflow'),
  research: () => withBase('/services/'),
  about: () => withBase('/about/'),
  contact: () => withBase('/contact/'),
  privacy: () => withBase('/privacy/'),
  terms: () => withBase('/terms/'),
}
export function allRoutes(): string[] {
  return [paths.home(), paths.services(), paths.pricing(), paths.sampleReport(), paths.mcp(), paths.about(), paths.contact(), paths.privacy(), paths.terms()]
}
export function normalizePath(path: string): string {
  const clean = (path || '/').replace(/\/+$/, '')
  return clean || '/'
}
