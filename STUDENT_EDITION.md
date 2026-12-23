# 🎹 Musical Bubbles — Student Edition (Commercial Packaging Guide)

This branch (`student-app`) is the **Individual Student Edition** of **Musical Bubbles**, built for a single learner/family to practice sight-reading and real MIDI piano at home.

## Differences from Teacher Edition (`main`)
- **Single Personal Profile ("My Piano Profile")** with Name, Age, Avatar, Trophy Room, and Personal Journey Progress (`X / 66` exercises completed + star badges).
- **No multi-student teacher roster or CSV class exports** — clean, kid-friendly interface focused on individual practice and motivation.
- **Full 66-Exercise Conservatory Curriculum** (`curriculum.js`): Pentachords, Scales, Broken 7th Arpeggios, and Simultaneous Harmonic Intervals across Treble & Bass Clefs, plus Practice Settings (Letters ON/OFF, Finger Numbers 1–5, Inline ♯/♭ vs. Key Signatures, Natural/Harmonic Minor).

## Ways to Sell & Distribute

### 1. Google Play Store (Android / Samsung Tablets) — Recommended
Package this PWA as a native Android App Bundle (`.aab`) using Google's official **Bubblewrap (TWA)**:
```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest=https://YOUR-DOMAIN/manifest.json
bubblewrap build
```
Upload the generated `.aab` to Google Play Console as a paid app or freemium app.

### 2. iOS App Store & Android Native Offline App (Capacitor)
Bundle the static files (`index.html`, `curriculum.js`, `manifest.json`, `icon.svg`) directly inside a native shell with zero server dependency:
```bash
npm init -y && npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init "Musical Bubbles" "com.yourstudio.musicalbubbles" --web-dir .
npx cap add android && npx cap add ios
```

### 3. Direct Web Sale (Gumroad / LemonSqueezy / Stripe)
Deploy this branch to a dedicated domain (Netlify, Cloudflare Pages, or Vercel) and gate access with a simple license key check or member login from your storefront.
