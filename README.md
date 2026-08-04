# BeeFirst

**Who goes first? Let the bees decide.**

Everyone lands a finger on the screen, the hive buzzes, and one player is picked
at random. Also splits a group into two or three balanced teams.

Live at **[tapfate.labidi.eu](https://tapfate.labidi.eu)** *(a BeeFirst domain is
planned; the current host is kept so existing installs and deep links keep
working).*

## What it does

- Fair, random first-player picker driven by `crypto.getRandomValues()`
- Two- and three-team modes with automatic balanced splits
- Colourblind mode (numbered bees) and black-and-white mode
- Manual mode for devices without a touchscreen — type names, get an order
- Adjustable wait, selection and winner-effect timing
- Optional haptic buzz on the reveal
- Installable PWA, fully offline after the first load, no accounts, no tracking

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | The whole app shell |
| `script.js` | Game logic (touch, mouse, teams, manual mode) |
| `style.css` | BeeFirst theme and the bee-ball markers |
| `sw.js` | Service worker — network-first shell, cache-first assets |
| `favicon.svg` | Source of truth for the logo |
| `icons/` | Generated PNG icons and the Open Graph image |
| `tools/build-brand-assets.py` | Regenerates everything in `icons/` |
| `.well-known/assetlinks.json` | Android App Links verification |
| `privacy/` | Privacy policy (linked from the Play listing) |

## Working on it

Static site — serve the folder and open it:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

Regenerating brand images needs Pillow:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install pillow
.\.venv\Scripts\python.exe tools\build-brand-assets.py --play-store ..\tapfate-apk\play-store\graphics
```

After changing `style.css` or `script.js`, bump the `?v=` query in `index.html`
**and** the matching entries plus the `CACHE` name in `sw.js` — the site sits
behind Cloudflare in front of GitHub Pages, which caches assets far longer than
HTML.

## Android app

The Play Store build lives in the sibling `tapfate-apk` repository. It is a
native shell around this site, so shipping a change here also ships it to the
app.
