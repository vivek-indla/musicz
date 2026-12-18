// Client-accessible configuration
// NEXT_PUBLIC values are statically replaced at build time
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ||
  (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');