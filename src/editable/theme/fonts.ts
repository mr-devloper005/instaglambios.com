import { Roboto } from 'next/font/google'

// Self-hosted at build time, so it works under the site's Content-Security-Policy
// (stylesheets from fonts.googleapis.com are blocked by it).
export const siteFont = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
})
