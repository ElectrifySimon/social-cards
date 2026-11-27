# Social cards

Three card modes on one static page: an event card with a cut out portrait, a number card that counts up, and a story chart with annotated callouts. Everything runs in the browser, including the exports.

Live: https://electrifysimon.github.io/social-cards/

Full guide: [docs/GUIDE.md](docs/GUIDE.md)
Operator runbook: [docs/RUNBOOK.md](docs/RUNBOOK.md)

## 🚀 Run

```bash
npm install
npm run dev      # http://localhost:5173/social-cards/
npm run build    # dist/
```

## 📤 Export

Download writes a 1080 wide PNG, and Copy PNG puts the same image on the clipboard for pasting into a composer. Animated GIF writes 32 frames at 50 ms with a 2 second hold on the finished card.

## 📐 Formats

- 4:5, 1080 x 1350
- 1:1, 1080 x 1080

## 🧱 Stack

React 19, Vite, SnapDOM for DOM to PNG capture, ECharts for the charts, gifenc for the GIF, self hosted fonts.

## 🧍 Portrait

`src/assets/portrait.png` is the default cut out, cropped at the microphone line. Replace it with any transparent PNG and the card picks it up, or upload one in the rail.
