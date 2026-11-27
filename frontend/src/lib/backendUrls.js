const DEFAULT_PRODUCTION_BACKEND = 'https://skillswap-backend-production-95cd.up.railway.app'

function cleanUrl(value) {
  return typeof value === 'string' ? value.trim().replace(/\/+$/, '') : ''
}

const configuredApiUrl = cleanUrl(import.meta.env.VITE_API_URL)
const configuredApiBase = configuredApiUrl
  ? (/\/api$/i.test(configuredApiUrl) ? configuredApiUrl : configuredApiUrl + '/api')
  : ''
const backendOrigin = configuredApiBase
  ? configuredApiBase.replace(/\/api$/i, '')
  : (import.meta.env.PROD ? DEFAULT_PRODUCTION_BACKEND : '')

export const API_BASE_URL = configuredApiBase ||
  (import.meta.env.PROD ? DEFAULT_PRODUCTION_BACKEND + '/api' : '/api')

export const SOCKET_URL = cleanUrl(import.meta.env.VITE_SOCKET_URL) ||
  backendOrigin ||
  (import.meta.env.PROD ? DEFAULT_PRODUCTION_BACKEND : 'http://localhost:5000')

export function toBackendUrl(url) {
  if (typeof url !== 'string' || !url) return url
  if (/^(?:[a-z][a-z\d+.-]*:)?\/\//i.test(url) || /^(?:data|blob):/i.test(url)) return url

  const origin = backendOrigin || (import.meta.env.PROD ? DEFAULT_PRODUCTION_BACKEND : '')
  if (!origin) return url

  return origin + '/' + url.replace(/^\/+/, '')
}
