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
