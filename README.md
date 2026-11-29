<p align="center">
  <img src="assets/logo.png" alt="" width="72" height="72">
</p>

<h1 align="center">Event card</h1>

<p align="center">One card, a cut-out portrait, a QR code. Exported in seconds.</p>

<p align="center">
  <a href="https://electrifysimon.github.io/social-cards/"><img alt="live" src="https://img.shields.io/badge/live-open-FFB020?style=flat-square&labelColor=0E1116"></a>
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-9AA3AD?style=flat-square&labelColor=0E1116">
  <img alt="stack" src="https://img.shields.io/badge/React%2019%20%2B%20Vite-9AA3AD?style=flat-square&labelColor=0E1116">
  <img alt="last commit" src="https://img.shields.io/github/last-commit/ElectrifySimon/social-cards?style=flat-square&color=9AA3AD&labelColor=0E1116">
</p>

## What it does

A single card type, built to be finished in under a minute.

- Cut-out portrait, cropped at the microphone line, with size and position controls.
- Small label, headline, supporting line, date and footer.
- Name and affiliation block.
- QR code from a link, a line of text, or an uploaded image.
- 4:5 (1080 by 1350) or 1:1 (1080 by 1080).

## Export

Download writes a 1080 wide PNG. Copy PNG puts the same image on the clipboard. Animated GIF writes 32 frames at 50 ms with a two second hold on the finished card.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173/social-cards/
npm run build    # dist/
```

## How it works

React 19, Vite, SnapDOM for DOM to PNG, gifenc for the GIF, self-hosted fonts. No backend, nothing uploaded.

Replace `src/assets/portrait.png` with any transparent PNG and the card picks it up, or upload one in the rail.

## Limits

- One card type on purpose. Number cards and chart cards live in [carousel-card](https://github.com/ElectrifySimon/carousel-card).
- The published site is passphrase gated.

## Licence

MIT. See `LICENSE`.


