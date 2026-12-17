# Chrome Web Store listing copy

Ready-to-paste text for the Chrome Web Store developer dashboard.

## Name

Pin to Clipboard for Pinterest

## Short description (max 132 characters)

Copy Pinterest images in one click, extract a five-color palette or download an image straight from your board.

## Detailed description

Building a mood board in Figma? Copy a Pinterest image straight from search results and paste it into your design. If it’s the colors you want, turn the same pin into a five-color palette.

Copy an image
Hover over a pin and click the red copy button. Paste into Figma, Google Slides or a message without saving a file first. Works on boards, the home feed, search results and individual pins.

Pick five colors
Choose Extract colors to get five samples from the image. Drag any marker or use the arrow keys to fine-tune it. Click a swatch to copy its hexadecimal color code, or copy all five as a comma-separated list.

Download an image
Save the image directly from the pin. Choose the original or largest available size in settings. For video pins, the image and palette tools use the poster.

Color sampling runs locally in Chrome. No extra account or analytics. The extension saves only your two preferences in Chrome. Closing the palette clears your edits.

Pin to Clipboard is an independent extension and is not affiliated with Pinterest.

## Category

Productivity

## Single purpose (form field)

Reuse selected Pinterest media in your work by copying the image, its colors or a video link, or saving the media locally.

## Permission justifications

Paste these verbatim into the per-permission justification fields in the dashboard.

- **storage**: "Stores only the user's two extension settings (image quality, video action). No browsing data, no media, no identifiers."
- **downloads**: "Saves images and video posters on request, and videos when the selected video action includes download."
- **host `*://*.pinterest.com/*`**: "The extension only operates on Pinterest pages, where it adds media controls."
- **host `*://i.pinimg.com/*`** and **`*://v.pinimg.com/*`**: "Fetches the specific media the user selected. No background traffic, no other requests."

## Privacy practices form

- **Single purpose**: see above.
- **Data collected**: none.
- **Sold or transferred to third parties**: no.
- **Used for purposes unrelated to the single purpose**: no.
- **Used to determine creditworthiness**: no.
- **Remote code**: no.

## Privacy policy URL

https://marlinjai.github.io/pin-to-clipboard/privacy.html

(Project landing page: https://marlinjai.github.io/pin-to-clipboard/)

## Store icon

`src/assets/store-icon.png` (128 x 128 PNG) : Pinterest-red squircle with the white copy glyph, rendered via Nano Banana 2 from `scripts/store-icon-prompt.json`. Source render at `src/assets/icon-source.jpg`. Regenerate with `npm run build:icons`.

## Screenshots

Upload the 1280 by 800 images from `screenshots/store/` in this order.

1. `palette.png` shows the five editable colors.
2. `copy.png` highlights the copy button.
3. `download.png` highlights the download button.

## Pre-submission checklist

- [ ] `npm run build` runs clean.
- [ ] `npm test` is green.
- [ ] `dist/` zipped (skip `node_modules`, source maps optional).
- [ ] Privacy policy URL live and public.
- [ ] Current screenshot reviewed.
- [ ] Pasted permission justifications above.
- [ ] Declared "no data collected" + "no remote code" in the privacy form.
- [ ] Version bumped in `src/manifest.json`.
