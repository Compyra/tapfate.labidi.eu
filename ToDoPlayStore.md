# BeeFirst — Google Play Store TODO & Content

> This file tracks everything needed to publish **BeeFirst** on the Google Play
> Store as a Trusted Web Activity (TWA).  
> App package: `app.beefirst` (fallback: `eu.labidi.beefirst`)  
> Website: `https://beefirst.app` (or `https://beefirst.labidi.eu`)

---

## 📋 Pre-Submission Checklist

### Technical
- [ ] Domain registered and live with HTTPS
- [ ] `assetlinks.json` deployed at `https://<domain>/.well-known/assetlinks.json`
- [ ] TWA built with **Bubblewrap** (`npm i -g @bubblewrap/cli`)
  ```
  bubblewrap init --manifest https://beefirst.app/manifest.webmanifest
  bubblewrap build
  ```
- [ ] App signing key generated and stored securely (use Google Play App Signing)
- [ ] AAB (Android App Bundle) built and tested on a physical device
- [ ] Service worker in place (offline support required for good TWA quality)
- [ ] PWA manifest includes 512×512 maskable icon (Play Store requirement)
- [ ] `manifest.webmanifest` `display` is `"standalone"` or `"fullscreen"`

### Google Play Console
- [ ] Google Play Developer account created ($25 one-time fee)
- [ ] New app created in Play Console → "Create app"
  - App name: **BeeFirst**
  - Default language: **English (United States)**
  - App or game: **Game**
  - Free or paid: **Free**
- [ ] App signed up for **Google Play App Signing**

---

## 🏷️ Store Listing — English (en-US)

### App name *(max 30 characters)*
```
BeeFirst
```

### Short description *(max 80 characters)*
```
Buzz in — let the hive decide who goes first at game night!
```

### Full description *(max 4000 characters)*
```
🐝 BeeFirst — Who Goes First? Let the Bees Decide!

Tired of arguing over who starts the game? BeeFirst makes it fun and fair.
Everyone places a finger on the screen at the same time — and the bees randomly
pick who goes first (or second, or who's on which team).

Perfect for board games, card games, party games, sports, and any time you need
a quick, fair decision with a group.

✨ HOW IT WORKS
1. Everyone places one finger on the screen simultaneously.
2. The bees buzz… and instantly highlight the winner.
3. Optionally split players into two teams automatically.

🐝 FEATURES
• Works with 2 to 10 players on a single device
• Manual mode — tap once per player if multi-touch is unavailable
• Team mode — auto-split players into two balanced teams
• Full-screen immersive design, optimised for game nights
• Works offline — no internet connection required
• No ads, no accounts, no data collection

🎮 GREAT FOR
• Board game nights (Catan, Ticket to Ride, Wingspan, Pandemic…)
• Card games (Uno, Exploding Kittens, Codenames…)
• Party games and drinking games
• Sports and playground games
• Classrooms and team activities

🔒 PRIVACY
BeeFirst collects zero data. Everything happens on your device.
No accounts. No tracking. No internet required.

Download BeeFirst and let fate — and the bees — decide! 🐝
```

---

## 🗂️ Store Listing — Additional Languages

### French (fr-FR)
**App name:** `BeeFirst`  
**Short description:**
```
Les abeilles décident qui commence — rapide, équitable et amusant !
```
**Full description:**
```
🐝 BeeFirst — Qui commence ? Les abeilles décident !

Fini les disputes pour savoir qui ouvre la partie ! BeeFirst rend la décision
rapide, équitable et amusante. Chaque joueur pose un doigt sur l'écran en même
temps — et les abeilles désignent au hasard qui commence.

Idéal pour les soirées jeux de société, les jeux de cartes, les jeux de fête,
le sport, et toutes les situations où il faut départager un groupe rapidement.

✨ COMMENT ÇA MARCHE
1. Tous les joueurs posent un doigt sur l'écran simultanément.
2. Les abeilles bourdonnent… et désignent instantanément le gagnant.
3. Option équipe — répartit automatiquement les joueurs en deux équipes.

🐝 FONCTIONNALITÉS
• 2 à 10 joueurs sur un seul appareil
• Mode manuel — un tap par joueur si le multi-touch n'est pas disponible
• Mode équipe — répartition automatique en deux équipes équilibrées
• Interface plein écran immersive
• Fonctionne hors ligne
• Aucune pub, aucun compte, aucune collecte de données

🔒 CONFIDENTIALITÉ
BeeFirst ne collecte aucune donnée. Tout se passe sur votre appareil.

Téléchargez BeeFirst et laissez les abeilles décider ! 🐝
```

### Dutch (nl-NL)
**App name:** `BeeFirst`  
**Short description:**
```
De bijen bepalen wie begint — snel, eerlijk en leuk!
```

---

## 🖼️ Graphic Assets Checklist

### App Icon
- [ ] `icon-512.png` — 512×512 px, PNG, no transparency required  
      *(BeeFirst bee-ball: amber/black striped sphere with tiny wings)*
- [ ] `icon-512-maskable.png` — 512×512 px, safe zone is inner 66% circle  
      *(background fills the full square, bee-ball centred in safe zone)*

### Feature Graphic *(required)*
- [ ] `feature-graphic.png` — **1024×500 px**, PNG or JPEG  
      Suggested layout:
  - Dark (#1A1A1A) background
  - Large BeeFirst bee-ball logo centred-left
  - "BeeFirst" wordmark right-side
  - Tagline: *"Buzz in — let the hive decide who goes first"*
  - 2–3 small finger/touch icons floating around the ball

### Screenshots — Phone (required, min 2, max 8)
> Size: between 320px and 3840px on longest side; aspect ratio 16:9 or 9:16.
> Recommended: 1080×1920 px (portrait).

- [ ] **Screenshot 1 — Waiting screen**  
      Caption: *"Everyone places a finger — ready to find out who goes first?"*
- [ ] **Screenshot 2 — Winner revealed**  
      Caption: *"The bees have spoken! 🐝 Player 3 goes first."*
- [ ] **Screenshot 3 — Team mode**  
      Caption: *"Auto-split into two teams in seconds."*
- [ ] **Screenshot 4 — Settings panel**  
      Caption: *"Choose 2–10 players, pick a mode, play."*
- [ ] **Screenshot 5 — Multi-player fingers on screen** *(lifestyle)*  
      Caption: *"Works with up to 10 fingers at once."*

### Screenshots — Tablet 7" (optional but recommended)
- [ ] Same 5 screenshots, re-exported at **1200×1920 px** (portrait tablet).

### Screenshots — Tablet 10" (optional)
- [ ] Same 5 screenshots at **1600×2560 px** or similar 16:10 ratio.

---

## 📝 Store Presence Details

### Category
- Primary: **Games > Casual**  
- Secondary: **Tools** (if allowed as secondary)

### Tags / Keywords *(max 5 tags in Play Console)*
```
who goes first, random picker, board game, party game, first player
```

### Content Rating
- [ ] Complete IARC questionnaire in Play Console
  - Violence: None
  - Sexual content: None
  - Language: None
  - Target age: **Everyone (3+)** expected rating

### Privacy Policy URL *(required)*
- [ ] Publish privacy policy at `https://beefirst.app/privacy`  
      *(Update the existing `privacy/` page in the repo with BeeFirst branding)*
- [ ] Enter URL in Play Console → Policy

### Contact Details *(required)*
- [ ] Email address for Play Store support contact
- [ ] Website URL: `https://beefirst.app`
- [ ] Phone: optional

---

## 🚀 Release Track Plan

| Track | Purpose | When |
|---|---|---|
| Internal testing | Developer smoke test on device | Before any external release |
| Closed testing (Alpha) | Small group of friends / testers | After internal OK |
| Open testing (Beta) | Public beta, gather reviews | Optional |
| Production | Full release | After beta sign-off |

- [ ] Upload AAB to **Internal testing** track first
- [ ] Test on: Android 8+, various screen sizes, real multi-touch hardware
- [ ] Promote to **Production** once stable

---

## 🔗 Useful Links

- [Bubblewrap CLI](https://github.com/GoogleChromeLabs/bubblewrap)
- [TWA documentation](https://developer.chrome.com/docs/android/trusted-web-activity/)
- [Digital Asset Links generator](https://developers.google.com/digital-asset-links/tools/generator)
- [Play Console](https://play.google.com/console)
- [PWA asset generator](https://www.pwabuilder.com/) — auto-generates all icon sizes from SVG
- [IARC rating questionnaire](https://www.globalratings.com/)
