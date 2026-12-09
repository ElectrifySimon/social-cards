<p align="center">
  <img src="assets/logo.png" alt="" width="72" height="72">
</p>

<h1 align="center">Event card</h1>

<p align="center">One card, a cut-out portrait, a QR code.</p>

<p align="center">
  <a href="https://electrifysimon.github.io/social-cards/"><img alt="live" src="https://img.shields.io/badge/live-open-FFB020?style=flat-square&labelColor=3A434E"></a>
  <img alt="licence" src="https://img.shields.io/badge/licence-MIT-2A323C?style=flat-square&labelColor=3A434E">
  <img alt="stack" src="https://img.shields.io/badge/React%2019%20%2B%20Vite-2A323C?style=flat-square&labelColor=3A434E">
  <img alt="last commit" src="https://img.shields.io/github/last-commit/ElectrifySimon/social-cards?style=flat-square&color=2A323C&labelColor=3A434E">
</p>

Event card builds one card type and tries to finish it in under a minute. A cut-out portrait is cropped at the microphone line and can be moved and scaled, while the text side carries a small label, a headline, a supporting line, a date, a footer, and a name and affiliation block. A QR code takes a link, a line of text or an uploaded image, two formats cover the usual post sizes, and export writes the card straight to the clipboard or to disk.

## Summary

| Field | Value |
|---|---|
| What it is | Single-card editor for event announcements, portrait and QR included |
| Formats | 4:5 at 1080 by 1350, and 1:1 at 1080 square |
| Portrait | Transparent PNG, cropped at the microphone line, movable and scalable |
| Output | PNG at 1080 wide, clipboard copy, or an animated GIF |
| Live page | https://electrifysimon.github.io/social-cards/ |
| Stack | React 19, Vite, SnapDOM, gifenc |
| Build | `npm install`, then `npm run build` |
| Server | None; nothing is uploaded |

## Interface

Control rail holds the portrait controls, the text fields, the QR source and the format switch. Composition happens once and then export, so there is no project file and no saved state beyond what is on screen. Download writes a PNG at 1080 wide, the copy action puts the same image on the clipboard, and the animated export writes 32 frames at 50 ms with a two second hold on the finished card.

## Data sources

No data sources ship with the repository. Text is typed into the card, the portrait is either the bundled placeholder or an uploaded transparent PNG, and the QR code is generated in the browser from a link or a line of text.

## Local build

```bash
npm install
npm run dev      # http://localhost:5173/social-cards/
npm run build    # static bundle in dist/
```

## Constraints

Cards come in two fixed formats and one layout, so the tool does not adapt to other post shapes. The animated export stops at 32 frames, which suits a short reveal on a social feed, and a portrait needs a transparent PNG to read as a clean cut-out against the card.

## Licence

This is a personal project, published for anyone to use under the MIT licence in LICENSE. The software is provided as is, without warranty and without liability, as set out there.
