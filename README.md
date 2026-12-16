# Pin to Clipboard

Copy a Pinterest image, sample five colors or download the image directly from a pin.

Hover over a pin or tab to its controls. Choose Extract colors, then drag a marker or move it with the arrow keys. Click a swatch to copy one hexadecimal value or Copy palette to copy all five, separated by commas. Closing the panel discards your edits. Video pins use the poster for colors and image downloads.

## Develop

- `npm install`
- `npm run build:watch`
- Load `dist/` as an unpacked extension at `chrome://extensions`
- `npm test` (unit, vitest), `PTC_E2E=1 npm run e2e` (Playwright, env-gated)

Run `npm run verify` for types, build and unit tests. For the Chrome fixture, serve `dist/` on localhost port 49186 and run `dev-browser-auto < scripts/check-palette.js`. It uses the built content script with simulated extension and clipboard responses.

## Icons

The extension icons are generated from `src/assets/icon.svg`:

```
npm run build:icons
```

This renders `icon-16.png`, `icon-48.png`, `icon-128.png` via `sharp`.

## Publish to the Chrome Web Store

1. `npm run build`
2. Zip the contents of `dist/` (the contents, not the folder).
3. Upload at https://chrome.google.com/webstore/devconsole.
4. Use the copy in `docs/STORE-LISTING.md` for the listing fields and permission justifications.
5. Use the privacy text in `docs/PRIVACY-AND-PERMISSIONS.md`.
6. Provide a public privacy policy URL in the dashboard.
7. Declare "no data collected" and "no remote code" in the privacy form.
