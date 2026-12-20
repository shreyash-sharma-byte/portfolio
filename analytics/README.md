# Portfolio analytics

Self-hosted [Umami](https://umami.is) 3.5.1 on the Oracle VM. Cookieless pageviews,
referrers, visitor paths, custom events, funnels, journeys and heatmaps, all kept
in the existing `postgres-unified` cluster. The site on GitHub Pages only carries
a small tracker snippet; the dashboard and database live on the VM.

## Open the dashboard

**URL:** <https://shreyash-analytics.tailae7ebb.ts.net>

**Username:** `shreyash.sharma`

**Password:** stored on the VM at
`/home/ubuntu/apps/analytics/env/admin-password` (mode `600`). Read it with:

```bash
ssh oracle 'cat /home/ubuntu/apps/analytics/env/admin-password'
```

Move it into your password manager and change it in the dashboard when you want
to retire that file. Two-factor authentication can be enabled in the dashboard;
`TWO_FACTOR_ENCRYPTION_KEY` is already set in `env/umami.env`.

The one website entry is **Portfolio** (`shreyash-sharma-byte.github.io`),
website id `14306bef-a364-4856-8a7c-bc924f23045f`.

## How it is wired

```
GitHub Pages (portfolio/site)
   │  script.js + POST /api/send
   ▼
Tailscale Funnel  https://shreyash-analytics.tailae7ebb.ts.net
   │
   ▼ 127.0.0.1:8096
analytics-edge   (nginx: guardrails, real IP, rate limits, plain headers)
   │
   ▼ 127.0.0.1:3000
umami            (ghcr.io/umami-software/umami:3.5.1)
   │
   ▼ postgres-unified:5432/umami  (role `umami`, database `umami`)
```

The VM directory is `/home/ubuntu/apps/analytics/`:

| Path | What it is |
|---|---|
| `compose.yml` | Umami + the nginx edge |
| `nginx.conf` | Loopback listener on `127.0.0.1:8096`; proxies everything to Umami and injects the responsive board stylesheet |
| `override.css` | Mobile board layout: stacks panels and tightens header/metric bars under 768px |
| `env/umami.env` | Database URL, `APP_SECRET`, 2FA key, loopback trusted proxy, private mode |
| `env/admin-password` | Generated dashboard password, mode `600` |
| `website.json` | Id/name/domain of the Portfolio website entry |

The tailnet daemon is `tailscaled-node@analytics` and its Funnel points at
`http://127.0.0.1:8096`. Like the other five hosts, each name has its own state
directory, so this one can be restarted without touching the demos.

## What is tracked

Every page has the Umami snippet stamped in `<head>`, plus
`site/assets/analytics.js`. The tracker collects:

- **Automatic pageviews** — path, title, referrer, country, browser, OS, device,
  screen; DNT is respected, query strings and URL hashes are excluded and the
  website is restricted to `shreyash-sharma-byte.github.io`.
- **`link_click`** — properties: `kind` (`live_demo`, `repo`, `internal`,
  `resume`, `email`, `linkedin`, `github`, `anchor`, `phone`, `external`),
  normalized `target`, `placement` (`nav`, `card`, `toc`, `content`), `label`,
  `page`, and `project` (from the card or the current case page). Clicks on
  internal/anchor nav links and `#main` back-to-top links are skipped, and a
  repeated click on the same element within 1.5s is ignored. Nav actions like
  GitHub, Resume, Email and LinkedIn still count.
- **`section_seen`** — properties: `section` (`page: heading`, e.g.
  `claimshield: Architecture`) and `page`. Fires once per page load after a
  non-hero `<main>` section has stayed meaningfully visible for 1 second (at
  least half its height or half the viewport, minimum 120px). Fast scrolling
  past a section does not count it.
- **`project_seen`** — properties: `project`, `page`. Fires once per page load
  after a project card on the home or work page has stayed meaningfully visible
  for 1 second under the same rule. Landing on `work.html` does not mark every
  card as seen.

`analytics.js` silently does nothing if the tracker is blocked, on a domain
other than the one stamped into the snippet, or when DNT is enabled. Nothing
here sets cookies or writes a visitor identifier.

### Excluding your own visits

Open this link once in each browser/profile you do not want counted:

<https://shreyash-sharma-byte.github.io/portfolio/?analytics=off>

It sets Umami's `umami.disabled` flag in that browser's local storage for the
`shreyash-sharma-byte.github.io` origin, before the tracker script initialises.
Visitors' tracking stops for that browser until you remove the flag or clear
site data. To re-enable tracking in that browser:

<https://shreyash-sharma-byte.github.io/portfolio/?analytics=on>

This is per browser and per device; it does not affect other visitors.

### Reading it

The quick view is the **Portfolio Overview** board:
<https://shreyash-analytics.tailae7ebb.ts.net/boards/ef31824f-b099-457f-957a-be97e5dba4bc>

On phones the board stacks its panels vertically and uses two-column metric
cards; `override.css` is injected into Umami's HTML by the nginx edge, so it
survives Umami image upgrades without patching the app.

- **Overview** — visitors, pageviews, visits, bounce rate, average session time.
- **Pages** — which pages were read; use the filter to see a single project.
- **Referrers** — where visitors came from; self-referrers are filtered by the
  website domain setting.
- **Events → `section_seen` → Properties** — a ranked list of sections that
  people actually saw, already namespaced by page. Filter by page for one case.
- **Events → `link_click` → Properties** — `kind` tells you live demo vs
  repository vs resume vs email clicks; `placement` separates card CTAs from
  content/TOC clicks; `project` tells you which project.
- **Events → `project_seen`** — which project cards earned attention on the
  index/work pages.
- **Goals / Funnels** — make a Goal on `link_click` with `kind=email` or
  `kind=live_demo`, or build a funnel from Landing → project page → live demo.
- **Journeys** — where one visitor went after a page.
- **Heatmaps / session replays** — available on self-hosted Umami; enable them
  per website in the dashboard if you want the visual layer. They are off by
  default.

## Updating the site snippet

The site HTML currently carries the snippet for the host above and website id
`14306bef-a364-4856-8a7c-bc924f23045f`. The tool is idempotent:

```bash
python3 tools/set_analytics.py --check
python3 tools/set_analytics.py https://shreyash-analytics.tailae7ebb.ts.net 14306bef-a364-4856-8a7c-bc924f23045f
python3 tools/set_analytics.py --clear   # remove tracking from all pages
```

The tool reads the site's canonical tag to stamp `data-domains`, so run
`tools/set_site_url.py` first if the portfolio's own domain changes. The site
changes only become live after the normal GitHub Pages deploy on a push to
`main`.

## Operations

```bash
ssh oracle
cd /home/ubuntu/apps/analytics

docker compose ps                         # both containers should be up
docker compose logs -f umami              # app logs
docker compose restart                     # restart both
curl -sS https://shreyash-analytics.tailae7ebb.ts.net/api/heartbeat
sudo tailscale --socket=/run/tailscale-nodes/analytics.sock funnel status
sudo tailscale --socket=/run/tailscale-nodes/analytics.sock funnel \
  --bg --https=443 --yes http://127.0.0.1:8096   # re-publish if ever needed
```

Both containers use `restart: unless-stopped` and `tailscaled-node@analytics`
is enabled, so a reboot brings them back without intervention.

The `umami` database is in `postgres-unified`, so a `pg_dumpall` cluster dump
already includes it. When setting up the server's backup script, include the
`analytics` directory in the configuration tarball (alongside `infra`, the app
directories, `ops` and `systemd`) so `env/umami.env` and `nginx.conf` travel
with the rest.

### Rebuilding from these files

If the analytics directory is ever rebuilt from the repo files:

```bash
scp analytics/compose.yml analytics/nginx.conf oracle:/home/ubuntu/apps/analytics/
ssh oracle 'cd /home/ubuntu/apps/analytics && docker compose up -d'
```

The generated `env/umami.env` must exist on the server with the database role
password and a fresh `APP_SECRET`; `env.example` documents the keys. The
database role and database are `umami` and `umami`. The website id belongs to
that Umami database, so a fresh database means creating the website again and
re-running `tools/set_analytics.py` with the new id.

### Upgrading

Umami is pinned (`3.5.1`) like every other image on the VM. Once a quarter:
pull a newer tag, start it so its startup migrations run, check
`/api/heartbeat` and the dashboard, then keep or revert the tag.

```bash
docker compose pull umami && docker compose up -d umami
```
