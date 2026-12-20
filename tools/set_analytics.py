#!/usr/bin/env python3
"""Stamp (or remove) the Umami tracking snippet on every page.

The portfolio is a static site with no build step, so the tracker has to live in
every page's <head>. This tool writes the same snippet everywhere and can remove
it again; re-running with a new host or website id rewrites the old one.

The tracking origin is the self-hosted Umami dashboard's Tailscale Funnel
address. The website id and the site domain are both stamped into the snippet;
the domain is derived from each site's canonical tag so a future address change
only needs `set_site_url.py` followed by this tool.

Usage:
    python3 tools/set_analytics.py https://host.example <website-id> [site-dir]
    python3 tools/set_analytics.py --clear [site-dir]
    python3 tools/set_analytics.py <host> <website-id> --check [site-dir]

Standard library only.
"""

from __future__ import annotations

import re
import sys
import urllib.parse
import uuid
from pathlib import Path

START = "    <!-- analytics:start -->"
END = "    <!-- analytics:end -->"
BLOCK_RE = re.compile(r"[ \t]*<!-- analytics:start -->.*?<!-- analytics:end -->\n?", re.S)
CANONICAL_RE = re.compile(r"<link\b[^>]*>", re.S)
HREF_RE = re.compile(r'href="([^"]+)"')


def pages(site: Path) -> list[str]:
    found = sorted(p.name for p in site.glob("*.html"))
    return ["index.html"] + [p for p in found if p != "index.html"]


def site_domain(site: Path) -> str:
    for page in pages(site):
        src = (site / page).read_text(encoding="utf-8")
        for tag in CANONICAL_RE.finditer(src):
            if 'rel="canonical"' not in tag.group(0):
                continue
            m = HREF_RE.search(tag.group(0))
            if not m:
                continue
            host = urllib.parse.urlsplit(m.group(1)).hostname
            if host:
                return host
    sys.exit("No canonical tag found; run tools/set_site_url.py first.")


def block(script_url: str, website_id: str, domain: str) -> str:
    return (
        f"{START}\n"
        "    <script>\n"
        "      (function () {\n"
        "        try {\n"
        '          var mode = new URLSearchParams(location.search).get("analytics");\n'
        '          if (mode === "off") localStorage.setItem("umami.disabled", "1");\n'
        '          if (mode === "on") localStorage.removeItem("umami.disabled");\n'
        "        } catch (e) {}\n"
        "      })();\n"
        "    </script>\n"
        "    <script\n"
        '      defer=""\n'
        f'      src="{script_url}"\n'
        f'      data-website-id="{website_id}"\n'
        f'      data-domains="{domain}"\n'
        '      data-exclude-search="true"\n'
        '      data-exclude-hash="true"\n'
        '      data-do-not-track="true"\n'
        "    ></script>\n"
        '    <script defer="" src="assets/analytics.js"></script>\n'
        f"{END}\n"
    )


def stamp(src: str, snippet: str | None) -> tuple[str, bool]:
    stripped = BLOCK_RE.sub("", src)
    if snippet is None:
        return stripped, stripped != src
    if "</head>" not in stripped:
        raise ValueError("page has no </head>")
    new = stripped.replace("  </head>", snippet + "  </head>", 1)
    if new == stripped:
        raise ValueError("could not find the head indentation to insert before </head>")
    return new, new != src


def main() -> int:
    args = [a for a in sys.argv[1:] if not a.startswith("-")]
    flags = {a for a in sys.argv[1:] if a.startswith("-")}
    check = "--check" in flags
    clear = "--clear" in flags

    if clear:
        snippet = None
        site = Path(args[0] if args else "site").resolve()
    else:
        if len(args) < 2:
            sys.exit(__doc__)
        host = args[0].rstrip("/")
        if not host.startswith(("http://", "https://")):
            host = "https://" + host
        script_url = host + "/script.js"
        website_id = args[1]
        try:
            uuid.UUID(website_id)
        except ValueError:
            sys.exit(f"Website id is not a UUID: {website_id!r}")
        site = Path(args[2] if len(args) > 2 else "site").resolve()
        if not site.is_dir():
            sys.exit(f"Not a directory: {site}")
        domain = site_domain(site)
        snippet = block(script_url, website_id, domain)

    if not site.is_dir():
        sys.exit(f"Not a directory: {site}")

    all_pages = pages(site)
    changed = 0
    for page in all_pages:
        path = site / page
        if not path.exists():
            sys.exit(f"Missing page: {path}")
        src = original = path.read_text(encoding="utf-8")
        try:
            src, did_change = stamp(src, snippet)
        except ValueError as exc:
            sys.exit(f"{page}: {exc}")
        if did_change and not check:
            path.write_text(src, encoding="utf-8")
        if did_change:
            changed += 1
        print(f"  {page:32} {'would change' if check and did_change else ('changed' if did_change else 'ok')}")

    verb = "would update" if check else "updated"
    what = "removed" if clear else f"set to {host}"
    print(f"\n{changed}/{len(all_pages)} pages {verb} — analytics {what}.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
