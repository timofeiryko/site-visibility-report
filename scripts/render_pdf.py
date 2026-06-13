#!/usr/bin/env python3
"""Render an HTML file to PDF (and optional PNG screenshot) via headless Chrome.

Usage:
  python render_pdf.py --html _pdf-source.html --pdf report.pdf [--shot assets/_qa.png]
"""
import argparse, os, subprocess, sys

try:
    sys.stdout.reconfigure(encoding="utf-8")  # Cyrillic paths (ВИТРИНЫ) break Windows cp1252 stdout
except Exception:
    pass


def find_chrome(explicit=None):
    if explicit:
        return explicit
    cands = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "google-chrome", "chromium-browser", "chromium", "chrome",
    ]
    for c in cands:
        if os.path.isfile(c):
            return c
    return "chrome"  # rely on PATH


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--html", required=True)
    ap.add_argument("--pdf")
    ap.add_argument("--shot")
    ap.add_argument("--chrome")
    ap.add_argument("--width", default="1120")
    ap.add_argument("--height", default="2600")
    a = ap.parse_args()

    chrome = find_chrome(a.chrome)
    url = "file:///" + os.path.abspath(a.html).replace("\\", "/")
    common = [chrome, "--headless", "--disable-gpu", "--hide-scrollbars"]

    if a.pdf:
        subprocess.run(common + ["--no-pdf-header-footer",
                                  "--print-to-pdf=" + os.path.abspath(a.pdf), url], check=False)
        print("pdf  ->", a.pdf)
    if a.shot:
        subprocess.run(common + ["--window-size=%s,%s" % (a.width, a.height),
                                  "--screenshot=" + os.path.abspath(a.shot), url], check=False)
        print("shot ->", a.shot)


if __name__ == "__main__":
    main()
