# Report structure contract

Two deliverables, one dataset. Keep section order; drop a section only if a site genuinely has no signal for it (say so).

## A. Flagship HTML — 12 sections
| # | Section | Data source | Key components |
|---|---|---|---|
| 0 | **Cover** | meta + 3 dimension scores + verdict | screenshot, 4 `sCard`, `verdict` box |
| 1 | **Краткое резюме / Executive Summary** | top findings | two `card`s (strengths / risks), scorecard `tbl`, top `callout` |
| 2 | **Панель оценок / Scorecard** | all sub-scores | 10× `gauge` rings + GEO **split** `meter`s (infra vs authority) + CWV note |
| 3 | **Профиль и карта обхода** | recon + sitemap | `kpi` row + pages `tbl` (url, type, words, schema, note) |
| 4 | **SEO — находимость** | technical + on-page | two `card`s + severity `callout`s incl. **indexation/stale-index** |
| 5 | **GEO — генеративные движки** | crawler/llms/schema/content/brand/platform | 3 `card`s + E-E-A-T vs Authority + per-platform `tbl` |
| 6 | **AEO — ответы и голос** | snippet/FAQ/HowTo/Speakable | two `card`s + `callout` |
| 7 | **🔬 Бенчмарк AI-видимости** | live benchmark | `kpi` (mention/citation %), per-query `tbl`, share-of-voice `bars`, opportunity card |
| 8 | **Конкуренты** | competitor matrix | comparison `tbl` + gaps/advantages `card`s |
| 9 | **План действий** | ranked issues | priority `tbl` (Priority/Action/Dim/Effort/Impact) + 30-day `grid4` roadmap |
| 10 | **Что работает** | strengths | `callout win` grid |
| 11 | **Приложение** | methodology | tools used, honesty caveats, glossary |

Score → pill/gauge colour: ≥75 green · 45–74 amber · <45 red. Cover dimension class: ≥8 good · 5–7 warn · ≤4 bad.

## B. PDF — 9 sections (SEO-GEO-AEO format)
Navy full-bleed cover (3 colour-coded score cells, 1–10) → Exec Summary (light-blue box + scores table, Combined X/30)
→ Pages Audited → SEO Analysis (Technical On-Page · Content · Structured Data; Signal|Finding|Status) → GEO Analysis
(E-E-A-T · Content for AI Synthesis · Technical GEO) → AEO Analysis (Snippet · Structured Answers · Voice) → Priority
Recommendations (5-col matrix) → What's Working Well (green box) → Glossary. Status cells: green Хорошо / amber Внимание /
red Нет·Критично. Use `-webkit-print-color-adjust:exact` so fills render. See `_pdf-source.html` of any built report.

## Scoring rubric (0–100 sub-scores)
- **Technical**: crawlability, indexability, HTTPS+security headers, URL, mobile/viewport, SSR, redirects.
- **On-Page**: title quality+uniqueness, meta uniqueness, heading hierarchy, internal linking, OG, alt.
- **Schema**: coverage + validity per page; commercial pages need Product/Offer/FAQ; Org sameAs/contactPoint.
- **Content / E-E-A-T**: human author bylines, legal-entity transparency, contact, trust signals, factual density.
- **Citability**: 5-factor (answer-block 30 / self-containment 25 / structure 20 / stat-density 15 / uniqueness 10); optimal passage 134–167 words.
- **Crawler Access**: 14 AI bots allowed/blocked (robots.txt).
- **llms.txt**: completeness + accuracy + usefulness; llms-full.txt; data consistency.
- **Brand Authority**: Wikipedia/Wikidata, Trustpilot, Reddit, listicles, LinkedIn/Crunchbase, YouTube, name-collision/stale-index.
- **AEO**: featured-snippet eligibility (40–60w answers under question headings), FAQ/HowTo/Speakable, tables/lists, voice.
- **Platform**: per-engine readiness (AIO/ChatGPT/Perplexity/Gemini/Copilot) from retrievability vs earned citations.
