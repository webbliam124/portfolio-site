// Pre-renders every page of the site into dist/ after `vite build`.
//
// Why: the site is a React app, so without this every address returns an empty
// <div id="root"> and the same title. Google renders JavaScript slowly and AI
// assistants (ChatGPT, Claude, Perplexity) mostly do not run it at all, so they saw
// no text. Each page is now written as full HTML with its own title, description,
// canonical link and structured data, and React takes it over in the browser.
//
// Cloudflare Pages serves dist/about.html at /about (no trailing slash), which keeps
// every address exactly as it was. There is no 404.html, so Pages keeps its
// single-page-app fallback for any other address.
//
// Also writes dist/sitemap.xml and dist/llms.txt from the same page list.

import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')
const SITE = 'https://aandk.co.za'

const { render, routes, business, upholsteryServices, blindsServices } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
)

const template = readFileSync(join(dist, 'index.html'), 'utf-8')
const HEAD_BLOCK = /<!--page-head:start[\s\S]*?<!--page-head:end-->/
const BODY_MARK = '<!--page-body-->'
if (!HEAD_BLOCK.test(template) || !template.includes(BODY_MARK)) {
  throw new Error('index.html is missing the page-head or page-body markers')
}

function outFile(path) {
  return path === '/' ? join(dist, 'index.html') : join(dist, `${path.slice(1)}.html`)
}

const problems = []
for (const route of routes) {
  const { html, head } = render(route.path)
  if (!head.includes('<title')) problems.push(`${route.path}: no <title>`)
  if (!head.includes(`href="${SITE}${route.path}"`)) {
    problems.push(`${route.path}: canonical does not match the address`)
  }
  if (html.includes('Service Not Found')) problems.push(`${route.path}: rendered the not-found page`)
  const page = template.replace(HEAD_BLOCK, head).replace(BODY_MARK, html)
  const file = outFile(route.path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page)
}
if (problems.length) {
  throw new Error(`Pre-render problems:\n  ${problems.join('\n  ')}`)
}

// The server bundle is only needed during the build.
rmSync(ssrDir, { recursive: true, force: true })

// sitemap.xml
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Johannesburg' })
const priority = (p) => (p === '/' ? '1.0' : p.split('/').length === 2 ? '0.9' : '0.8')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${SITE}${r.path === '/' ? '/' : r.path}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority(r.path)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`
writeFileSync(join(dist, 'sitemap.xml'), sitemap)

// llms.txt: a plain-text summary for AI assistants (https://llmstxt.org)
const a = business.address
const hours = business.openingHoursSpecification
  .map((h) => `${h.dayOfWeek[0]} to ${h.dayOfWeek[h.dayOfWeek.length - 1]}, ${h.opens} to ${h.closes}`)
  .join('; ')
const serviceLines = (list, section) =>
  list.map((s) => `- [${s.name}](${SITE}/${section}/${s.id}): ${s.shortDesc}`).join('\n')
const llms = `# ${business.name}

> ${business.description}

A and K Blinds makes blinds and does upholstery in its own workshop at ${a.streetAddress}, ${a.addressLocality}, ${a.addressRegion}, South Africa. It was founded by ${business.founder.name}. Customers can visit the showroom, phone, WhatsApp or send an enquiry for a free quote.

## Contact

- Showroom and workshop: ${a.streetAddress}, ${a.addressLocality}, ${a.addressRegion}, South Africa
- Phone: 011 955 4085 (+27 11 955 4085)
- WhatsApp: 082 859 2123 (+27 82 859 2123)
- Email: ${business.email}
- Hours: ${hours}. Walk-ins welcome.
- Google Maps: ${business.hasMap}
- Free quotes: ${SITE}/contact

## Blinds

${serviceLines(blindsServices, 'blinds')}

## Upholstery

${serviceLines(upholsteryServices, 'upholstery')}

## About

- [About A and K Blinds](${SITE}/about): who we are and the team
- [Gallery](${SITE}/gallery): photos of completed upholstery and blinds work
- [Contact](${SITE}/contact): address, map, hours and the enquiry form
`
writeFileSync(join(dist, 'llms.txt'), llms)

console.log(`Pre-rendered ${routes.length} pages, sitemap.xml and llms.txt`)
