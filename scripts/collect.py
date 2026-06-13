#!/usr/bin/env python3
"""Collect raw SEO/GEO signals for a site into ./data/*.json using geo-seo-claude's fetch_page.py.

Usage:
  python collect.py --domain https://example.com --scripts-dir <geo-seo-claude/scripts> \
        --pages "/,/about,/pricing,/blog" --out ./data
"""
import argparse, json, os, sys

try:
    sys.stdout.reconfigure(encoding="utf-8")  # Cyrillic paths (ВИТРИНЫ) break Windows cp1252 stdout
except Exception:
    pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--domain", required=True)
    ap.add_argument("--pages", default="/", help="comma-separated paths")
    ap.add_argument("--scripts-dir", default=os.environ.get("GEO_SCRIPTS", ""),
                    help="override path to fetch_page.py dir (default: bundled scripts/vendor/; or set GEO_SCRIPTS)")
    ap.add_argument("--out", default="./data")
    a = ap.parse_args()

    # Prefer the bundled vendor copy; fall back to --scripts-dir / GEO_SCRIPTS.
    here = os.path.dirname(os.path.abspath(__file__))
    search = [d for d in (os.path.join(here, "vendor"), a.scripts_dir)
              if d and os.path.isfile(os.path.join(d, "fetch_page.py"))]
    if not search:
        sys.exit("ERROR: fetch_page.py not found. It ships in scripts/vendor/; "
                 "or pass --scripts-dir <geo-seo-claude/scripts> / set GEO_SCRIPTS.")
    sys.path.insert(0, search[0])
    import fetch_page as fp  # noqa

    os.makedirs(a.out, exist_ok=True)
    base = a.domain.rstrip("/")

    def save(name, obj):
        with open(os.path.join(a.out, name + ".json"), "w", encoding="utf-8") as f:
            json.dump(obj, f, indent=2, default=str, ensure_ascii=False)

    for p in [x.strip() for x in a.pages.split(",") if x.strip()]:
        url = base + "/" if p == "/" else base + (p if p.startswith("/") else "/" + p)
        slug = (p.strip("/").split("/")[-1] or "home")
        print("page ", url)
        save("page_" + slug, fp.fetch_page(url))

    print("robots"); save("robots", fp.fetch_robots_txt(base))
    print("llms");   save("llms", fp.fetch_llms_txt(base))
    print("sitemap")
    pages = fp.crawl_sitemap(base, max_pages=50)
    save("sitemap", {"count": len(pages), "pages": pages})
    print("done ->", os.path.abspath(a.out))


if __name__ == "__main__":
    main()
