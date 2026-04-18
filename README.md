# Matrix Rain Studio

An interactive Matrix Rain art generator. Live at **[matrix.fotiosmpouris.com](https://matrix.fotiosmpouris.com)**.

Built by [Fotios Mpouris](https://fotiosmpouris.com) — pure HTML / Canvas / JavaScript. No frameworks. No backend. No tracking.

## What it does

This is *not* a passive screensaver. It's a personalization studio for the iconic Matrix rain effect:

- **Custom characters** — type any text and watch your own words rain down
- **6 character sets** — Katakana (classic), Code, Greek letters, Binary, Hex, Custom
- **Color palette** — 7 presets plus a full custom color picker
- **Real-time controls** — speed, density, glow, trail length
- **Bright lead character** and **random bold drops** options
- **Download PNG** — save your composition as a wallpaper
- **Share URLs** — every setting encoded in the URL so you can share creations
- **Fullscreen mode** — go cinematic
- **Keyboard shortcuts** — `S` Studio, `F` Fullscreen, `D` Download, `R` Reset, `Esc` Close
- **Mobile responsive** — slide-up control sheet on small screens

## Tech

- Single-page vanilla JS, ~340 lines
- HiDPI-aware canvas with `requestAnimationFrame` loop
- URL state encoding via `URLSearchParams`
- Zero dependencies, ~25 KB total over the wire

## Run locally

```bash
git clone https://github.com/FotiosMpouris/matrixrain.git
cd matrixrain
# open index.html in any browser, or:
python -m http.server 8000
```

## Deploy

This repo is wired for GitHub Pages with a custom `CNAME` (`matrix.fotiosmpouris.com`).

---

Originally derived from a Matrix-themed template, then stripped to just the rain and rebuilt as a standalone art tool.
