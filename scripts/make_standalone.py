#!/usr/bin/env python3
"""Make a single self-contained HTML: inline <link rel=stylesheet> CSS and local <img> assets (base64).

Usage:
  python make_standalone.py --html report.html [--out report.standalone.html]
"""
import argparse, base64, mimetypes, os, re, sys

try:
    sys.stdout.reconfigure(encoding="utf-8")  # Cyrillic paths (ВИТРИНЫ) break Windows cp1252 stdout
except Exception:
    pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", required=True)
    ap.add_argument("--out")
    a = ap.parse_args()

    root = os.path.dirname(os.path.abspath(a.html))
    with open(a.html, encoding="utf-8") as f:
        html = f.read()

    # 1) inline stylesheet <link> tags
    def repl_link(m):
        tag = m.group(0)
        if "stylesheet" not in tag.lower():
            return tag
        href = re.search(r'href=["\']([^"\']+)["\']', tag)
        if not href:
            return tag
        path = os.path.join(root, href.group(1))
        if os.path.isfile(path):
            with open(path, encoding="utf-8") as cf:
                return "<style>\n" + cf.read() + "\n</style>"
        return tag
    html = re.sub(r"<link\b[^>]*>", repl_link, html, flags=re.I)

    # 2) inline local <img src> as data URIs
    def repl_img(m):
        pre, src, post = m.group(1), m.group(2), m.group(3)
        if src.startswith("data:") or src.startswith("http"):
            return m.group(0)
        path = os.path.join(root, src)
        if os.path.isfile(path):
            mime = mimetypes.guess_type(path)[0] or "image/png"
            with open(path, "rb") as imf:
                b64 = base64.b64encode(imf.read()).decode()
            return pre + "data:" + mime + ";base64," + b64 + post
        return m.group(0)
    html = re.sub(r'(<img[^>]*\bsrc=["\'])([^"\']+)(["\'])', repl_img, html, flags=re.I)

    out = a.out or (os.path.splitext(a.html)[0] + ".standalone.html")
    with open(out, "w", encoding="utf-8") as f:
        f.write(html)
    print("wrote", out, "(%d KB)" % round(os.path.getsize(out) / 1024))


if __name__ == "__main__":
    main()
