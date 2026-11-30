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
| `docs/oracle-build-guide.md` | The Oracle rebuild: target design (one Postgres, one Keycloak, two realms), 16 steps with proof commands, JVM tuning on the server, and a source list per topic. |
| `docs/oracle-migration.md` | The same migration as a short runbook: sizes, risks, rollback. |
| `migration/collect.sh` | Packages the laptop deployment for transfer (dereferences the jar symlinks, dumps the databases, includes the env files). |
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
   `main` — <https://shreyash-sharma-byte.github.io/portfolio/>. The live
   deployment is the previous committed version; the local working tree holds
   the Signal visual pass, uncommitted and unpushed.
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

The site is **Signal**: a cool ink field, one citron signal, and a ruled
12-column page. The local structure, page order and copy are untouched. The
design is a dark ground by default, a light daylight mode, hairlines instead of
boxes, open rows instead of cards, and a single numbering system. The header
switch changes mode; the site is dark and fully readable without JavaScript.

- **Ground (dark):** `#070c0e`, lifting to `#0a1114` at the top under a faint
  citron wash and a cool sheen; surfaces `#0d1417` / `#121c1f`. Headings
  `#f2f5ef` (17.9:1), body `#c2ccc6` (11.9:1), muted metadata `#8c9a94`
  (6.7:1). The signal is citron `#c8f751` (15.8:1), hover `#ddff7a`; the
  accent fill is the same citron with `#0b1400` on it (15.1:1). Live is mint
  `#6fe3b0` (12.4:1); limitations use amber `#ffc24b` (12.2:1). Hairlines
  `#1d292c` / `#334244`; controls `#697a74` (4.3:1).
- **Light mode:** cool bone `#f2f3ed`, lifted to `#f8f9f4`; surfaces `#fafaf6`
  / `#e7e9e1`. Ink headings `#0a1317` (16.8:1), body `#33423f` (9.5:1),
  muted metadata `#5c6c66` (5.0:1). Link and mark citron becomes deep olive
  `#3d5c00` (6.9:1) for contrast; the fill stays the same bright citron
  `#c8f751` (hover `#bdec48`) with `#0b1400` on it, so both modes share one
  signal family. Live is `#166b4a` (5.8:1); limitations `#7a4a00` (6.7:1).
  Hairlines `#d6d9cf` / `#b8bfaf`; controls `#7b8880` (3.3:1).
- **Type:** two self-hosted families. Instrument Sans (variable 400–700) for
  prose and display; IBM Plex Mono (400/500) for facts only — numbers, dates,
  ports, versions, `file:line`, table figures. UI labels are never below 12px;
  the monospace architecture diagrams fall to 11px at 360px so a 48-column
  plate fits without horizontal scrolling. Desktop: hero 112px, page title
  68px, section title 48px, project title 40px, lede 21px, body 17.5px, labels
  12px. Display headings use weight 600 and tight tracking; labels use tracked
  sans, not mono.
- **Mobile type scale (deliberate, not a shrunken desktop clamp):** at 760px
  and below the tokens are re-pointed to hero 56, page title 40, section 31,
  project 28, lede 19, body 17, small 15, caption 14, meta 13, label 12. At
  380px and below: hero 52, page title 38, section 28, project 26, lede 18;
  body stays 17, labels stay 12. The 390px view therefore uses 56/40/31/28/19
  and the 360px view uses 52/38/28/26/18; both were rendered and checked.
- **Layout:** a `1240px` container with a 48px maximum gutter and a 12-column
  grid. At 1440 the outer margin is 100px and the content width 1144px; at 1280
  the same 1240px canvas leaves a 20px outer margin. The hero name runs the
  full measure; the intro is six columns, the profile and signal trace occupy
  the five-column evidence column. Section heads are a masthead: label left,
  mode/period readout right, then the title in six columns and its intro in the
  other six. Project rows put the text in six columns and a five-column,
  roughly 460px evidence plate at 1440. Case pages hang a four-column section
  title and give the evidence seven columns; prose caps at 64ch and project
  descriptions at 58ch. The 1240px canvas was chosen after comparing 1200,
  1240 and 1280 at 1440 and checking the 1280 viewport for overflow: it gives
  the plates and the right column more authority without pushing running prose
  past a readable measure. The footer is a 4/3/3 grid.
- **Numbering:** one system only — the six project numbers `01`–`06` on
  `index.html` and `work.html`, and the matching short rows. Removed in this
  pass: the `01`–`04` home section numerals in the eyebrows and the large
  margin folios; the `data-folio` chapter numbers on work, experience and all
  six case heads; the per-section counters on case and experience pages; the
  auto-numbered contents entries; the `01`–`10` skills ledger numbers; the
  `01`–`04` experience bullets; the `01`–`06` "What I built" numbers; and the
  per-page `Fig. 01` caption prefixes. Ordered flows and decision lists now use
  an accent dash or a ruled sequence, not a second numeral layer. Fact numbers
  in tables, ports, versions, dates and metrics are untouched. The `404` stays
  because it is an HTTP status code, not a folio.
- **No cards:** project entries are open rows; skills, impact, built work and
  education are hairline lists; screenshots are single-column evidence plates
  with a hairline and matte; the architecture is a ruled topology plate; the
  contents index is a wrapped row of unnumbered links between rules. A project
  row answers the cursor with a signal sweep on its top rule, a soft citron
  wash and a plate that lifts; the plate's hard offset is a print-registration
  detail, not a card shadow. Nothing in the reading path is boxed.
- **The signal, used sparingly:** the hero name ends on one citron square; the
  hero carries a hairline signal trace drawn in citron; section rules begin
  with a 6px square and a short rule; the primary action, nav Email and
  "The decision" labels carry the fill; the case-page section titles hang and
  stay sticky while the evidence column scrolls; the contact address is set
  large over a signal rule; the 404 status is the only large solid number.
  Light mode keeps the same marks in olive for contrast and the same citron
  fills, so it reads as a daylight sibling rather than a second skin.
- **One tiny theme script:** `site/assets/theme.js` toggles and stores the
  choice; an inline head script applies it before paint, so there is no flash.
  Dark is the default. The switch is a 56×28 track with a citron knob and a
  40px hit area; it updates `aria-label`, `title` and `theme-color`. Without
  JavaScript the site is dark, the switch is hidden and the nav border is not
  drawn. The mobile menu is a native `<details>`; contents are static anchors.
  There is no command palette, clock, filter, rail, status bar or view
  transition. CSS-only motion is a short hero rise (transform only, so content
  is never hidden if animations do not run), the signal trace draw, section
  marks that draw as they enter, a live availability ring and a 2px read
  progress rule under the header (the last two only where scroll-driven CSS
  exists). All of it respects `prefers-reduced-motion`.
- **Print:** A4, ink on white, navigation, footer, pager, contents and hero
  actions hidden. Section marks, the hero dot, the signal trace, the plate
  offset and the hero decoration are removed from paper; evidence, tables and
  screenshots stay. The hero name prints black, the skills ledger keeps its
  desktop label/definition split, long diagrams wrap, and phone captures keep
  their native width.

`site/assets/style.css` is the whole system. The shared frame is a 68px sticky
header (name as the mark, no monogram), the four-link nav with a hairline-
separated theme switch, and the ruled footer on its own quiet surface. The
home is hero → skills → experience → three detailed project rows + three short
rows → contact. The work page repeats the three detailed rows and three short
rows. Experience is the role, skills, impact, what I built (stack under each
item), education and contact. Case pages use the **local original section order
and copy**, with a static, unnumbered contents index and single-column evidence
plates. Section titles on case pages and experience hang in a four-column left
rail and stick while their content scrolls at wide widths; they fall above the
content below 981px. The footer shares the 12-column grid instead of inventing
a third column.

Every case page keeps its own titles and order — `Architecture`, `Key
decisions`, `Verified metrics`, `The running product` / `Services and ports` /
`Phase status` / `Screenshots`, `Before sign-in`, `Known limitations` where
present, and `Source` — rather than being normalised to one template. Each case
ends with a wrapped previous/next pager (with `All projects` and `Back to top`).
Figures are captioned, not numbered by page. Phone captures are capped at their
native width. Wide tables are keyboard-focusable scroll regions with a
narrow-width hint. The pages stay ten: `index.html`, `work.html`,
`experience.html`, `404.html` and six case files.

## Where the fuller hosting record lives

`/home/yash/hosting/` — `README.md` is the runbook (topology, ports, layout,
decisions, measured results); `docs/` holds the design records copied into this
folder, plus `portfolio-brief.md` and `portfolio-shots/` as the originals.

The five live apps are served locally on `:8801` (claims), `:8802` (workflow),
`:8803` (cartographer), `:8804` (banking) and `:8098` (ClaimShield).
