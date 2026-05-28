# OptiTune PC — Marketing Website

Clean, Apple-style single-page marketing site for **OptiTune PC**.
Static HTML + CSS only — no build step, no framework, deploy anywhere.

Target domain: **https://www.optitunepc.co.uk** (you obtain the licence).

## Files

```
index.html              The whole site (embedded CSS, no dependencies)
favicon.svg             Blue→purple gradient mark on black
robots.txt              Allow all + sitemap pointer
sitemap.xml             Single-URL sitemap
assets/shots/*.png      Real OptiTune PC screenshots used as previews
```

## Colours (match the app)

- Black `#000000` (hero + dark sections)
- OptiTune blue `#00e5ff` (accents, CTAs)
- White `#ffffff` / `#f5f5f7` (light sections, text on dark)
- Purple `#7c3aed` used sparingly in the gradient mark only

## Preview locally

```powershell
cd C:\Users\gambi\Documents\optitune-website
python -m http.server 5173    # then open http://localhost:5173
# or just double-click index.html
```

## Deploy options (any of these works for a static site)

### A) Cloudflare Pages (recommended for a .co.uk + free TLS)
1. Push this folder to a GitHub repo (e.g. `Net-A-Work/optitune-website`).
2. Cloudflare → Pages → Connect to Git → pick the repo.
3. Build command: *(none)*. Output dir: `/` (root).
4. Add custom domain `www.optitunepc.co.uk` (+ apex redirect).
5. Point your registrar's nameservers / DNS at Cloudflare; TLS is automatic.

### B) Vercel
1. Push to GitHub.
2. Import the repo in Vercel → Framework preset: **Other** (static).
3. Add domain `www.optitunepc.co.uk`; set apex `optitunepc.co.uk` → 301 to `www`.

### C) Netlify
1. Drag-and-drop this folder into Netlify, or connect the repo.
2. Add the custom domain + redirect.

### D) GitHub Pages
1. Push to a repo, enable Pages on `main` / root.
2. Add `www.optitunepc.co.uk` as the custom domain (creates a CNAME).

## Domain / DNS notes

- Buy `optitunepc.co.uk` from any UK registrar.
- Recommended: serve the apex `optitunepc.co.uk` as a 301 redirect to
  `www.optitunepc.co.uk` (or vice-versa) so you have one canonical host
  — the site's `<link rel="canonical">` and OG URLs use the `www` host.
- Force HTTPS at the host (all four options above do this automatically).

## Updating the screenshots

The previews under `assets/shots/` came from the v1.8.7 installed-app QA
captures. To refresh them, drop new PNGs with the same filenames
(`dashboard.png`, `tempalerts.png`, `game.png`, `processes.png`,
`benchmarks.png`, `backup.png`, etc.).

## Download link

The Download section and footer link to the official release source:
**https://github.com/Net-A-Work/OptiTunePC** (Releases page). When you
rename that repo, update the four occurrences of `OptiTunePC` in
`index.html`.

## Honesty / positioning

The copy deliberately avoids "boost FPS by 200%" style claims. It leans
on: real readback-verified controls, reversible changes, real
benchmarking, local-only AI, and no bundled kernel driver. Keep that
tone if you edit it — it's the brand's differentiator.

---

© 2025 Net-A-Work Ltd.
