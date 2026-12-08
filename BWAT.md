# BWAT.md

This file provides guidance to Bwat when working with code in this repository.

## Tech Stack

- Plain static site: HTML, CSS, and vanilla JavaScript. No framework, no CMS, no data layer, no build step — do not introduce one without explicit approval.
- HTML entry points: `index.html` (homepage), the project pages under `projects/`, and `projects/online-tours/player.html` (360° video player, A-Frame, embedded by the Online tours page via iframe).
- A-Frame 1.4.0 loaded from `https://aframe.io/releases/1.4.0/aframe.min.js` (CDN — the player needs internet; not bundled locally).
- `index.html` uses the stylesheet `css/style-system.css` and these scripts: `js/site.js` (nav toggle, year stamp), `js/reveal-system.js` (scroll reveal), `js/steps-flip.js` (How it works card flip, desktop), `js/strip-system.js` (gold scrolling strips), `js/digital-home.js` (phone slideshow and cards), `js/hero-search.js` (typing search box), `js/past-work.js` ("See past work" button shows Coming soon), `js/photo-band.js` (photo band: drag, arrows and enlarged-photo viewer with captions) and `js/copy-email.js` (copies the email address on desktop). The player is self-contained: its own inline `<style>` and `<script>`, with the scenes as a hardcoded array in the file.
- Pages use the self-hosted fonts in `fonts/`.
- Vercel Analytics (`/_vercel/insights/script.js`) is on the homepage and project pages.
- The live address is `https://www.ugaverse.com` (hosted on Vercel). `robots.txt`, `sitemap.xml` and the canonical / og:url / og:image tags in `index.html` and `projects/buganda-palace-tour/index.html` use it; update them if the domain changes or a page is added.
- `projects/buganda-palace-tour/` is the Buganda Palace tour page (its own `css/heritage-tour.css`, `js/heritage-tour.js`, `js/who-reel.js`, web-sized images in `images/`). Keep full-size originals OUT of the repo (they live in `D:/UGAVERSE/Website/originals-backup`). The page links its CSS and JS with a `?v=` tag: raise it (in both HTML pages) whenever a CSS or JS file changes, or phones keep showing saved copies. The `js/past-work.js` script is no longer used by the homepage ("See past work" is now a link to the Buganda page).

## Brand Identity

This section describes `index.html` and `css/style-system.css`.

**Colors** (defined in `:root` of `css/style-system.css` — use these tokens, never new hex values):
- Primary: `var(--blue)` = `#152b66` — page background, headings on light sections
- Secondary / dark: `var(--blue-dark)` = `#0e1d42` — mobile nav, card backgrounds; `var(--blue-night)` = `#0b1734` is deeper still (footer, photo band)
- Accent: `var(--yellow)` = `#f2c40f` (`var(--yellow-soft)` = `#f7d24a` for hovers) — h1s, eyebrows, buttons, focus outline
- Surface (light sections): `var(--off-white)` = `#f5f7fc`
- Text on light: `var(--text)` = `#15244a`; on dark: `var(--white)`
- Shadow: `var(--shadow)` = `0 18px 50px rgba(11, 23, 52, 0.16)`

**Typography**:
- Display/headings: "Roca Two" (local TTF, weight 700)
- Eyebrows and buttons: "Decalotype" (local woff2, 700), uppercase with `letter-spacing: 0.12em`
- Body: "Open Sauce Two" / "Open Sauce Sans" (local TTF)
- Type and spacing come from the scales in `:root` (`--text-*`, `--space-*`); h1 is `var(--text-h1)`

**Geometry**:
- Radius: `--radius-sm` 12px, `--radius-md` 24px, `--radius-lg` 32px
- Container: `--container` 1200px; spacing is on a 4px grid (`--space-1` to `--space-24`); two breakpoints, 640px and 1024px, mobile-first
- Buttons: uppercase Decalotype, min-height 48px, 2px borders, hover `translateY(-2px)`; the header "Get me online" button is a gold pill

**Visual language**: Dark navy + gold, immersive/premium feel — oversized display type, generous rounded cards (20–32px), soft deep shadows, light sections alternating with the navy base, subtle white-alpha borders and fills (`rgba(255,255,255,0.07)` etc.) for depth.

## Coding Conventions

- BEM-style class naming: `.block__element--modifier` (e.g. `site-header__inner`, `button--primary`).
- 4-space indentation in HTML, CSS, and JS.
- Buttons/eyebrows get uppercase via CSS `text-transform` — never write ALL-CAPS text in markup.
- Accessibility is load-bearing, preserve it: skip-link, `.sr-only`, `aria-expanded` toggling, `:focus-visible` yellow outline, Escape closes the mobile nav, `aria-live` status for Share.
- `projects/online-tours/player.html` must stay a standalone, self-contained page. The scene order there must match the `data-scene` buttons in `projects/online-tours/index.html`. A future second destination should get its own copy of the player, not a shared/generic viewer.

## Architecture Notes

The site is independent static pages, not a data-driven template. The Online tours page embeds its player with `<iframe src="player.html#scene=N">` and the two talk by `postMessage`. Scene videos live in `projects/online-tours/video/` as `name-4K.mp4`, with an optional `name-2K.mp4` for phones (the player falls back to 4K).

## Commands

- Serve locally: from the repo root, `npx serve`, then open the address it shows.
- No test or lint commands exist.

## Gotchas

- `.gitignore` excludes `*.mp4` / `*.mov` / `*.MOV`, plus `backups/`, `*.bak`, `.temp_*`, with one exception: `projects/online-tours/video/*.mp4` is tracked because Vercel deploys from git. Keep original camera files outside the repo. Don't add other video exceptions without asking.
- Never invent contact details, booking info, or addresses beyond what's already on the page. The only public contact is the email address in the About row and footer; no phone number or street address is published.
- The photo band's captions come from `data-caption` on each photo in `index.html`; add `data-project="page.html"` to a photo to show a "View this project" link after its caption (none are set yet). Each photo appears twice in the band so it loops: put the attributes on the first copy only.
- Original, full-size gallery photos are kept outside the repository (they are large); the page uses compressed WebP copies in `images/web/`.

## Reminders for later (ask Claude to help with these)

- **Custom 404 page.** Add a `404.html` in the site root, in the same style as the homepage, so a mistyped address shows a friendly page with a link home. Vercel serves it automatically for missing pages.
- **The game's own address.** The Buganda tour game lives in a separate Vercel project at `https://buganda-palace-tour.vercel.app` (set as GAME_URL in `projects/buganda-palace-tour/js/heritage-tour.js`, and in the "Can't start this tour? Open in a new window" link on the page). To give it an address under the domain: add a domain such as `tour.ugaverse.com` to that Vercel project, add the DNS record Vercel shows (at Namecheap), then change GAME_URL and that link. Never edit the game project itself without being asked.
- **Domain set-up in Vercel.** Add `www.ugaverse.com` (main) and `ugaverse.com` (redirects to www) under the project's Domains, and add the DNS records Vercel lists. Leave the Zoho mail records (MX, SPF, DKIM) as they are.
- **After going live.** Check the share preview of both pages (paste the link into WhatsApp, or use Facebook's Sharing Debugger), and add the site to Google Search Console and submit `sitemap.xml`.
- **More projects.** Photos 4 and 5 of the homepage strip link to the Buganda page from the enlarged photo (`data-project`). More projects can be added as drop-down items under "Projects" in the header menu (`site-nav__sub` in `index.html`).
