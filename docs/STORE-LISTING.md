# Chrome Web Store listing copy

Ready-to-paste text for the Chrome Web Store developer dashboard.

## Name

Pin to Clipboard

## Short description (max 132 characters)

Copy a Pinterest image, sample five colors or download the image directly from a pin.

## Detailed description

Hover over a pin or tab to its controls. Choose Extract colors, then drag a marker or move it with the arrow keys. Click a swatch to copy one hexadecimal value or Copy palette to copy all five, separated by commas. Closing the panel discards your edits. Video pins use the poster for colors and image downloads.

**What it does**

- Copy, sample or download from boards, home, search and pin details.
- One click copies the full-resolution image (or the largest available size) to your system clipboard, ready to paste into Google Docs, Slack, Figma, Notion, an email, or anywhere else.
- Works on video pins too: copies the poster image on the grid, and on the pin detail page you can choose to copy the video URL or download it.
- Press Enter or Space to activate a control and Escape to close the palette.

**Settings (toolbar icon)**

- Image quality: largest available (fast) or original (highest resolution).
- Video action on the pin detail page: copy URL, download, or both.

**Privacy**

Pin to Clipboard collects nothing. No analytics, no telemetry, no remote code. The only stored state is your two extension settings, synced via Chrome's own `storage.sync`. The extension only runs on `pinterest.com` and only fetches the specific media you select. See `docs/PRIVACY-AND-PERMISSIONS.md` in the source repository for the full permission rationale.

**Open source**

MIT licensed. Source: https://github.com/marlinjai/pin-to-clipboard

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

Final 1280x800 PNGs ready for upload live in `screenshots/`:


Use `screenshots/05.png` for the palette editor and three controls. Earlier captures show the previous version.

## Pre-submission checklist

- [ ] `npm run build` runs clean.
- [ ] `npm test` is green.
- [ ] `dist/` zipped (skip `node_modules`, source maps optional).
- [ ] Privacy policy URL live and public.
- [ ] Current screenshot reviewed.
- [ ] Pasted permission justifications above.
- [ ] Declared "no data collected" + "no remote code" in the privacy form.
- [ ] Version bumped in `src/manifest.json`.
