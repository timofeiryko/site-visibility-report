// ============================================================================
// measure-workflow.js — Phase 2 of site-visibility-report (Claude Code Workflow tool)
// Replace the placeholders, then pass this script to the Workflow tool.
//   SITE         — homepage URL
//   PAGES        — page URLs to measure (from recon)
//   COMPETITORS  — [{name,url}] from recon
//   SCR          — path to bundled scripts/vendor (fetch_page.py, citability_scorer.py, brand_scanner.py)
//   DATA         — folder to save raw JSON evidence
// Returns structured scores + evidence for every report section. 0-100 sub-scores.
// ============================================================================
export const meta = {
  name: 'svr-measure',
  description: 'Measure a site: real SEO/GEO/AEO scores + live AI-visibility & competitor benchmarks',
  phases: [{ title: 'Measure' }, { title: 'Benchmark' }],
}

const SITE = 'https://EXAMPLE.com/'                                   // ← replace
const SCR  = 'C:/Users/Tim/Desktop/ВИТРИНЫ/site-visibility-report/scripts/vendor'  // ← bundled scripts
const DATA = './data'                                                // ← raw-evidence folder
const PAGES = [                                                      // ← from recon (money pages, blog, help, tools…)
  'https://EXAMPLE.com/', 'https://EXAMPLE.com/pricing', 'https://EXAMPLE.com/about',
]
const COMPETITORS = [                                                // ← from recon
  { name: 'Competitor A', url: 'https://a.com' }, { name: 'Competitor B', url: 'https://b.com' },
]
// 6-8 buyer-intent queries from recon's GEO probe:
const QUERIES = ['<query 1>', '<query 2>', '<query 3>', '<query 4>', '<query 5>', '<query 6>', '<query 7>']

const score = (extra) => ({ type: 'object', additionalProperties: true, properties: Object.assign({
  score: { type: 'number' }, grade: { type: 'string' }, summary: { type: 'string' },
  findings: { type: 'array', items: { type: 'object', additionalProperties: true } },
  issues: { type: 'array', items: { type: 'object', additionalProperties: true } },
  strengths: { type: 'array', items: { type: 'string' } },
}, extra || {}) })

phase('Measure')

const [tech, schemaAeo, content, geoBrand, cwv, aiViz, competitors] = await parallel([

  () => agent(`MEASURE on-page + technical SEO for ${SITE}. Run: python ${SCR}/fetch_page.py <url> <mode> (modes: page/robots/llms/sitemap; prints JSON). Save mode 'page' for each of ${PAGES.join(' , ')} to ${DATA}/<slug>.json, and robots/llms/sitemap for the homepage. From the data compute: a per-page table (url, type, title+len, meta description + DUPLICATE flag, single H1?, words, JSON-LD @types, canonical, og:image, alt coverage, issues); a Technical SEO score 0-100 (crawlability, indexability, HTTPS/security headers, URL, viewport, SSR, redirects); an On-Page score 0-100 (title quality+uniqueness, meta uniqueness, headings, internal links, OG, alt); the 14-bot AI-crawler matrix + access score; llms.txt status+score; sitemap URL count. VERIFY every claim from the data. Return structured JSON.`,
    { label: 'measure:tech+onpage', phase: 'Measure', schema: { type: 'object', additionalProperties: true, properties: {
      pages: { type: 'array', items: { type: 'object', additionalProperties: true } }, technical: score(), onPage: score(),
      crawlerAccess: { type: 'object', additionalProperties: true }, llmsTxt: { type: 'object', additionalProperties: true }, sitemapCount: { type: 'number' } }, required: ['technical', 'onPage'] } }),

  () => agent(`MEASURE structured-data (Schema) and AEO for ${SITE}. Use fetch_page.py 'page' (or read ${DATA}/<slug>.json) for ${PAGES.join(' , ')}; inventory JSON-LD @types per page, flag invalid/incomplete, identify GAPS (commercial pages missing Product/Offer/FAQ; help missing FAQPage/HowTo). Score Schema 0-100. AEO: featured-snippet eligibility (40-60-word answers under question headings), FAQ/HowTo/Speakable presence, question-style H2/H3, comparison tables/lists, voice readiness. Score AEO 0-100 AND a 1-10 AEO dimension. Return structured.`,
    { label: 'measure:schema+aeo', phase: 'Measure', schema: { type: 'object', additionalProperties: true, properties: { schema: score({ inventory: { type: 'array', items: { type: 'object', additionalProperties: true } }, gaps: { type: 'array', items: { type: 'string' } } }), aeo: score({ score10: { type: 'number' } }) }, required: ['schema', 'aeo'] } }),

  () => agent(`MEASURE content quality / E-E-A-T and AI citability for ${SITE}. Read python ${SCR}/citability_scorer.py --help for its CLI, then score citability for the homepage + a money page + a blog/guide page (use fetch_page.py <url> blocks for heading-segmented blocks). Capture per-page citability score + strongest/weakest passages. E-E-A-T: named human authors w/ credentials? About page + legal entity transparency? contact? trust signals? Organization schema sameAs? factual density? Score Content/E-E-A-T 0-100. Return structured.`,
    { label: 'measure:content+citability', phase: 'Measure', schema: { type: 'object', additionalProperties: true, properties: { citability: score({ perPage: { type: 'array', items: { type: 'object', additionalProperties: true } } }), content: score() }, required: ['citability', 'content'] } }),

  () => agent(`MEASURE earned brand authority and AI-platform readiness for the brand behind ${SITE}. Verify with WebSearch/WebFetch (and python ${SCR}/brand_scanner.py "<brand>" for Wikipedia/Wikidata): Wikipedia/Wikidata entity? Trustpilot profile? Reddit? app stores? YouTube? third-party 'best <category>' listicles? LinkedIn/Crunchbase? ALSO check a bare brand search for stale-index / prior-tenant / name-collision problems. Score Brand Authority 0-100. Platform: score 0-100 readiness for Google AI Overviews, ChatGPT Search, Perplexity, Gemini, Bing Copilot (retrievability vs earned citations) + combined. Return structured.`,
    { label: 'measure:brand+platform', phase: 'Measure', schema: { type: 'object', additionalProperties: true, properties: { brandAuthority: score({ presence: { type: 'array', items: { type: 'object', additionalProperties: true } }, staleIndex: { type: 'object', additionalProperties: true } }), platform: { type: 'object', additionalProperties: true } }, required: ['brandAuthority', 'platform'] } }),

  () => agent(`MEASURE Core Web Vitals for ${SITE} via the free keyless Google PageSpeed Insights API. For the homepage + a money page, strategy mobile and desktop, GET https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=<enc>&strategy=<s>&category=performance&category=seo&category=accessibility&category=best-practices . Parse lighthouseResult.categories.*.score (x100) and loadingExperience.metrics (LCP/INP/CLS). The keyless pool may 429 — retry up to 2x with ~20s backoff; if still blocked, return available:false with a note to provision a FREE PSI API key. Return structured.`,
    { label: 'measure:cwv', phase: 'Measure', schema: { type: 'object', additionalProperties: true, properties: { available: { type: 'boolean' }, note: { type: 'string' }, results: { type: 'array', items: { type: 'object', additionalProperties: true } } }, required: ['available'] } }),

  () => agent(`Run a LIVE AI-visibility benchmark for the brand behind ${SITE} via WebSearch. For EACH query in ${JSON.stringify(QUERIES)}: does the brand get MENTIONED? is its domain CITED? which competitor brands & sources DOMINATE? Include one bare-brand query to catch stale-index / name confusion. Compute mention-rate, citation-rate, and a share-of-voice table (brand -> # queries it appears in). Give a 1-line verdict. Return structured.`,
    { label: 'benchmark:ai-visibility', phase: 'Benchmark', schema: { type: 'object', additionalProperties: true, properties: { queries: { type: 'array', items: { type: 'object', additionalProperties: true } }, aggregates: { type: 'object', additionalProperties: true }, verdict: { type: 'string' } }, required: ['queries', 'aggregates', 'verdict'] } }),

  () => agent(`Build a COMPETITOR benchmark matrix vs ${SITE}. Competitors: ${JSON.stringify(COMPETITORS)}. For EACH (and for the subject), use python ${SCR}/fetch_page.py <home> llms / page / sitemap to check: has /llms.txt? homepage JSON-LD @types? sitemap URL count? robots AI-crawler posture? Then WebSearch each for Wikipedia presence, Trustpilot rating, and rough AI-visibility ('best <category>' answers). Build the matrix and explicitly list the subject's GAPS (where competitors lead) and ADVANTAGES. Note where a competitor's schema is understated due to bot-protection. Return structured.`,
    { label: 'benchmark:competitors', phase: 'Benchmark', schema: { type: 'object', additionalProperties: true, properties: { rows: { type: 'array', items: { type: 'object', additionalProperties: true } }, gaps: { type: 'array', items: { type: 'string' } }, advantages: { type: 'array', items: { type: 'string' } } }, required: ['rows'] } }),
])

return { tech, schemaAeo, content, geoBrand, cwv, aiViz, competitors }
