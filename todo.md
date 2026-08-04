# BeeFirst — Rebrand TODO (TapFate → BeeFirst)

> **Mission:** Rebrand the app from *TapFate* to **BeeFirst** — same gameplay,
> new identity. The balls become little bees: spheres with bee-stripe receive
> lines and tiny wings. The logo incorporates the same bee-ball motif.
>
> Parallel tracks:
> - **App & assets** — code, icons, logos, copy
> - **Domain & hosting** — new URL, CNAME
> - **GitHub** — rename/fork repository
> - **Google Play Store** — TWA package, store listing
>
> See also: `ToDoPlayStore.md` for full Play Store content checklist.

---

## 🐝 Brand Identity

- [ ] **Choose final brand palette.** Suggested: amber/gold (#F5A623), black
      (#1A1A1A), white; accent yellow (#FFD700). Keep dark background.
- [ ] **Design the BeeFirst bee-ball icon.** A circle with:
      - Horizontal amber & black stripes (the "receive lines")
      - Two small translucent wings on the sides
      - Optional tiny antennae at top
  Export as SVG (scalable, used everywhere).
- [ ] **Create icon size exports from SVG:**
  - `favicon.svg` (replace existing)
  - `icon-192.png` (PWA manifest)
  - `icon-512.png` (PWA manifest + Play Store)
  - `icon-512-maskable.png` (Play Store / adaptive icon)
  - `apple-touch-icon.png` (180×180, for iOS)
- [ ] **Design the BeeFirst logo lockup:** bee-ball + wordmark "BeeFirst" in a
      rounded, friendly font (e.g. Nunito, Poppins). Export SVG + PNG.
- [ ] **Write the tagline.** Suggestion: *"Buzz in — let the hive decide who
      goes first."* or *"Who goes first? Let the bees decide."*

---

## 💻 App / Code Changes

- [ ] **`index.html`** — update all occurrences of "TapFate":
  - `<title>` → `BeeFirst — Random First Player & Team Picker`
  - `<meta name="apple-mobile-web-app-title">` → `BeeFirst`
  - `<meta name="description">` → updated tagline copy
  - Open Graph / Twitter card tags (if added)
  - Any visible UI text referencing "TapFate"
- [ ] **`manifest.webmanifest`** — update:
  - `"name"` → `"BeeFirst — Random First Player & Team Picker"`
  - `"short_name"` → `"BeeFirst"`
  - `"description"` → updated copy
  - `"start_url"` / `"scope"` → update if domain changes
  - `"icons"` → add PNG entries (192, 512, 512-maskable)
  - `"background_color"` / `"theme_color"` → amber or black (TBD)
- [ ] **`favicon.svg`** — replace with BeeFirst bee-ball SVG.
- [ ] **`style.css`** — update any hard-coded "TapFate" strings or brand colour
      variables to BeeFirst palette.
- [ ] **`script.js`** — search for any "TapFate" strings/comments; update.
- [ ] **`README.md`** — rewrite for BeeFirst.
- [ ] **`CNAME`** — update to new domain (see Domain section).
- [ ] **`404.html`** — update branding if it references TapFate.
- [ ] **`privacy/`** — update app name in privacy policy page.

---

## 🖼️ Visual / UI Changes

- [ ] **Replace the three plain coloured circles** in the SVG icon / splash with
      bee-ball variants (stripes + wings).
- [ ] **Winner ball animation** — optionally add a tiny wing-flap or antenna
      wiggle to the winner ball using CSS keyframes.
- [ ] **Splash / loading screen** — add BeeFirst logo lockup.
- [ ] **Settings panel header** — replace any TapFate wordmark.

---

## 🌐 Domain & Hosting

- [ ] **Register new domain.** Options:
  - `beefirst.app` (preferred — clean `.app` TLD)
  - `beefirst.eu` / `beefirst.labidi.eu` (subdomain fallback)
- [ ] **Update `CNAME`** in the repo to the new domain.
- [ ] **Update GitHub Pages** deployment settings to the new domain.
- [ ] **Set up redirect** from `tapfate.labidi.eu` → new domain (HTTP 301) for
      existing users / search engines.
- [ ] **Update canonical URL** in `index.html` meta tags.
- [ ] **Update `sitemap.xml`** (if created) with new URLs.

---

## 🐙 GitHub Repository

- [ ] **Rename the repository** from `tapfate.labidi.eu` to `beefirst.app`
      (or `beefirst`) via GitHub Settings → General → Repository name.
  - GitHub auto-redirects old URLs, but update local remotes.
- [ ] **Update repository description** on GitHub to "BeeFirst — Random First
      Player & Team Picker".
- [ ] **Update repository topics/tags:** remove `tapfate`, add `beefirst`,
      `who-goes-first`, `party-game`, `pwa`, `twa`.
- [ ] **Update `README.md`** with new name, domain, Play Store link (once live).
- [ ] **Archive / close any open issues** that reference TapFate-specific naming
      and re-open under BeeFirst framing if still relevant.
- [ ] **Update local git remote** after rename:
  ```
  git remote set-url origin https://github.com/Compyra/beefirst.app.git
  ```

---

## 📦 Google Play Store (TWA / Bubblewrap)

> Full Play Store content (descriptions, screenshots, feature graphic, etc.)
> is tracked in **`ToDoPlayStore.md`**.

- [ ] **Generate TWA with Bubblewrap** using new package id
      `app.beefirst` (or `eu.labidi.beefirst` as fallback).
- [ ] **Update `assetlinks.json`** — re-generate Digital Asset Links for new
      package id and signing key.
- [ ] **Build & sign the APK / AAB** with the BeeFirst identity.
- [ ] **Create Google Play Developer account** (if not already done).
- [ ] **Create new Play Store listing** for BeeFirst.
- [ ] **Complete all Play Store metadata** — see `ToDoPlayStore.md`.
- [ ] **Submit for review.**

---

## ✅ Original Pre-Production TODOs (carry-forward)

- [ ] **Service worker** for offline play + Android install prompt.
- [ ] **SEO pass:** Open Graph / Twitter cards, `og:image`, canonical URL,
      `robots.txt`, `sitemap.xml`.
- [ ] **Cross-device test matrix:** iOS Safari, Android Chrome, iPad, desktop
      Chrome/Firefox/Edge/Safari; verify multi-touch on real hardware.
- [ ] **Legal/analytics (optional):** update privacy note to reference BeeFirst;
      optional privacy-friendly analytics.

---

## 💡 Future Feature Ideas (nice-to-have)

- Sound + haptic (`navigator.vibrate`) feedback — bee buzz on winner selection.
- Winner glow uses the picked colour instead of white.
- "Reverse" mode (pick who goes *last*), or pick an ordered turn sequence.
- Configurable number of teams (4+).
- Live region (`aria-live`) on the instruction/countdown for screen readers.

---

# Random First Player — Production Review & TODO

Review date: 2026-07-18
Reviewer: front-end pass before production deployment as a subdomain of **labidi.eu**.

Overall verdict: the app is solid and now production-ready for the web. Several
real bugs were fixed, cross-browser/mobile robustness was improved, and one
dead setting was wired up. A short list of pre-launch and future items remains
below (mostly store-packaging assets and nice-to-haves).

---

## 🔜 Before / after production (recommended)

- [ ] **Raster icons for stores & legacy browsers.** Export PNGs from
      `favicon.svg`: `192×192`, `512×512`, and a **512×512 maskable** icon, then
      add them to the manifest. Google Play (TWA/Bubblewrap) requires a 512 PNG.
- [ ] **Service worker** for offline play + Android install prompt (the game is
      fully static, so a tiny cache-first SW is enough).
- [ ] **Deploy under the subdomain** (e.g. `tapfate.labidi.eu`) and set a
      `CNAME`. All asset paths are relative, so it will work in a subfolder too.
- [ ] **SEO pass (planned):** Open Graph / Twitter cards, `og:image`,
      canonical URL, `robots.txt`, `sitemap.xml`. (Intentionally deferred.)
- [ ] **Legal/analytics (optional):** privacy note (no data leaves the device —
      good selling point), optional privacy-friendly analytics.
- [ ] **Cross-device test matrix:** iOS Safari, Android Chrome, iPad, desktop
      Chrome/Firefox/Edge/Safari; verify multi-touch on real hardware.

## 💡 Future feature ideas (nice-to-have)

- Sound + haptic (`navigator.vibrate`) feedback on winner selection.
- Winner glow uses the picked colour instead of white.
- “Reverse” mode (pick who goes *last*), or pick an ordered turn sequence for
  the touch game (already exists in manual mode).
- Configurable number of teams (4+).
- Optional on-screen hint that the round auto-clears, or a toggle to disable it.
- Live region (`aria-live`) on the instruction/countdown for screen readers.

---

## 🏷️ Name suggestion

**Recommended: “TapFate”** — already wired in as the working title/manifest name.
Fingers tap the screen, fate decides. It is short, brandable, memorable, easy to
say aloud at a game night, and reads well as an app icon label.

- Domain: **tapfate.labidi.eu**
- Play Store package id: **eu.labidi.tapfate**
- Store tagline: *“Fingers down — let fate pick who goes first.”*

Strong alternatives (in case of trademark/availability issues):

| Name | Vibe | Subdomain |
|------|------|-----------|
| **GoFirst** | plain, descriptive, SEO-friendly | gofirst.labidi.eu |
| **FingerFate** | playful, descriptive | fingerfate.labidi.eu |
| **FirstTouch** | clean, premium feel | firsttouch.labidi.eu |
| **WhoStarts** | literally the question people ask | whostarts.labidi.eu |
| **TapToGo** | snappy, action-y | taptogo.labidi.eu |

If you prefer a purely descriptive store listing for discoverability, title it
**“TapFate — Who Goes First? Random Picker”** so the keywords are present while
keeping the brand name.

> Note: the working name is set in `index.html` (`<title>`, meta tags) and
> `manifest.webmanifest`. If you pick a different name, update those two files.
