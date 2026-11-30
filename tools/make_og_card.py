#!/usr/bin/env python3
"""Render the social card — the image every shared link shows.

The card is the most-seen asset on the site: it is what appears in a LinkedIn
post, a WhatsApp message, a Slack unfurl. It is also the easiest thing to forget,
because nothing links to it, no checker reads it, and it is a binary.

So the card is generated from the same facts and the same type as the site, and
regenerating it is one command:

    python3 tools/make_og_card.py

Chrome renders it at exactly 1200 x 630, using the site's own self-hosted
Instrument Sans and IBM Plex Mono files. It follows Signal: cool ink ground,
citron signal, hairlines, no cards, no monogram.

Standard library only.
"""

from __future__ import annotations

import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

W, H = 1200, 630

EYEBROW = "Forward Deployed Engineer / applied AI"
PLACE = "Pune, India \u00b7 IST (UTC+5:30)"
LEDE = (
    "I build backend systems for financial services: services and API contracts, "
    "relational schemas that hold under load, and the CI that gates a release."
)
METRICS = (
    ("03", "years in production"),
    ("06", "personal systems"),
    ("05", "running live"),
    ("all", "source public"),
)
FOOT = "shreyash-sharma-byte.github.io/portfolio"

# Phrases the card must never carry: retired figures, over-claims, the employer
# KPIs that came off the site, and the "a mistake is expensive" pitch.
BANNED = (
    "800+", "deployed projects", "built &amp; deployed", "mistake is expensive",
    "70,000", "policies a day",
)


def font_css(fonts: Path) -> str:
    def face(family: str, file: str, weight: str) -> str:
        return (
            "@font-face{font-family:'%s';src:url('%s') format('woff2');"
            "font-weight:%s;font-style:normal;font-display:block}"
            % (family, (fonts / file).as_uri(), weight)
        )

    return "\n".join((
        face("Instrument Sans", "instrument-sans-400-700-normal.woff2", "400 700"),
        face("IBM Plex Mono", "ibm-plex-mono-400-normal.woff2", "400"),
        face("IBM Plex Mono", "ibm-plex-mono-500-normal.woff2", "500"),
    ))


CARD = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<style>
{FONT_CSS}
html, body {{ margin: 0; padding: 0; width: {W}px; height: {H}px; }}
body {{
  box-sizing: border-box; padding: 38px 56px 30px;
  background:
    radial-gradient(900px 420px at 88% -10%, rgb(200 247 81 / .08), transparent 62%),
    #070c0e;
  color: #f2f5ef; overflow: hidden;
  font-family: "Instrument Sans", system-ui, sans-serif;
  border-top: 4px solid #c8f751;
  display: flex; flex-direction: column; justify-content: space-between;
}}
.top {{ display: flex; align-items: baseline; justify-content: space-between; gap: 24px; }}
.brand {{ font-size: 16px; font-weight: 600; letter-spacing: -.01em; }}
.brand small {{
  margin-left: 12px; font-family: "IBM Plex Mono", monospace;
  font-size: 12px; font-weight: 400; letter-spacing: .02em; color: #8c9a94;
}}
.place {{
  font-family: "IBM Plex Mono", monospace; font-size: 12px;
  letter-spacing: .02em; color: #8c9a94;
}}
.mid {{ max-width: 1010px; }}
.eyebrow {{
  display: inline-flex; align-items: center; gap: 9px;
  font-family: "IBM Plex Mono", monospace; font-size: 12px;
  font-weight: 500; letter-spacing: .12em; text-transform: uppercase; color: #8c9a94;
}}
.eyebrow::before {{ content: ""; width: 6px; height: 6px; background: #c8f751; }}
.name {{
  margin: 20px 0 0; font-size: 76px; font-weight: 600;
  letter-spacing: -.05em; line-height: .98; color: #f2f5ef;
}}
.lede {{
  margin: 18px 0 0; font-size: 21px; line-height: 1.55;
  color: #c2ccc6; max-width: 900px;
}}
.foot {{ border-top: 1px solid #334244; padding-top: 16px; }}
.metrics {{ display: flex; gap: 0; }}
.metric {{ flex: 1; border-right: 1px solid #1d292c; padding-right: 18px; }}
.metric + .metric {{ padding-left: 18px; }}
.metric:last-child {{ border-right: 0; }}
.metric b {{
  display: block; font-family: "IBM Plex Mono", monospace;
  font-size: 26px; font-weight: 500; letter-spacing: -.03em; color: #f2f5ef;
}}
.metric span {{
  display: block; margin-top: 4px; font-family: "IBM Plex Mono", monospace;
  font-size: 12px; letter-spacing: .04em; color: #8c9a94;
}}
.url {{
  display: flex; justify-content: space-between; gap: 24px;
  margin-top: 14px; font-family: "IBM Plex Mono", monospace;
  font-size: 12px; letter-spacing: .02em; color: #8c9a94;
}}
.url a {{ color: #c8f751; text-decoration: none; }}
</style></head>
<body>
  <div class="top">
    <div class="brand">Shreyash Sharma<small>Systems engineer</small></div>
    <div class="place">{PLACE}</div>
  </div>
  <div class="mid">
    <div class="eyebrow">{EYEBROW}</div>
    <div class="name">Shreyash Sharma</div>
    <p class="lede">{LEDE}</p>
  </div>
  <div class="foot">
    <div class="metrics">{METRICS_HTML}</div>
    <div class="url"><span>Open to full-time roles</span><span>{FOOT}</span></div>
  </div>
</body></html>
"""


def main() -> int:
    site = Path(sys.argv[1] if len(sys.argv) > 1 else "site").resolve()
    out = site / "assets" / "og-card.png"
    fonts = site / "assets" / "fonts"
    if not out.parent.is_dir():
        sys.exit(f"No such directory: {out.parent}")
    if not fonts.is_dir():
        sys.exit(f"No font directory: {fonts}")

    for phrase in BANNED:
        if phrase in CARD:
            sys.exit(f"Refusing to render: the card still says {phrase!r}")

    chrome = next(
        (p for name in ("google-chrome", "chromium", "chromium-browser")
         if (p := shutil.which(name))),
        None,
    )
    if not chrome:
        sys.exit("No Chrome/Chromium found; cannot render the card.")

    metrics_html = "".join(
        f'<div class="metric"><b>{n}</b><span>{label}</span></div>'
        for n, label in METRICS
    )
    html = CARD.format(FONT_CSS=font_css(fonts), W=W, H=H, EYEBROW=EYEBROW,
                       PLACE=PLACE, LEDE=LEDE, FOOT=FOOT, METRICS_HTML=metrics_html)

    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "card.html"
        page.write_text(html, encoding="utf-8")
        subprocess.run(
            [chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
             "--hide-scrollbars", f"--window-size={W},{H}",
             f"--screenshot={out}", "--virtual-time-budget=6000", page.as_uri()],
            capture_output=True, check=True,
        )

    size = out.stat().st_size
    print(f"wrote {out} ({W}x{H}, {size // 1024} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
