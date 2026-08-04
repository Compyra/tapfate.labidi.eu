# BeeFirst — website TODO

> **The TapFate → BeeFirst rebrand is done.** The full change log, including
> every bug found and fixed, lives in the app repo:
> `../tapfate-apk/todo2.md`.
>
> The site is live at `beefirst.labidi.eu`.

---

## ✅ Done

### Brand
- [x] Bee-ball mark designed in `favicon.svg` — striped amber sphere with wings
      and antennae. Single source of truth for every other image.
- [x] Palette: hive black `#0D0B07`, surface `#1A1710`, amber `#F5A623`,
      honey `#FFD200`, wing `#BFE9FF`.
- [x] Icon exports via `tools/build-brand-assets.py`: `icons/icon-192.png`,
      `icon-512.png`, `icon-512-maskable.png`, `apple-touch-icon.png`,
      `og-image.png` (1200×630).
- [x] Tagline: *"Who goes first? Let the bees decide."*

### App / code
- [x] `index.html` — title, meta, apple title, description, brand lockup,
      canonical + Open Graph + Twitter tags.
- [x] `manifest.webmanifest` — name, short_name, description, id, colours,
      PNG + maskable icons, `display_override`.
- [x] `style.css` — full BeeFirst theme, honeycomb background, bee-ball markers.
- [x] `script.js` — bee-ball markers, haptic buzz, live-region announcements,
      settings key migrated to `beefirstSettings` (old preferences preserved).
- [x] `404.html`, `privacy/`, `README.md` rebranded.

### Visual
- [x] Player markers are bee-balls: player colour + stripes + flapping wings +
      sphere highlight; the winner gets a gold rim, ripple and crown-star.
- [x] Wing-flap keyframes; the winner's wings speed up.
- [x] Discreet BeeFirst wordmark that fades out once a round starts.
- [x] Status line moved out of the centre, where markers used to cover it.

### Carried-over pre-production items
- [x] **Service worker** (`sw.js`) — offline play and the Android install prompt.
      Network-first shell, cache-first assets.
- [x] **SEO pass** — Open Graph / Twitter cards, `og:image`, canonical,
      `robots.txt`, `sitemap.xml`.
- [x] **Raster icons** for stores and legacy browsers, including 512 maskable.
- [x] **Accessibility** — `<h1>`, `aria-live` status region, `aria-expanded` on
      the menu, focus-visible outlines, `prefers-reduced-motion`.
- [x] Privacy note published at `/privacy/` and linked from the settings panel.

---

## 🔜 Remaining

### Domain & hosting
- [x] Moved to **`beefirst.labidi.eu`** — `CNAME`, canonical / OG / Twitter /
      JSON-LD URLs, `robots.txt` and `sitemap.xml` all updated, and `BASE_URL` /
      `BASE_HOST` plus the deep-link host in the app repo.
- [ ] **Keep `tapfate.labidi.eu` resolving with a 301 to the new host.** The
      published TapFate app and any installed PWA still point at the old
      hostname; if it stops answering they show the offline page.
- [ ] Point the GitHub Pages custom domain at `beefirst.labidi.eu` and re-issue
      the HTTPS certificate.

### GitHub
- [ ] Rename the repository to `beefirst` (GitHub redirects old URLs; update
      local remotes afterwards).
- [ ] Update the repository description and topics (drop `tapfate`, add
      `beefirst`, `who-goes-first`, `party-game`, `pwa`).

### Testing
- [ ] Cross-device matrix: iOS Safari, Android Chrome, iPad, desktop
      Chrome/Firefox/Edge/Safari. Verify multi-touch on real hardware.

---

## 💡 Future ideas

- Bee-buzz sound to accompany the haptic.
- Winner glow uses the picked colour instead of gold.
- "Reverse" mode — pick who goes *last*.
- Configurable team count (4+).
- Optional on-screen hint that the round auto-clears.

---

## 🛠️ Maintenance notes

- After editing `style.css` or `script.js`, bump the `?v=` query in `index.html`
  **and** the matching entries plus the `CACHE` name in `sw.js`. These files sit
  behind Cloudflare in front of GitHub Pages, which caches assets far longer
  than HTML; a mismatch ships new HTML with a stale stylesheet.
- When testing locally after a change, unregister the service worker and clear
  caches first, or the previous build keeps being served.
- `.venv/` is git-ignored and only needed to regenerate images (`pillow`).
