# Social cards: runbook

How to run, change, verify and repair the personal card builder.

## 1. What it is

A static page that turns a few fields into a post-ready card. It runs entirely in the browser: no account, no server, no upload. Exports are produced in the page.

- Live: https://electrifysimon.github.io/social-cards/
- Repo: https://github.com/ElectrifySimon/social-cards, branch `main`
- Formats: 4:5 (1080 by 1350) and 1:1 (1080 by 1080)
- Output: PNG download, PNG to clipboard, animated GIF

## 2. The three modes

| Mode | What it does | Main pieces |
|---|---|---|
| Event | Announcement with a cut-out portrait | kicker, date, headline, sub, portrait, QR, name, org |
| Stat | One big number that counts up | value, unit, delta against the first data point, spark line, takeaway, source |
| Story chart | A small chart with a written claim | ECharts line, area or bar, callouts, takeaway, source |

Mode, format, palette, typeface and background effect are independent choices. Any mode works in either format.

## 3. Stack and file map

React 19, TypeScript 5.7, Vite 7, `@zumer/snapdom` for capture, ECharts for the story chart, `gifenc` for the animated export.

```
src/
  App.tsx                    state, timeline loop, export handlers
  modes/EventCard.tsx        event layout, portrait, QR
  modes/StatCard.tsx         value ladder, delta, spark
  modes/StoryChart.tsx       ECharts mount, callouts
  components/CardBackdrop.tsx  18 background effects
  components/ControlRail.tsx   every control
  components/Stage.tsx       preview scaling
  components/{CountUp,Spark,TypeLine,EChart}.tsx
  lib/types.ts               Content model, palettes, fonts, effects, starter
  lib/theme.ts               colour maths, WCAG contrast, CSS variables
  lib/timeline.ts            DURATION, step, rise
  lib/export.ts              snapdom capture, clipboard, download
  lib/qr.ts                  any QR image to white on transparent
  lib/gif.ts                 32 frames, 50 ms, 2 s hold
  lib/store.ts               localStorage, key social-cards:v1
  styles.css                 minified, one rule per line
  assets/portrait.png        bundled cut-out, studio shot
  assets/portrait-cop31.png  bundled cut-out, COP31 lectern shot
  lib/portraits.ts           the menu list, the default, and id lookup
  assets/fonts/*.woff2       seven faces
docs/GUIDE.md                user guide
.github/workflows/deploy.yml  Pages build and deploy
```

## 4. Local loop

```bash
cd ~/projects/social-cards
npm install
npm run dev      # http://localhost:5199/social-cards/ with --port 5199
npm run build    # tsc --noEmit, then vite build
```

Use `localhost`, not `127.0.0.1`. On this machine Vite binds `[::1]` only, so a request to `127.0.0.1` returns nothing and looks like a dead server.

## 5. Content model

One object, `Content`, in `src/lib/types.ts`. It is persisted whole under `social-cards:v1`.

| Field | Used by | Notes |
|---|---|---|
| `mode`, `format` | all | `event` / `stat` / `chart`, `4:5` / `1:1` |
| `effect` | all | one of 18 backdrop effects |
| `font` | all | one of 9 faces, falls back down its stack |
| `accent`, `bg` | all | hex, free choice, presets are shortcuts |
| `kicker`, `date` | event | kicker defaults to `SPEAKING AT` |
| `headline`, `sub` | event | headline size steps by character count |
| `portraitPos`, `portraitScale`, `portraitSrc` | event | right, left or none. Empty source loads the first bundled cut-out; the menu writes a bundled asset URL, the upload field writes a data URL |
| `qrSrc` | event | empty by default; any uploaded QR is rebuilt white on transparent |
| `who`, `where` | event | name and organisation |
| `value`, `unit` | stat | the hero number and its unit |
| `takeaway`, `source` | stat, chart | the claim and the credit |
| `csv`, `callouts` | stat, chart | `x,y` lines; callouts are `index,label` |
| `chartType` | chart | line, area or bar |

Switching a portrait from right to left clamps the scale to 50, because a left portrait eats the reading column.

## 6. Design system

- Palettes: electric lime, ice cyan, ember amber, orchid violet, hot magenta, graphite. Lime on near-black is the house look; the rest are presets, not replacements.
- Typefaces: Space Grotesk (default), Playfair Display, Inter, Archivo, Bebas Neue, DM Serif Display, Oswald, system sans, monospace.
- Effects: aurora, mesh, grid, rings, waves, contour, scanlines, prism bands, orbit, beam, strata, film grain, halftone, caustics, chroma bloom, ribbon, eclipse, flat.
- `theme.ts` computes a WCAG relative luminance for the chosen ground and picks ink colours that hold against it, so a light ground does not produce white-on-white.

## 7. The grid

Every element sits on one of two vertical axes. This is the rule that keeps the cards looking composed.

| Format | Left axis | Right axis | Top | Bottom |
|---|---|---|---|---|
| 4:5 | 86 | 994 | 74 | 66 |
| 1:1 | 72 | 1008 | 62 | 56 |

Event mode, in card pixels:

| Element | Left | Top | Right | Bottom |
|---|---|---|---|---|
| Kicker | axis | padding | fluid | padding + 16 |
| Date | fluid | padding | right axis | padding + 16 |
| Headline | axis | 190, or 288 with a QR | capped at 720 wide | flows |
| Sub | axis | below headline | same cap | flows |
| QR | right axis minus 8 | 288 (276 square) | right axis plus 8 | 151 tall |
| Accent bar | axis | bottom 196 | 88 wide | 3 tall |
| Footer | axis | flows | right axis | bottom 74 |

Three deliberate choices:

- The QR shares its top edge with the headline, so the right column reads as a block, not a floating sticker.
- The QR box is nudged 8 px past the text axis. The code carries its own transparent quiet zone, which would otherwise make the visible modules look inset from the date and the divider.
- Two cut-outs ship in the bundle and the rail selects between them; anything else comes from the upload field. A preset whose torso is longer needs its own bottom offset, or its baked fade finishes inside the footer band and reads as a floating horizontal cut. The COP31 asset sits at `bottom:-104px` for this reason, `-84px` in 1:1.
- A portrait no longer moves the text column. It is anchored to the bottom and bleeds 26 px off the side. Copy stays on the same axis whatever the portrait is doing. Long copy is handled by the headline size ladder; the portrait starts at y 886, so there is room.

## 8. Motion

`DURATION` is 1500 ms. Each element passes a window `[a, b]` to `rise(t, a, b, dist, scale)`, which returns opacity and a translate from `dist` px. Order: header 0 to 0.2, headline 0.08 to 0.44, sub 0.26 to 0.54, accent bar 0.44 to 0.6, footer 0.52 to 0.74, portrait 0.3 to 0.88, QR 0.42 to 0.68.

A hidden tab never fires requestAnimationFrame, so `replay()` sets `t = 1` instead of running an invisible animation. A visibility change also jumps to the finished state.

## 9. Export

`cardBlob()` waits for `document.fonts.ready`, then calls snapdom on the live card node with `scale: 1 / devicePixelRatio`, so a retina screen still writes the card's real pixel size.

- Download writes `YYYY-MM-DD-<mode>-<slug>.png`.
- Copy PNG puts the same blob on the clipboard, and falls back to a download when the clipboard is blocked.
- Animated GIF writes 32 frames at 50 ms with a 2 s hold.

Known weakness: at device pixel ratio 2 the capture rasterises four times the pixels and can take half a minute. The card builder for Energy Planning Week solved this with `dpr: 1` in the snapdom options. Port that here if exports feel slow.

## 10. QR handling

Any uploaded image is passed through `toWhiteQr()`. It reads the border luminance to decide whether the image is ink on paper or already a white mask, then rebuilds it as white modules on transparency. A white square therefore never punches a hole in the artwork.

The quiet zone stays part of the image. Dark backgrounds mean the quiet zone is dark anyway, so older scanners can struggle with white-on-dark codes. Phone cameras in normal light read them fine.

## 11. Verification checklist

1. `npm run build` passes with no type errors.
2. Load `http://localhost:5199/social-cards/`, check the card renders and the intro finishes.
3. Measure the left axis: kicker, headline, sub, accent bar, footer all report the same left value.
4. Measure the right axis: date, footer, QR box report the same right value, plus 8 px on the QR.
5. Check the QR top equals the headline top when a QR is set.
6. Check no box collision between the copy column and the QR.
7. Export a PNG and confirm the pixel size in an image library, not by eye.
8. Repeat for 1:1, and for a left portrait.

A measuring snippet, run in the page console with the preview scale factored out:

```javascript
const card = document.querySelector('.card')
const cr = card.getBoundingClientRect()
const k = cr.width / 1080
const box = (s) => { const r = card.querySelector(s).getBoundingClientRect()
  return [r.left, r.top, r.right, r.bottom].map((v, i) => Math.round((v - [cr.left, cr.top, cr.left, cr.top][i]) / k)) }
console.log(box('.ev-copy'), box('.ev-qr'), box('.card__foot'))
```

## 12. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Subhead looks indented against the headline | base `.sub` carries a quote border and `padding-left: 20px` | event sub sets `border-left: 0; padding-left: 0` |
| Text column squeezed to a narrow strip | copy tightened to the portrait width | copy runs to the right axis with `max-width: 720px` |
| QR floats, unrelated to anything | positioned by its own top and right values | QR top equals the copy top, QR right on the right axis |
| QR looks inset from the date | the image's own quiet zone | box nudged 8 px out, modules then land flush |
| Dev page is blank, curl returns 000 | server bound to `[::1]`, request went to `127.0.0.1` | use `localhost` |
| A CSS edit seems to do nothing | `styles.css` is minified, one rule per line, no spaces | patch the exact minified string |
| Measurements look wrong while previewing | `Stage` scales the card with a transform | divide by `rect.width / 1080` |
| Export file is the wrong size on retina | device pixel ratio leaking into capture | `scale: 1 / dpr`, or `dpr: 1` |
| Download never appears during automated checks | the harness blocks or delays the download | verify the file on disk, not the toast |

## 13. Deploy

Push to `main`. The workflow uses Node 22, runs `npm ci` and `npm run build`, uploads `dist` and deploys to Pages. Repository settings that must hold:

- Pages source is GitHub Actions, `build_type: workflow`.
- Default branch is `main`.
- Vite `base` is `/social-cards/`. A wrong base gives a blank page under the Pages subpath.

After a push, confirm the deployed bundle matches the local build:

```bash
gh run list --limit 1 --json conclusion --jq '.[0]'
curl -s https://electrifysimon.github.io/social-cards/ | grep -o 'assets/index-[A-Za-z0-9_-]*\.js'
grep -o 'assets/index-[A-Za-z0-9_-]*\.js' dist/index.html
```

## 14. Maintenance notes

- `motion` is installed and never imported. Animations run on the hand-written timeline in `lib/timeline.ts`. It can be dropped from `package.json`.
- `docs/GUIDE.md` is the user-facing guide. Update it when a control changes, and keep the runbook for the why.
- The built-in portrait is a cut-out with soft bottom fade. A new one needs the same treatment or the fade will look painted on.
- The QR is off by default. Do not turn it on by default again; the card is often used without one.

## 15. Handover

The site is static. To move it: fork, set `base` in `vite.config.ts` to the new path, enable Pages with the Actions source, and push. No database, no secrets, no server to migrate.

## Password gate

The page is encrypted at build time, so the HTML on Pages carries no bundle
reference until the password is entered. `staticrypt` runs in the workflow as
its own step, straight after `npm run build`.

- The passphrase lives in the repo secret `CARD_PASSWORD`, never in the repo.
- Change it with `printf 'newpass' | gh secret set CARD_PASSWORD`, then
  re-run the deploy workflow (Actions > Deploy to Pages > Run workflow). A
  commit is not needed, but the page only re-encrypts on a deploy.
- The password is short, so the step passes `--short` to skip the length
  warning. Anything under 14 characters is guessable offline by anyone who
  downloads `index.html`, so treat this as a curtain, not a lock.
- Local preview is unaffected: `npm run build && npx vite preview` serves the
  plain build. Encrypt by hand with
  `npx staticrypt dist/index.html -p card --short -d dist-enc`.
