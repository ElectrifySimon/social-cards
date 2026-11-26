# Social cards

Three card modes, one page, no server: an event card with a cut-out portrait, a
number card that counts up, and a story chart with annotated callouts.

**Live:** https://electrifysimon.github.io/social-cards/

## Run

```bash
npm install
npm run dev
```

## Export

Copy PNG puts a 1080-wide image on the clipboard so you can paste it straight
into a composer. Download writes the same file with a dated name. Animation is
preview only; export renders every value at its final state.

## Formats

- 4:5, 1080x1350
- 1:1, 1080x1080

## Stack

React 19, Vite, SnapDOM for DOM to PNG capture, Motion for the count-up.

## Portrait

`src/assets/portrait.png` is the default cut-out. Replace it with any transparent
PNG of the same rough height and the card picks it up.
