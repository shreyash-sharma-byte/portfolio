# Portfolio — working folder

This folder is the starting point for building a personal portfolio site around
six working projects. It holds documentation and screenshots only — **no project
source code** (the projects live in their own repositories; see §"The projects").
It sits beside the original project folders and does not modify any of them.

## If you are an agent about to build the portfolio

**Read `portfolio-brief.md` first — it is the brief, and it is self-contained.**
It carries the positioning, the design rules, the project write-ups with
verified metrics, the live demo credentials, the accuracy guardrails (what must
*not* be claimed), and the commands to verify every number in it.

Two rules from it, repeated here because they matter most:

1. **Do not invent features or metrics.** If a number is not in the brief, it does
   not go on the page.
2. **Architecture first.** Every project page leads with how the system is built —
   topology, real request flow, decisions — before any feature list.

## What is in here

| Path | What it is |
|---|---|
| `portfolio-brief.md` | The build brief. Start here. |
| `docs/front-page-design-spec.md` | The written standard for the pre-login landing screens: page skeleton, prohibitions, per-app design tokens. |
| `docs/keycloak-consolidation.md` | Identity-provider consolidation, per-realm origins, and the login-page work (including why the credentials panels need a template override). |
| `docs/jvm-tuning.md` | JVM memory model, every flag set and why, how to measure, and the traps in reading the numbers. |
| `docs/consolidation-plan.md` | Shared-infrastructure plan, with the honest measured results (including one that contradicted the estimate). |
| `screenshots/` | 27 images captured from the **live deployments**, at desktop (1280px) and phone (390px) width. |
| `site/` | The deployed site: ten hand-written pages (including a 404), one stylesheet, one tiny theme script, self-hosted fonts, no build step. |

## Screenshots: what the names mean

| Pattern | What it shows |
|---|---|
| `landing-<app>-1280.png` / `-390.png` | The pre-login front door of each of the five apps, desktop and phone. |
| `demo-claims-*.png`, `demo-workflow-*.png` | The Keycloak sign-in pages with their demo-accounts panels. |
| `demo-banking-*.png` | The banking app's own Angular sign-in page. |
| `wfacc-1280_*.png`, `wfacc-390_*.png` | The workflow app signed in (dashboard, instances). |
| `bk-final-390_*.png` | The banking app signed in (dashboard, transfer, history). |
| `wf_landing_390.png` | The workflow landing page, phone width. |

Better demo media exists **inside the project repositories** — most notably the
claims project's 59-page visual demo PDF (45 screenshots) at
`demo/OpenClaimFlow-Complete-Demo.pdf`. Prefer those for anything prominent; the
brief's §9.2 lists what each repo offers.

## The projects

All public repos are under https://github.com/shreyash-sharma-byte

| Project | Repo | Live |
|---|---|---|
| OpenClaimFlow (insurance claims) | `ai-assisted-claim-processing-system` | Keycloak login |
| Enterprise Workflow Management System | `workflow-management-system` | Keycloak login |
| Banking Microservices Platform | `banking-microservices` + [`banking-ui`](https://github.com/shreyash-sharma-byte/banking-ui) (client) | own JWT login |
| Living Codebase Cartographer | `living-codebase-cartographer` | no login (static) |
| ClaimShield AI | `claimshield-ai` | no login (soft quota) |
| Michiru (invoice automation) | `michiru-invoice-api` + `michiru-dashboard` | not hosted (API complete) |

The banking frontend has its own repository as well:
[`banking-ui`](https://github.com/shreyash-sharma-byte/banking-ui) — link it
for the client, and `banking-microservices` for the platform.

## Where it stands

1. **The site is live.** It deploys from `site/` to GitHub Pages on every push to
   `main` — <https://shreyash-sharma-byte.github.io/portfolio/>. The deployed
   content matches the working tree.
2. **The live demos are stable.** Each app owns its own Tailscale Funnel hostname
   (`shreyash-*.tailae7ebb.ts.net`), so links do not rotate. Verify them with
   `python3 tools/check_demos.py`; read the current addresses from
   `tools/live_urls.json`.
3. **Canonical tags are stamped.** `tools/set_site_url.py` was run for
   <https://shreyash-sharma-byte.github.io/portfolio>: every page carries an
   absolute `og:image` and `rel="canonical"`, and `sitemap.xml` and `robots.txt`
   are written. If the hostname changes, re-run the same command with the new
   base; one command updates all ten pages.

## The design system

The site is **The Register**: a dark, ruled engineering record, with a light
daylight mode. The local structure and copy are untouched; the design is a dark
ground with one ember signal by default, a 64ch reading column and an evidence
margin to its right, hairlines instead of boxes, and no cards. The header toggle
switches to the light Register, which keeps the same grid, type and plates on
warm parchment with terracotta and moss. A short ember registration mark opens
each section rule, and a quiet folio number sits in the evidence margin.

- **Ground (dark):** `#0b0e0d`, over a short top gradient from `#0d1210` and a
  faint ember wash. Body text `#c5cbc2` at 17px/1.7 (11.7:1), headings
  `#ecebe2` (16.2:1), muted metadata `#98a298` (7.4:1). One accent: ember
  `#ff7a4d` (7.5:1) for primary actions, section marks and the current page,
  with `#140a06` on the accent — never white. Live status is lime `#b3e37e`
  (13.1:1); limitations use `#efc26d` (11.6:1). Hairlines `#242b27` /
  `#3a443d`; controls `#5c6b61` (3.5:1 against the ground).
- **Light mode:** parchment `#f1e9da`, lifted at the top toward `#f5efe3`;
  surface and evidence wells `#f7f1e4`; ink headings `#1b1811` (14.7:1), body
  `#3c372b` (9.8:1), muted metadata `#665e4e` (5.3:1). Terracotta `#a33d17`
  (5.4:1) for primary actions and marks, cream `#fdf7ea` on the accent
  (6.1:1), moss `#3a6a37` (5.3:1) for live, ochre `#7c5009` (5.8:1) for
  limitations, warm hairlines `#dcd0ba` / `#c4b496`, controls `#8f8168`
  (3.2:1). The reading column, evidence margin, plates and topology plates are
  identical; only the palette changes.
- **Type:** Inter for prose, JetBrains Mono for facts only — numbers, dates,
  ports, versions, `file:line`, table headers. Nothing below 12px. Hero name
  56px, page title 44px, section title 30px, project title 24px, body 17px.
  Headings are set tight; labels are tracked mono.
- **Layout:** 1120px container. Prose is capped at 64ch and never crosses into
  the evidence margin, where the profile facts, project plates, per-role stacks,
  contents folios and wide technical evidence sit. Sections are separated by
  rules, not bands; the project rows stay open.
- **No cards:** project entries are open rows; skills, impact, built work and
  education are hairline lists; screenshots are single-column evidence plates
  matted in a hairline and a soft shadow; the architecture is a ruled topology
  plate that now hugs its diagram instead of stretching to the column. Prose is
  never boxed. The contents index is a wrapped row of numbered entries between
  rules, not a grid of cells.
- **One accent, used sparingly:** the ember mark starts section rules, page-head
  rules, eyebrows, pre-captions, "The decision" labels and the contents lines.
  Case-file read links and the contact address carry the accent; secondary
  actions stay ink and underline on hover. The 404 status number becomes a
  large, quiet folio in the evidence margin at wide widths.
- **One tiny theme script:** `site/assets/theme.js` toggles and stores the
  light/dark choice; an inline head script applies it before paint, so there is
  no flash. Dark is the default; the borderless toggle shows the mode it will
  switch to (sun/Light in dark, moon/Dark in light) and updates `theme-color`.
  Without JavaScript the site is dark and the toggle is hidden. The mobile menu
  is a native `<details>`; the case and experience contents are static anchors.
  There is no command palette, clock, filter, rail or status bar. One short
  CSS-only hero rise and availability pulse respect `prefers-reduced-motion`.
- **Print:** A4, ink on white, navigation and pager hidden, section folios and
  registration marks removed from paper, evidence kept. Phone captures keep
  their native width.

`site/assets/style.css` is the whole system. The shared frame is a 64px sticky
header (name as the mark, no monogram), the four-link nav with a hairline-
separated theme control, and the ruled footer on its own quiet surface.
The home is hero → skills → experience → three detailed project rows + three
short rows → contact. The work page repeats the three detailed rows and three
short rows. Experience is the role, skills, impact, what I built (stack in the
evidence margin), education and contact. Case pages use the **local original
section order and copy**, with a static contents index and single-column
evidence plates.

Every case page keeps its own titles and order — `Architecture`, `Key
decisions`, `Verified metrics`, `The running product` / `Services and ports` /
`Phase status` / `Screenshots`, `Before sign-in`, `Known limitations` where
present, and `Source` — rather than being normalised to one template. Each case
ends with a wrapped previous/next pager (with `All projects` and `Back to top`)
and keeps continuous figure numbering; phone captures are capped at their native
width. Wide tables are keyboard-focusable scroll regions with a narrow-width
hint. The pages stay ten: `index.html`, `work.html`, `experience.html`,
`404.html` and six case files.

## Where the fuller hosting record lives

`/home/yash/hosting/` — `README.md` is the runbook (topology, ports, layout,
decisions, measured results); `docs/` holds the design records copied into this
folder, plus `portfolio-brief.md` and `portfolio-shots/` as the originals.

The five live apps are served locally on `:8801` (claims), `:8802` (workflow),
`:8803` (cartographer), `:8804` (banking) and `:8098` (ClaimShield).
