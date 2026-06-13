# prompts/ — measurement orchestration

These are the **multi-agent prompts** that drive the measurement phase, written for Claude Code's
**Workflow** tool (the `agent()` / `parallel()` / `phase()` API). They are the reproducible heart of
the audit — the same prompts that produced the reference report.

| File | What it does |
|---|---|
| `recon-workflow.js` | Profiles the target site, auto-discovers competitors, runs a quick GEO-visibility probe, and proposes the benchmark query set. |
| `measure-workflow.js` | 7 parallel agents that **measure** the site: technical+on-page, schema+AEO, content+citability, brand-authority+platform, Core Web Vitals, the live AI-visibility benchmark, and the competitor matrix. Returns structured JSON for the report. |

## How to run
1. Replace the placeholders at the top of each file: `SITE`, `PAGES` (the page list from recon),
   `COMPETITORS`, and `GEO_SCRIPTS` (path to the bundled `scripts/vendor/` or geo-seo-claude scripts).
2. Pass the script to the **Workflow** tool. Results arrive as structured data you feed into the report
   template (see `../templates/STRUCTURE.md`).

## No Workflow tool?
The `agent()` blocks are self-contained prompts — you can run each one as an individual sub-agent (or by
hand) and collect the JSON yourself. The schemas in each `agent(..., {schema})` define the exact shape the
report expects.

> Honesty rule baked into the prompts: **re-derive every claim from the measured data; if two probes
> disagree, trust the direct script output and drop the false claim.**
