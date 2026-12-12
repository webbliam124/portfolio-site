// Build-time renderer. scripts/prerender.mjs calls render() once per page and writes
// the HTML into dist/, so search engines and AI assistants get the full page text
// without running JavaScript. Not used in the browser.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import App from './App.jsx'
import { upholsteryServices, blindsServices } from './data/services'
import { localBusinessSchema } from './data/schema'

// Every page on the site. Service pages come from the same data the menus use,
// so a new service is pre-rendered and listed in the sitemap automatically.
export const routes = [
  { path: '/', name: 'Home' },
  { path: '/upholstery', name: 'Upholstery services' },
  ...upholsteryServices.map((s) => ({ path: `/upholstery/${s.id}`, name: s.name, summary: s.shortDesc })),
  { path: '/blinds', name: 'Blinds' },
  ...blindsServices.map((s) => ({ path: `/blinds/${s.id}`, name: s.name, summary: s.shortDesc })),
  { path: '/gallery', name: 'Gallery of completed work' },
  { path: '/about', name: 'About A and K Blinds' },
  { path: '/contact', name: 'Contact and free quotes' },
]

export const business = localBusinessSchema
export { upholsteryServices, blindsServices }

export function render(url) {
  const helmetContext = {}
  const html = renderToString(
    <StrictMode>
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HelmetProvider>
    </StrictMode>
  )
  const { helmet } = helmetContext
  const head = helmet
    ? [helmet.title, helmet.meta, helmet.link, helmet.script].map((part) => part.toString()).join('\n    ')
    : ''
  return { html, head }
}
