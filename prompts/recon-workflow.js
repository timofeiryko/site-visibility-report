// ============================================================================
// recon-workflow.js — Phase 1 of site-visibility-report (Claude Code Workflow tool)
// Replace the placeholders, then pass this script to the Workflow tool.
//   SITE        — target homepage URL
// Output: a site profile, a competitor list, and a GEO-visibility probe with a
// proposed benchmark query set. Feed PAGES + COMPETITORS into measure-workflow.js.
// ============================================================================
export const meta = {
  name: 'svr-recon',
  description: 'Recon a site: profile, auto-discover competitors, quick GEO-visibility probe + benchmark queries',
  phases: [{ title: 'Recon', detail: 'profile + competitors + GEO probe' }],
}

const SITE = 'https://EXAMPLE.com/'   // ← replace

phase('Recon')

const profileSchema = {
  type: 'object', additionalProperties: true,
  properties: {
    product: { type: 'string' }, category: { type: 'string' }, audience: { type: 'string' }, valueProp: { type: 'string' },
    languages: { type: 'array', items: { type: 'string' } },
    keyPages: { type: 'array', items: { type: 'object', additionalProperties: true, properties: { url: { type: 'string' }, purpose: { type: 'string' } } } },
    onPageSeo: { type: 'object', additionalProperties: true },
    techStack: { type: 'array', items: { type: 'string' } },
    notableIssues: { type: 'array', items: { type: 'string' } },
  }, required: ['product', 'category', 'audience'],
}
const competitorsSchema = {
  type: 'object', additionalProperties: true,
  properties: { category: { type: 'string' },
    competitors: { type: 'array', items: { type: 'object', additionalProperties: true,
      properties: { name: { type: 'string' }, url: { type: 'string' }, segment: { type: 'string' }, why: { type: 'string' } } } } },
  required: ['competitors'],
}

const [profile, competitors, geoProbe] = await parallel([
  () => agent(`Profile ${SITE} for an SEO/GEO audit. Use WebFetch on the homepage and 4-6 key pages, plus /robots.txt, /sitemap.xml, /llms.txt (note if any 404). Identify product, category, audience, value prop, languages, the MONEY pages, the content systems (blog/help/catalog), tech stack, and on-page SEO signals (title/meta/H1/JSON-LD types/canonical/hreflang/OG). List the page list a full audit should measure and flag obvious issues. Return structured.`,
    { label: 'profile', phase: 'Recon', schema: profileSchema }),

  () => agent(`Identify 4-8 real competitors of ${SITE}. First understand what it sells (fetch the homepage), then WebSearch the category. Prioritize well-known / high-traffic brands (they double as the GEO/SEO benchmark set). Return name, url, segment, and one-line reason each, plus the precise product-category label(s).`,
    { label: 'competitors', phase: 'Recon', schema: competitorsSchema }),

  () => agent(`Quick GEO / AI-visibility probe for the brand behind ${SITE}. Using WebSearch: (1) does the brand surface for 3-4 category buyer queries? (2) does a bare brand search recognize it, or is there stale-index / name-collision confusion? (3) any third-party presence LLMs would cite (Trustpilot, Reddit, review listicles, Wikipedia)? (4) confirm llms.txt. Summarize current AI-visibility (none/low/medium/high) WITH evidence, and propose the 6-8 buyer-intent benchmark queries to score in the full report. Return concise markdown.`,
    { label: 'geo-probe', phase: 'Recon' }),
])

return { profile, competitors, geoProbe }
